"""Render the local audit as a Traditional Chinese PNG with the actual ending screens."""
from pathlib import Path
from html import escape
from base64 import b64encode
from playwright.sync_api import sync_playwright
import sys

here=Path(__file__).resolve().parent
out=Path(sys.argv[1]) if len(sys.argv)>1 else here/'evidence'/'review.png'
sections=(here/'REVIEW.md').read_text().split('## ')[1:]
data=[[[escape(c.strip()) for c in line.strip('|').split('|')] for line in sec.splitlines() if line.startswith('|')][2:] for sec in sections]
assert list(map(len,data))==[6,4,23]
def scene(name,caption):
    source=b64encode((here/'evidence'/f'{name}.png').read_bytes()).decode()
    return f'<figure><img src="data:image/png;base64,{source}"><figcaption>{caption}</figcaption></figure>'
def cells(info):
    row=''
    for i,values in enumerate(info):
        if len(values)==2:
            values=[f'{i+1:02}',values[0],'本機通過',values[1]]
        n,key,state,detail=values
        level='done' if state in ('本機通過','已核准','已完成') else 'block' if state=='BLOCKED' else 'pending'
        row+=f'<div class="row"><small>{n}</small><b>{key}</b><span class="{level}">{state}</span><div>{detail}</div></div>'
    return row
page_source="""<!doctype html><html lang="zh-Hant-TW"><meta charset="utf-8"><style>
*{box-sizing:border-box}body{margin:0;color:#2f2b27;background:#fcf7ec;font-family:"Noto Sans CJK TC",sans-serif;font-size:20px}
header{padding:33px 48px 30px;background:#132834;color:#ffedc4;border-bottom:6px solid #dca74c}
header div{display:flex;align-items:center;gap:14px;font-size:22px;font-weight:700}
header i{font:700 23px "Noto Serif CJK TC",serif;border:2px solid #ecbd6d;background:#8b3324;padding:0 6px;border-radius:6px;transform:rotate(-9deg)}
header small{color:#efcd91;margin-left:auto}h1{margin:20px 0 12px;font:900 46px "Noto Serif CJK TC",serif}
header p{margin:0;line-height:1.7;color:#fcf7ec;font-size:21px}main{margin:28px 46px}
h2{display:flex;align-items:center;gap:16px;font-size:29px;color:#773829;margin:34px 0 12px}
h2 em{font:700 21px Georgia,serif;color:#9b5530}
.row{display:grid;grid-template-columns:48px 168px 126px 1fr;gap:0;align-items:center;line-height:1.6;padding:11px 12px;border-bottom:1px solid #decdb2}
.row>div,figcaption{text-wrap:balance}.row:nth-of-type(odd){background:#f5eddc}.row small{font:700 19px Georgia;color:#956339}
.row span{font-size:17px;font-weight:700}.done{color:#086255}.pending{color:#91560c}.block{color:#a13126}
section{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}figure{margin:0}img{width:100%;display:block;border-radius:12px}
figcaption{line-height:1.55;margin-top:12px}aside{background:#e4efe7;border-left:5px solid #13675c;padding:16px 20px;margin-top:20px;line-height:1.65}
footer{background:#132834;color:#fbeac5;padding:28px 46px;line-height:1.75}footer div{color:#e1d4bc;font-size:17px;margin-top:6px}
</style><body><header><div><i>職</i> Jobus Play Lab　／　人事風暴<small>本機試玩　·　V1.2-R4</small></div>
<h1>兩個開場，三種結局</h1>
<p>業務助理和新進工程師共走完 12 條路徑，另回歸《明日早朝》3 個結局。<br>本機 Chromium 模擬手機觸控。尚無真人首玩與實體手機測試結果。</p></header>
<main><h2><em>01</em>業務助理　／　年關前夕</h2><section>"""+scene("100-end","先暫緩，私下查清分配。")+scene("101-end","讓怡君接過發言。")+scene("112-end","給這筆業績一個複核日期。")+"""</section>"""+cells(data[0][:3])+"""
<h2><em>02</em>新進工程師　／　試用期最後一週</h2><section>"""+scene("200-end","把「是我改的」後半句說完。")+scene("211-end","讓前輩自己說明。")+scene("202-end","先為自己的經過留下紀錄。")+"""</section>"""+cells(data[0][3:])+"""
<h2><em>03</em>人資專員　／　明日早朝</h2><section>"""+scene("greeting2","三人入座，問候以文字呈現。")+scene("001-end","守口如瓶。")+scene("002-end","還沒蓋下的章。")+"""</section><aside>"""+data[1][3][1]+"""</aside>
<h2><em>04</em>遊戲開發核查母清單　·　23 項</h2>"""+cells(data[2])+"""
</main><footer><b>下一輪試玩</b>　觀察 5–8 位首玩者獨立完局、自發再玩與是否改變策略。<div>設計指導藍圖 V1.3　·　9b9d634　｜　遊戲版本 6e7383a　｜　未發布</div></footer></body></html>"""
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
    p=browser.new_page(viewport={'width':1132,'height':1100},device_scale_factor=1.5)
    p.set_content(page_source)
    p.evaluate('document.fonts.ready')
    assert p.evaluate('document.body.scrollWidth')==1132
    assert p.evaluate('[...document.images].every(img=>img.complete&&img.naturalWidth>0)')
    print('PASS',len(data[0]),len(data[1]),len(data[2]),p.evaluate('document.body.scrollHeight'))
    p.screenshot(path=out,full_page=True)
    browser.close()
