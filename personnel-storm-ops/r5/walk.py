"""Play the R5 build using its visible controls. Never assign game state or read its answer key."""
from pathlib import Path
from os import environ
from playwright.sync_api import sync_playwright
import hashlib,sys,itertools,re
here=Path(__file__).resolve().parent
out=here/'evidence'
inline='inline' in sys.argv
touch='touch' in sys.argv
matrix='matrix' in sys.argv
shots='shots' in sys.argv
width=int(sys.argv[1])
where=Path(environ.get('STORM_PREVIEW',here/'preview.html')) if inline else here.parents[1]/'personnel-storm/index.html'
src=where.read_bytes()
print(where.name,hashlib.sha256(src).hexdigest(),sys.argv[1:],flush=True)
issues=[]
forbidden=re.compile('S17|R32|[0-9]{1,2}:[0-9]{2}|70 分鐘|上線|開單|業績|主管|協理|專案經理|怡君|阿傑|前輩|群組|郵件|月會|檢討會|變更單|系統|暫緩公布|人資|業務部|試用期|帳號|儲存|客戶資料|研發')
private=re.compile('前輩|17:40|單子我晚點補|資深匠師|我親耳聽見|先請新人|上官說')
titles=[['三個人的明天','守口如瓶','還沒蓋下的章'],['業績悄悄改回','更正寫進紀錄','一筆業績待確認'],['紀錄補上 70 分鐘','前輩出面說明','書面說明已收件']]
answer=[{},dict(zip(['','0','1','2','01','20','21','10'],[1,0,1,0,1,0,1,1])),
        dict(zip(['','0','1','2','01','02','10','12','20','21'],[0,0,0,1,1,0,1,1,0,1]))]
legal=[{},dict(zip(['20','01','10'],[0,1,1])),dict(zip(['12','21','02','20'],[0,0,1,1]))]
def button(k):
    return root.locator((k if k.startswith('#') else f'[data-act="{k}"]')+':visible').last
def play(keys):
    if not touch:
        root.evaluate("""(root,seq)=>{for(const k of seq.split(' ')){
          let e=root.querySelector(k[0]==='#'?k:'#popup:not([hidden]) [data-act="'+k+'"],#app:not([hidden]) [data-act="'+k+'"]');
          if(!e&&['skip','arrive'].includes(k))continue;
          if(!e||e.disabled)throw Error(k+' '+root.innerText.slice(-200));
          e.click()
        }}""",keys)
    else:
        for k in keys.split():
            b=button(k)
            if k=='arrive':
                button('desk').or_(button('skip')).first.wait_for()
                continue
            p.wait_for_timeout(244)
            if k=='skip' and not b.count():continue
            b.tap()
    assert not issues,issues
def text():return root.inner_text()
def old(public=False):
    t=text()
    assert not forbidden.search(t),t
    if public:assert not private.search(t),t
    return t
def shot(name):
    if shots:
        p.wait_for_timeout(580 if touch else 30)
        p.screenshot(path=out/f'{width}-{label}-{name}-new.png',full_page=True)
    if not matrix:
        ambient,safe=root.evaluate('''async e=>{
          const first=e.scrollWidth-e.clientWidth;
          await Promise.allSettled(e.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations===1).map(a=>a.finished));
          return [first, e.scrollWidth-e.clientWidth]
        }''')
        if ambient>3:print('entrance width delta',name,ambient,'settled',safe,flush=True)
        assert safe<=3,(name,safe)
def open_story(i,o,g,key):
    play(key)
    if i:assert '開場 '+'AB'[o] in text()
    play('skip thought skip goals')
    if key.startswith('open'):assert button('enter').is_disabled()
    play(f'goal:{g} enter arrive skip desk')
    assert '2 個查證點' in text()
    if i:
        old()
        if not matrix:
            play('#help');old();play('dismiss goals');old();play('desk')
            shot('desk')
