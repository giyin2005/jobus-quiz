"""Rehearse the three approved first-play routes by tapping the delivered R2 game."""
import hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
game = here.parents[1] / 'personnel-storm' / 'index.html'
evidence = here.parent / 'guide' / 'evidence'
errors = []
goals = ['明天會後更正名單', '保密追查交辦']
titles = ['三個人的明天', '守口如瓶', '還沒蓋下的章']

def walk(browser, outcome, target, shots=True):
    page = browser.new_page(viewport={'width':390, 'height':844}, has_touch=True,
                            is_mobile=True, locale='zh-TW', reduced_motion='no-preference')
    page.set_default_timeout(5800)
    page.on('pageerror',lambda error: errors.append(str(error)))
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
    check('職','Jobus Play Lab','點一張職務卡，開始你的故事。',screenshot='home' if outcome==0 else None)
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
        check('今晚無法把兩份公卷都查完',screenshot='cost')
        tap('brand dismiss')
        check('確認查證，花 1 個查證點')
        tap('help dismiss')
        check('確認查證，花 1 個查證點')
        tap('dismiss ace source:0 queue:0 source:1')
        check('今晚無法把兩份公卷都查完','確認後剩 0 個查證點')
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
    finish_dialogue('epilogue')
    finish_dialogue('return')
    check('這一次，由你回覆')
    tap('send')
    finish_dialogue('end')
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
    check('點一張職務卡')
    page.close()

if __name__=='__main__':
    print('sha256',hashlib.sha256(game.read_bytes()).hexdigest())
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
        print('Chromium',browser.version,'390 x 844 touch, animated')
        for end,target in [(0,0),(1,1),(2,0)]:
            walk(browser,end,target)
        walk(browser,1,0,False)
        browser.close()
    print('PASS three endings plus crossed objective, replay, exit and private recipient. JS errors',errors)
