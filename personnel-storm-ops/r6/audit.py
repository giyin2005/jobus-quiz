"""Replay the original paths on R8 through its displayed controls and record evidence."""
import sys,json,hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright
repo=Path(__file__).resolve().parents[2]
out=Path(sys.argv[2]) if len(sys.argv)>2 and sys.argv[2]!='touch' else Path(__file__).parent.parent/'r8'/'evidence'/'audit'
out.mkdir(parents=True,exist_ok=True)
game=(repo/'personnel-storm/index.html').read_bytes()
role=int(sys.argv[1])
caseprefix=['hr','sales','eng'][role]
touch='touch' in sys.argv
# Mode, opening, target, sources in order, chosen resolution, expected achieved.
plans=[
 [('goal0',0,0,'12',0),('goal1',0,1,'01',1),('wrong0',0,0,'01',1),('wrong1',0,1,'12',0),('early0',0,0,'',2),('early1',0,1,'0',2),('blocked',0,0,'02',2)],
 [('a-goal0',0,0,'20',0),('a-goal1',0,1,'01',1),('wrong0',0,0,'01',1),('early0',0,0,'',2),
  ('b-goal0',1,0,'20',0),('b-goal1',1,1,'10',1),('wrong1',1,1,'20',0),('early1',1,1,'0',2),('blocked',1,0,'21',2)],
 [('a-goal0',0,0,'12',0),('a-goal1',0,1,'02',1),('wrong0',0,0,'02',1),('early0',0,0,'',2),
  ('b-goal0',1,0,'21',0),('b-goal1',1,1,'20',1),('wrong1',1,1,'12',0),('early1',1,1,'0',2),('blocked',1,0,'01',2)]
][role]
if touch:
    plans=[p for p in plans if p[0] in (['wrong0'] if not role else ['a-goal0','wrong1'])]