def walk(i,o,g,order,k,ace=False):
    if ace:play('ace')
    for a,n in enumerate(order):
        if a==0 and int(n)!=[0,2,0][i]:play('fold')
        play('source:'+n)
        if i:old()
        if ace:
            if not a:
                play('queue:'+n)
                continue
            play('spend:'+n+' nextRead')
        else:play('take:'+n)
        if i:old()
        play('desk')
    if i:
        assert ('已使用' in old())==ace
        if order=='21' and i==1:assert '酉時謄錄' in text()
    play('preview')
    if i:
        t=old()
        if not order and i==1:assert '各房將收到城南' in t
        if len(order)<2:
            assert '放棄 '+str(2-len(order)) in t
            play('dismiss preview')
    play('meeting')
    if not i:
        play('claim:'+str(k))
        if k!=2:play(' '.join('pick:'+n for n in order)+' submit answer:'+str(1-k))
        play('resolve skip epilogue skip return send skip')
        if k==0:
            play('morning skip')
            assert root.locator('.arrived').count()==3 and '早安' in text()
        play('end')
    else:
        t=old(True)
        assert root.locator('.slip').count()==len(order)
        if order:play(' '.join('pick:'+n for n in order))
        play('submit')
        old(True)
        if i==1 and order=='0':assert '各房看到' in text()
        if i==2 and order=='1':assert '亥時首次立文' not in text()
        if not matrix:shot('proof')
        a=answer[i][order]
        play('answer:'+str(1-a))
        assert '不扣點' in old(True)
        play('dismiss answer:'+str(a))
        assert '查明的事' in old(True)
        play('return')
        t=text()
        assert '回到現代' in t and root.locator('.fileTile').count()==len(order)
        if i==2:
            assert ('21:10' in t)==('2' in order) and ('20:00' in t)==('1' in order),t
            assert ('70 分鐘' in t)==(order in ['12','21'])
            assert not private.search(t)
        else:
            assert ('17:42' in t)==(order=='21') and ('17:50' in t)
            assert ('怡君 100%' in t)==('0' in order)
            assert ('阿傑 100%' in t)==('1' in order and order!='21')
        if not matrix:shot('return')
        for n in order:
            play('file:'+n)
            if i==2 and n=='0':assert '17:40' in text() and '前輩轉交' in text()
            play('dismiss')
        for j in range(2):
            if j==legal[i].get(order):continue
            play('claim:'+str(j))
            assert '尚未送出' in text() and not button('send').count()
            play('dismiss')
        play('claim:'+str(k))
        secret=(i,k) in [(1,0),(2,1)]
        assert root.locator('.fileTile').count()==(0 if k==2 else 1 if i==2 and k==1 else 2)
        if k==2:assert ('已有足夠資料' in text())==(order in legal[i])
        if secret:
            assert button('send').is_disabled()
            play('recipient:0')
            assert '不能公開' in text() and not private.search(text())
            play('dismiss recipient:1')
            if i==2:assert ('通知前輩並私下送出' in text())==bool(o)
        else:
            assert not button('recipient:1').count() and not private.search(text())
        if not matrix:shot('send')
        play('send')
        t=text()
        assert root.get_attribute('data-view')=='receipt'
        if i==1 and k==0:assert all(v in t for v in ('08:55','09:10','09:30')) and '待補' not in t
        if i==2:assert '17:40' not in t and '補單子' not in t
        play('echo holdEcho')
        t=old()
        assert '回望' in t
        if i==1 and k==2:assert ('兩個版本都' in t)==(order in ['01','10'])
        play('reply skip lines')
        t=text()
        if i==1:
            if k==0:assert '刪掉了' in t and ('阿傑' in t)==bool(o)
            if k==1:assert '能讓她接著說嗎' in t and ('本來就想' in t)==(not o) and '終於講出口' in t
        else:
            if k==0 and not o:assert not private.search(t) and '事故原因' in t
            if k==1:assert ('謝謝你先跟我說' in t)==bool(o)
            assert '17:40' not in t and '單子我晚點補' not in t
        play('dismiss end')
    assert titles[i][k] in text() and ('本局目標已達成' if g==k else '本局目標未達成') in text(),text()
    if ace:assert '提示王牌' in text()
    shot('end')
    print('PASS',i,'AB'[o],g,order or '-',k,'ace' if ace else 'normal',titles[i][k],flush=True)
def run():
    global label
    for i in range(3):
        if matrix and i==0 or 'case' in sys.argv and i!=int(sys.argv[-1]):continue
        stats=[0,0,0]
        if matrix:
            combos=[(g,o,k) for g,o in itertools.product(range(2),answer[i]) for k in [2,legal[i].get(o)] if k!=None]
        else:combos=[(int(k==1),order,k) for k,order in enumerate([['12','01','02'],['20','01','21'],['12','02','10']][i])]
        if 'focus' in sys.argv:
            if not i:continue
            combos=[combos[i-1]]
        for g,order,k in combos:
            for o in range(2 if i else 1):
                label=f'{i}{o}{k}'
                cards=order if matrix or not o else [None,['20','10',''],['21','20','0']][i][k]
                open_story(i,o,g,'swap' if o else 'open:'+str(i))
                walk(i,o,g,cards,k,len(cards)==2 and bool(o))
                stats[2 if k==2 else int(g!=k)]+=1
            play('home')
        if matrix:assert stats==([6,6,32] if i==1 else [8,8,40]),stats
        print('TOTAL',i,sum(stats),stats,flush=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium')
    p=b.new_page(viewport=dict(width=width,height=844 if width>=390 else 568),is_mobile=True,has_touch=True,locale='zh-TW',reduced_motion='no-preference' if touch else 'reduce')
    p.context.set_offline(True)
    p.on('pageerror',lambda e:issues.append(str(e)))
    p.set_default_timeout(18000)
    p.set_content(src.decode())
    root=(p.frame_locator('iframe') if inline else p).locator('#storm-r1')
    root.locator('.cover').first.wait_for()
    try:run()
    except Exception:
        print(text()[-460:],issues)
        raise
    assert not issues
    print('PASS offline and no page errors')
    b.close()
