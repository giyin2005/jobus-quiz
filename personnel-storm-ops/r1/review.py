"""Produce a short review sheet using the captured 390px screens."""
from check import *
from html import escape
rows=[list(map(str.strip,l.split('|')[1:-1])) for l in (here/'REVIEW.md').read_text().splitlines() if l.startswith('| ')][1:]
assert len(rows)==23
lines=''.join('<tr><td>'+a+'</td><td>'+b+'</td><td class="'+('stop' if c=='BLOCKED' else 'ok' if c.startswith(('本機','已')) else 'wait')+'">'+c+'</td><td>'+d+'</td></tr>' for a,b,c,d in rows)
cards=''
for pic,txt in [('intro','週一深夜的交接'),('desk','兩點怎麼用'),('cross','朝堂上親自指出疑點')]:
    cards+='<figure><img src="data:image/png;base64,'+base64.b64encode((ev/('390-'+pic+'.png')).read_bytes()).decode()+'"><figcaption>'+txt+'</figcaption></figure>'
style="""@page{size:A4;margin:0}*{box-sizing:border-box}body{font:14px/1.65 'Noto Sans CJK TC';margin:0;color:#1e3542;-webkit-print-color-adjust:exact}section{width:210mm;height:296mm;padding:15mm 13mm;position:relative;break-after:page}section:last-child{break-after:auto}header,footer{display:flex;justify-content:space-between;color:#216058;font-size:12px;font-weight:700;letter-spacing:1px;border-top:2px solid;padding-top:9px}footer{position:absolute;bottom:12mm;left:13mm;right:13mm;font-size:10px;border-width:1px;letter-spacing:0}h1{font-size:31px;margin:20px 0 5px}p{margin:6px 0 13px}h2{font-size:18px;margin:14px 0 3px;color:#923f21}article{display:flex;gap:14px;margin-top:22px}figure{margin:0;flex:1}img{width:100%;border-radius:10px}figcaption{text-align:center;font-weight:bold;color:#155b52;font-size:13px}aside{background:#ecf4f1;border-left:4px solid #34766e;padding:13px 15px;margin:17px 0}table{border-collapse:collapse;width:100%;font-size:12px;white-space:nowrap}td,th{padding:6px 5px;border-bottom:1px solid #d7e2e2;text-align:left}td:first-child{color:#6c7976}thead{background:#18554f;color:white}td:nth-child(3){font-weight:700}.ok{color:#126656}.wait{color:#945312}.stop{color:#a1291e}.meta{font-size:11.5px;color:#435963}"""
def page(no,text):
    return '<section><header><span>JOBUS　/　PLAY LAB　　 人事風暴</span><span>第一階段　・　V0.2.0-R1</span></header>'+text+'<footer><span>2026.12.20　　遊戲 0892765　　指導藍圖 V1.3　　文件 9b9d634</span><span>本地試玩　　'+no+' / 02</span></footer></section>'
doc='<!doctype html><html lang="zh-Hant-TW"><meta charset="utf-8"><style>'+style+'</style>'+page('01','''<h1>明日早朝，妳會替誰說話？</h1><p>點「人資專員」開始。先聽一則主管的訊息，看看小真交接了什麼。這局只有兩點，怎麼查由妳決定。建議先自由玩一局，再看含結局的 77 秒示範。</p><article>'''+cards+'''</article>
<h2>試玩時，請留意三件事</h2>
<p>點卡後能否聽見配樂與訊息聲？第一手查完，知道自己錯過了什麼嗎？走到結局時，哪一句話讓你想再做一次不同的決定？</p>
<aside><b>如果聽不到聲音</b><br>點右上「有聲」檢查背景音樂及操作音效，再按「重新啟動聲音」。若只見「翻頁版」，目前是靜態閱讀，請改用一般瀏覽器開啟完整遊戲。</aside>
<p class="meta">已驗證 Chromium 的聲音訊號及錄影音軌。實體手機、LINE 內建瀏覽器及真人重玩仍待確認。業務與工程可完整遊玩，部分人物與片尾沿用共用演出。</p>''')+page('02','''<h1>開發後自查</h1><p>母清單 V1.0 共 23 項。本機通過的項目只涵蓋已執行的腳本與畫面檢查。</p>
<table><thead><tr><th>項次</th><th>項目</th><th>目前狀態</th><th>依據與驗收範圍</th></tr></thead><tbody>'''+lines+'''</tbody></table><p class="meta">可交第一階段有聲試玩。正式內測編號、外部分享與遠端學習紀錄尚未完成。本版未對外發布。<br>開工依據為 12 項回饋、穿越熱血版劇本與負責人核准的 R1 提案。測試明細見交接包 TESTS.md。</p>''')+'</html>'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium')
    p=b.new_page()
    p.set_content(doc)
    p.emulate_media(media='print')
    p.evaluate('document.fonts.ready')
    print(p.evaluate("Array.from(document.querySelectorAll('section')).map(s=>[s.lastElementChild.offsetTop-s.querySelector('.meta').offsetTop-s.querySelector('.meta').offsetHeight,s.scrollWidth,s.offsetWidth])"))
    p.pdf(path='/workspace/shared/storm-R1-review.pdf',prefer_css_page_size=True,print_background=True)
    b.close()