answers=[{}, {'20':0,'01':1,'10':1,'21':1,'0':0,'':1}, {'12':1,'21':1,'02':0,'20':0,'01':1,'0':0,'':0}][role]
endings=[
 ['三個人的明天','守口如瓶','還沒蓋下的章'],
 ['業績悄悄改回','更正寫進紀錄','一筆業績待確認'],
 ['紀錄補上 70 分鐘','前輩出面說明','書面說明已收件']
][role]
readings=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
    page=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,locale='zh-TW',reduced_motion='reduce')
    page.set_default_timeout(9000)
    page.context.set_offline(True)
    errors=[]
    page.on('pageerror',lambda err: errors.append(str(err)))
    page.set_content(game.decode())
    root=page.locator('#storm-r1')
    root.locator('.cover').first.wait_for()
    def button(k):
        return root.locator(('[id="'+k[1:]+'"]' if k.startswith('#') else '[data-act="'+k+'"]')+':visible').last
    def tap(seq):
        if touch:
            for k in seq.split():
                b=button(k)
                if k=='skip' and not b.count():continue
                page.wait_for_timeout(245)
                b.tap()
        else:
            root.evaluate("""(root,keys)=>{
              for(const k of keys.split(' ')){
                const btn = [...root.querySelectorAll(k.startsWith('#') ? k : '[data-act="'+k+'"]')]
                  .filter(e=>e.getClientRects().length).at(-1);
                if(!btn && k==='skip')continue;
                if(!btn || btn.disabled)throw Error(k+' '+root.innerText.slice(-360));
                btn.click();
              }
            }""",seq)
        assert not errors,errors
    def current():
        return root.inner_text()
    def has(s):
        assert s in current(),(s,current())
    def shot(stage,keep=False):
        case['stages'][stage]=current()
        assert 'undefined' not in current() and 'S17' not in current() and 'NaN' not in current(),stage
        assert root.evaluate('el=>el.scrollWidth-el.clientWidth')<3,stage
        if not touch and (keep or stage in ['thought','goals','preview','round-2','opening','meeting','arrival','round-1','ending']):
            path=out/f'{caseprefix}-{case["key"]}-{stage}.jpg'
            page.evaluate('window.scrollTo(0,0)')
            page.screenshot(path=path,full_page=True,quality=90,animations='disabled')
            case['screens'][stage]=path.name
    prev=None
    if not role and not touch:page.screenshot(path=out/"home.jpg",quality=92)
    for label,op,g,order,route in plans:
        case=dict(key=label,opening='AB'[op],goal=g,evidence=order,route=route,stages={},screens={})
        print('RUN',caseprefix,label,flush=True)
        tap(f'open:{role}' if prev is None else 'swap' if prev!=op else 'retry')
        if role:has('開場 '+'AB'[op])
        tap('skip')
        shot('opening',label in ['a-goal0','b-goal0'])
        assert 'S17' not in current() and 'R32' not in current()
        assert root.locator('.thread').count()
        if role:
            names=[['怡君','阿傑'],['研發主管','當班前輩']][role-1]
            assert set(root.locator('.bubbleRow b').all_inner_texts())=={'我',names[op]}
            has('青禾百貨' if role==1 else '昨晚上線')
        has('看看疑點')
        tap('thought skip')
        shot('thought')
        has('決定目標')
        tap('goals')
        shot('goals')
        if prev is None:assert button('enter').is_disabled()
        tap(f'goal:{g} enter skip')
        shot('arrival',label in ['goal0','a-goal0','b-goal0'])
        has('開始查證')
        assert root.locator('.bubbleRow:visible').count()==3
        assert not root.locator('.mission').count()
        if not role:has('明日早朝')
        tap('lines dismiss desk')
        has('剩 2 個查證點')
        shot('desk',label in ['goal0','a-goal0'])
        assert button('goals').count()
        for index,s in enumerate(order):
            if not button('source:'+s).count():tap('fold')
            tap('source:'+s)
            has('查證前 · 剩 '+str(2-index)+' 個查證點')
            if not index and label.startswith('wrong'):
                shot('cost',True)
                tap('dismiss')
                has('剩 2 個查證點')
                assert button('goals').count()
                tap('source:'+s)
            if label=='blocked' and index:shot('cost-second',True)
            tap('take:'+s)
            has('剩 '+str(1-index)+' 個查證點')
            shot('evidence-'+s,label in ['goal0','a-goal0','b-goal1','blocked'])
            tap('desk')
            assert not button('goals').count()
            has('已鎖定')
            has('預覽赴會')
            if not index and label.startswith('wrong'):
                has('已無法達成')
                has('還能做什麼')
                target=[['查受理簿','查呈報底稿'],['翻各房抄本','查核章分功頁'],['查修繕公文','查修繕公文']][role][g]
                assert target in root.locator('.direction:visible').inner_text() and target in button('source:'+order[1]).inner_text()
            if route==g:assert '已無法達成' not in current()
            shot('round-'+str(index+1),label.startswith('wrong') or label=='blocked' or (label=='a-goal1' and role==1))
        tap('preview')
        shot('preview',label.startswith('early'))
        if len(order)<2:
            has('放棄 '+str(2-len(order))+' 個查證點')
            tap('dismiss')
            has('剩 '+str(2-len(order))+' 個查證點')
            tap('preview')
        has('確認赴會')
        if len(order)<2:has('還能做什麼')
        tap('meeting')
        assert not button('desk').count() and not button('goals').count()
        shot('meeting',label in ['goal0','a-goal0','wrong1','early0','early1'])
        if role==0:
            for k in [0,1]:
                if route!=k:
                    assert not button('claim:'+str(k)).count()
                    tap('gap:'+str(k))
                    has('尚未送出')
                    shot('gap-'+str(k),label in ['early0','blocked'])
                    tap('dismiss')
            tap('gap:3 dismiss')
            tap(f'claim:{route}')
            if route!=2:
                tap(' '.join('pick:'+s for s in order)+' submit')
                if label=='goal0':
                    tap('answer:0')
                    has('尚未送出')
                    shot('wrong-answer',True)
                    tap('dismiss')
                tap('answer:'+str(1-route))
            shot('confirm')
            tap('resolve skip epilogue skip return send skip')
            if route==0:tap('morning skip')
            tap('end')
        else:
            if route!=g:
                has('還能做什麼')
                tap('claim:'+str(g))
                has('尚未處置')
                assert not button('send').count()
                shot('gap',label in ['wrong0','wrong1','blocked'])
                tap('dismiss')
            tap('claim:'+str(route))
            if order:
                assert button('submit').is_disabled()
                tap(' '.join('pick:'+s for s in order))
            tap('submit')
            correct=answers[order]
            if label in ['a-goal0','early1']:
                tap('answer:'+str(1-correct))
                has('不扣點')
                shot('wrong-answer',True)
                tap('dismiss')
            tap('answer:'+str(correct))
            has('查明的事')
            shot('proof',label in ['a-goal0','b-goal1','early0','early1'])
            tap('resolve skip')
            shot('ruling')
            tap('epilogue skip')
            has('處置結果')
            shot('after')
            tap('return')
            assert root.locator('.fileTile:visible').count()==len(order)
            assert not button('claim:'+str(route)).count()
            shot('modern',label.startswith(('early','wrong')) or label=='blocked')
            tap('dispatch')
            if (role,route) in [(1,0),(2,1)]:
                assert button('send').is_disabled()
                tap('recipient:0')
                has('不能公開')
                assert '17:40' not in current()
                shot('recipient',label in ['b-goal0','b-goal1'])
                tap('dismiss recipient:1')
                if role==2:
                    has('通知前輩並私下送出' if op else '私下送交專案經理')
            tap('send')
            assert root.get_attribute('data-view')=='receipt'
            tap('reply skip end')
        has(endings[route])
        has('本局目標'+('已' if g==route else '未')+'達成')
        case['result']=endings[route]
        case['met']=g==route
        shot('ending',label.startswith(('wrong','early')))
        print('PASS',caseprefix,label,case['opening'],order or '-',endings[route],case['met'],flush=True)
        readings.append(case)
        prev=op
    assert not errors
    log=out/(caseprefix+('-touch' if touch else '')+'.json')
    log.write_text(json.dumps(dict(sha256=hashlib.sha256(game).hexdigest(),role=role,touch=touch,runs=readings),ensure_ascii=False,indent=2))
    print('PASS total',caseprefix,len(readings),'actual touch' if touch else 'visible DOM controls',flush=True)
    browser.close()
