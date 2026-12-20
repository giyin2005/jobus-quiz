"""Rehearse the three approved first-play routes by tapping the delivered R3 game."""
import hashlib
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
game = here.parents[1] / 'personnel-storm' / 'index.html'
evidence = here / 'evidence'
errors = []
goals = ['明天會後更正名單', '保密追查交辦']
titles = ['三個人的明天', '守口如瓶', '還沒蓋下的章']

def walk(browser, outcome, target, shots=True):
    page = browser.new_page(viewport={'width':390, 'height':844}, has_touch=True,
                            is_mobile=True, locale='zh-TW', reduced_motion='no-preference')
    page.set_default_timeout(5800)
    page.on('pageerror',lambda error: errors.append(str(error)))
    page.evaluate("""()=>{
        window.recordedGreetings=[];
        const start=AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start=function(...args){
          if(this.buffer && this.buffer.duration>.35){
            const data=this.buffer.getChannelData(0);
            const v=Math.sqrt(data.reduce((a,x)=>a+x*x,0)/data.length);
            recordedGreetings.push([this.buffer.duration,v,this.context.state,this.bus?.gain.value]);
          }
          return start.apply(this,args);
        };
        const connect=AudioBufferSourceNode.prototype.connect;
        AudioBufferSourceNode.prototype.connect=function(bus,...args){
          this.bus=bus;return connect.call(this,bus,...args);
        };
    }""")
    page.set_content(game.read_text())
    root = page.locator('#storm-r1')
    root.locator('.cover').first.wait_for()
    def button(key):
        return root.locator(f'[data-act="{key}"]:visible, [id="{key}"]:visible').last
    def tap(sequence):
        for key in sequence.split():
            page.wait_for_timeout(258)
            assert button(key).is_enabled(), (key, root.inner_text())
            button(key).tap()
    def finish_dialogue(next_step):
        if button('skip').count():
            tap('skip')
        tap(next_step)
    def check(*words, screenshot=None):
        content = root.inner_text()
        for word in words:
            assert word in content,(word,content)
        assert not errors, errors
        if screenshot and shots:
            page.wait_for_timeout(760)
            page.screenshot(path=evidence/f'{screenshot}.png',full_page=True)
    print('START',goals[target],titles[outcome])
    assert not button('help').count()
    check('職','Jobus Play Lab','兩次查證，你會替誰說話？',screenshot='home' if outcome==0 else None)
    tap('open:0')
    check('點左上「職 Jobus Play Lab」回選案','怎麼玩')
    if outcome==0:
        tap('brand')
        check('會清除這一局的進度')
        tap('dismiss help')
        check('查證兩輪','提示王牌怎麼用？',screenshot='help')
        tap('dismiss')
    finish_dialogue('thought')
    finish_dialogue('goals')
    assert button('enter').is_disabled()
    check(*goals, '今晚最多查兩份資料')
    tap('goal:'+str(target))
    if outcome==0:
        check('翻開職務卡',screenshot='goal')
    tap('enter')
    if outcome==1 and button('arrive').count():
        tap('brand')
        check('離開這一局')
        tap('dismiss')
    root.locator('.theatre').wait_for()
    finish_dialogue('desk')
    check('第一輪查證','剩 2 個查證點','限時線索','受理簿／呈報底稿',goals[target],
          screenshot='desk' if outcome==0 else None)
    if outcome==0:
        tap('source:0')
        expected_cost='今晚無法把兩份公卷都查完' if target==0 else '拿到的紙條僅私交御史台'
        check(expected_cost,screenshot='cost')
        tap('brand dismiss')
        check('確認查證，花 1 個查證點')
        tap('help dismiss')
        check('確認查證，花 1 個查證點')
        tap('dismiss ace source:0 queue:0 source:1')
        check(expected_cost,'確認後剩 0 個查證點')
        tap('cancelPlan')
        check('剩 2 個查證點')
        tap('fold source:1')
        check('確認後書吏就會交班')
        tap('take:1 desk')
        assert not button('source:0').count()
        check('最後一輪查證','剩 1 個查證點')
        tap('preview')
        check('放棄剩下的 1 個查證點')
        tap('dismiss source:2 take:2 desk')
    elif outcome==1:
        tap('source:0 take:0')
        check('僅私交御史台')
        tap('desk source:1 take:1 desk')
    else:
        tap('preview')
        check('放棄剩下的 2 個查證點')
        tap('dismiss ace source:0 queue:0 source:2 spend:2 nextRead desk')
        check('提示王牌 · 已使用','剩 0 個查證點',screenshot='ace')
    check('剩 0 個查證點')
    tap('preview meeting')
    check('選開場說法','選證據','回答最後一問',screenshot='meeting' if outcome==0 else None)
    if outcome==0:
        tap('claim:0 pick:1')
        check('還差一份證據','1 / 2')
        assert button('submit').is_disabled()
        tap('pick:2 submit')
        check('只計已結案', '三人明明有在辦案',screenshot='question')
        tap('answer:0')
        check('換證據','換個說法','再答一次')
        tap('dismiss answer:1')
        check('18 件都在辦', '退回重擬')
    elif outcome==1:
        tap('claim:1 pick:0 pick:1')
        check('會上公開','僅私交御史台 · 已封存','2 / 2',screenshot='sealed')
        assert not button('public:0').count() and not button('private:0').count()
        tap('pick:0 pick:0 submit')
        check('密件已封存')
        tap('answer:0')
        check('密呈御史台')
    else:
        tap('claim:1 pick:0 pick:2 submit')
        check('受理簿','先不下結論')
        tap('claim:2')
        check('確認暫緩，之後補查')
    tap('resolve')
    if outcome==0:
        if shots:
            tap('pause step')
            check('尚未結案，便算從未辦過嗎？')
            tap('lines')
            check('啟稟大人')
            tap('dismiss pause')
            button('epilogue').wait_for(timeout=15000)
            check('退回重擬・三人留任',screenshot='ruling')
            tap('epilogue')
            check('我們的值牌',screenshot='hall')
            button('return').wait_for(timeout=22000)
            check('多謝大人，替我們三人說話！','還有三個人的明天',screenshot='bow')
            tap('lines')
            check('一個也不少','老婦人的訴狀','都聽見了')
            tap('dismiss return')
        else:
            finish_dialogue('epilogue')
            finish_dialogue('return')
        check('週一 23:01','退回補正，要求重新核對','志明','阿晴','小真',screenshot='return')
        tap('send')
        check('週二 15:00','客服同事群組')
        if shots:
            button('morning').wait_for(timeout=27500)
            check('明天見 ♥',screenshot='tomorrow')
            tap('lines')
            check('謝謝你願意在會議上幫我們說話','一個也不少','整理抽屜','還好，可以自己打給她了')
            assert root.locator('#popup').inner_text().count('明天見')==4
            tap('dismiss morning')
            tap('pause')
            check('08:58','你推開辦公室的門',screenshot='empty')
            assert root.locator('.arrived').count()==0
            for idx,who in enumerate(('志明','阿晴','小真')):
                tap('step')
                check('早啊！' if not idx else '早安！',screenshot='hi'+str(idx))
                assert root.locator('.arrived').count()==idx+1
                assert root.locator('.speaking .staffTag').inner_text()==who
            voices=page.evaluate("recordedGreetings")
            print('3 in-game greetings (duration, RMS, context, FX gain)',voices)
            assert len(voices)==3 and all(d>.36 and peak>.015 and state=='running' and gain>.9 for d,peak,state,gain in voices)
            tap('step')
            check('真的謝謝你',screenshot='thanks')
            tap('step')
            check('09:00','我是跟您約好回電的小真',screenshot='phone')
            tap('step')
            check('能像平常一樣說聲早安')
            tap('lines')
            assert '早餐' not in root.inner_text()
            tap('dismiss rewind')
            check('08:58')
            assert not root.locator('.arrived').count()
        else:
            finish_dialogue('morning')
            check('08:58', '早晨的辦公室')
        finish_dialogue('end')
        check('昨天的一句明天見','三聲早安','當初是誰交代','早上九點')
        assert '半糖少冰' not in root.inner_text()
        if shots:page.wait_for_timeout(1200)
    else:
        finish_dialogue('epilogue')
        finish_dialogue('return')
        check('這一次，由你回覆')
        tap('send')
        finish_dialogue('end')
        assert not root.locator('.castStrip').count() and not page.evaluate("recordedGreetings")
        if outcome==1:check('半糖少冰','多等一個工作日')
        else:check('補查','週五')
    achieved = outcome==target
    next_goal = 1-target if achieved else target
    check(titles[outcome],goals[target],'本局目標已達成' if achieved else '本局目標未達成',
          '下一局 · '+goals[next_goal],screenshot='end-'+str(outcome))
    if outcome==1 and target==0:
        check('錯過會後更正的期限')
    print('PASS',titles[outcome], '達成' if achieved else '未達成','下一局',goals[next_goal])
    if outcome==2:
        tap('brand')
    else:
        tap('retry')
        finish_dialogue('thought')
        finish_dialogue('goals')
        assert button('goal:'+str(next_goal)).get_attribute('aria-pressed')=='true'
        tap('brand home')
    check('兩次查證，你會替誰說話？')
    page.close()

if __name__=='__main__':
    print('sha256',hashlib.sha256(game.read_bytes()).hexdigest())
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
        print('Chromium',browser.version,'390 x 844 touch, animated')
        crossed_only='--public-cross' in sys.argv
        if not crossed_only:
            for end,target in [(0,0),(1,1),(2,0)]:
                walk(browser,end,target)
            walk(browser,1,0,False)
        walk(browser,0,1,False)
        browser.close()
    print('PASS', 'public ending with privacy objective' if crossed_only else 'three endings plus both crossed objectives, replay, exit and private recipient', 'JS errors',errors)
