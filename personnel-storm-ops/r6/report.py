from pathlib import Path
import base64,json,hashlib,re,sys
root=Path(__file__).resolve().parents[2]
build=root/'personnel-storm/index.html'
dest=Path(sys.argv[1])
dest.mkdir(exist_ok=True,parents=True)
ops=root/'personnel-storm-ops/r6'
a=ops/'evidence'
b=a/'before'

v5='cc2e372ccd2b4fbe6c2259838a2ad01cd16b2752'
v6='bf0d426e933ff6a9f991d614b23e26fa25c37700'
sha=hashlib.sha256(build.read_bytes()).hexdigest()
codes=['hr','sales','eng']
roles=['裁撤名單','年關前夕','試用期最後一週']
checkpoints=[
('選案與開場',[
('home','選案先看現代職場','從全新進度打開遊戲。','人資卡先提早朝，另兩張卡都從現代情境切入。','人資卡改為《裁撤名單》。三張卡都用「查看訊息」進入。'),
('sales-a-goal0-opening','業務 A　怡君想分享這半年','選業務助理，等訊息播完。','先露出代碼與系統卡，快轉後前面的對話被折起。','先聽怡君說她想在月會分享，再從未寄出的草稿發現阿傑的名字。'),
('sales-b-goal0-opening','業務 B　阿傑沒接過這筆','完成 A，選「換開場 B，保留目標」。','需要先理解 S17 和個別預覽。','阿傑主動問起青禾百貨。小卡直接說明尚未寄給全組。'),
('eng-a-goal0-opening','工程 A　改過程式就要負全責嗎？','選新進工程師，等訊息播完。','版本編號先於研發主管的要求出現。','兩人先談昨晚上線的狀況。查到正式紀錄才看到版本編號。'),
('eng-b-goal0-opening','工程 B　前輩願意作證的條件','完成 A，選「換開場 B，保留目標」。','快轉後只剩最後兩句，少了前輩為何知情。','四句對話完整保留。前輩願意私下向專案經理說明，主角答應轉交前先通知。')]),
('穿越與查證',[
('hr-goal0-arrival','吏部　這個零怎麼來的？','選會後更正名單，翻開職務卡。','認出了同事，但「掛零」和查證的關係還沒說清楚。','穿越後顯示「明日早朝」。對話點出沒辦案和還在辦的差別。'),
('sales-a-goal0-arrival','商號　傳閱之前要做什麼？','業務 A 選公布前更正，穿越後讀完對話。','上方先放了本局目標，第一句疑點被折起。','資深夥計、掌簿人、總管事接力交代。第一輪才可暫緩，按「開始查證」才見目標列。'),
('eng-b-goal0-arrival','工部　只有誰能聽證言？','工程 B 選記錄先後，穿越後讀完對話。','先看目標，再聽承諾，早先的對話需另外回看。','見習匠師與資深匠師說清私下範圍。三句留在畫面，公文時辰要查過才知道。')]),
('首手走偏',[
('hr-wrong0-round-1','人資　想更正，卻先留了書吏','選會後更正 → 留住書吏 → 確認 → 回本案。','鎖頭顯示不能換目標，沒有指出剩下 1 點能拿哪份公卷。','查受理簿 → 密呈御史台 →《守口如瓶》。原目標未達成。'),
('hr-wrong1-round-1','人資　想保密，書吏已交班','選保密追查 → 調閱公卷 → 查受理簿 → 回本案。','提示只說今晚問不到書吏。','查呈報底稿 → 退回重擬 →《三個人的明天》。原目標未達成。'),
('sales-wrong0-round-1','業務　各房已經收到抄本','A 選公布前更正 → 翻查簿冊 → 查核章分功頁 → 回本案。','知道傳閱前更正已失效，還得猜最後一點用在哪裡。','翻各房抄本 → 在論功堂核對 → 月會公開更正 →《更正寫進紀錄》。原目標未達成。'),
('sales-wrong1-round-1','業務　暫緩後沒有傳錯的那一頁','B 選把更正寫進月會紀錄 → 暫緩傳閱 → 回本案。','提示有時效後果，沒有連到另一條處置。','查核章分功頁 → 會前私下核對 → 僅業務協理 →《業績悄悄改回》。原目標未達成。'),
('eng-wrong0-round-1','工程　先拿到封存證言','A 選記錄先後 → 私問資深匠師 → 回本案。','只問哪份公文能作憑，沒有指明哪一條路還能走。','查修繕公文 → 封袋放案邊 → 私下核實交辦 → 僅專案經理 →《前輩出面說明》。原目標未達成。'),
('eng-wrong1-round-1','工程　想私查，卻先有開閘日誌','B 選私下核對交辦 → 調閱公卷 → 查開閘日誌 → 回本案。','兩張卡都能查，沒有指出哪一張能補齊先後。','查修繕公文 → 提出時間軸 →《紀錄補上 70 分鐘》。原目標未達成，事故原因待查。')]),
('赴會與收束',[
('hr-early0-preview','空手赴會　先讀代價','人資選會後更正 → 不查卷 → 預覽赴會。','會議預覽和接著能點的說法不一致。','將放棄 2 點。「再想想」返回仍有 2 點，確認後才不能再查。'),
('hr-early0-meeting','人資　可提出與缺件分開','同上，確認赴會。','兩個無法成立的說法比保留判斷更醒目。','「先不下結論」為主要操作。缺件按鈕只查原因，仍可完成《還沒蓋下的章》。'),
('hr-early0-insufficient|hr-early0-gap-0','人資　沒有證據時查看「退回重擬」','空手赴會 → 查看退回重擬。','進入沒有出牌按鈕的選證據頁，容易以為操作中斷。','解釋缺少的兩份資料，直接提供「回去選說法」。'),
('sales-blocked-modern','業務　暫緩不代表已核准','B 選公布前更正 → 暫緩傳閱 → 翻各房抄本 → 赴會、答題 → 回公司。','兩點已用完，只有草稿儲存時間。需從三張卡自行排除無法送出的處置。','「暫緩核定」只延後青禾百貨這筆 →《一筆業績待確認》。'),
('eng-b-goal1-meeting','工程　證言放案邊','B 選私下核對 → 查修繕公文 → 私問資深匠師 → 確認赴會。','私下的話放在封袋，放卷和呈堂的差別不夠直接。','封袋寫明「放案邊 · 私下核實」。誤選全組被攔截，改選專案經理並通知前輩後才能送出。'),
('eng-early1-modern','工程　只有一份私下證言','B 選私下核對 → 私問資深匠師 → 放棄 1 點赴會 → 回公司。','資料不足時仍須從三個說法逐一判斷。','提交書面說明 →《書面說明已收件》。畫面不露出交辦原句或私訊時間。')])]
htmlout="""<!doctype html><html lang="zh-Hant-TW"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>人事風暴｜卡點前後與回歸結果</title><style>
*{box-sizing:border-box}body{background:#f4eee3;color:#253837;font:16px/1.65 system-ui,'Noto Sans CJK TC',sans-serif;margin:0 auto;max-width:980px}header,footer{background:#113d3e;color:#fff6dc;padding:28px 5%;border-bottom:5px solid #c39759}h1,h2,h3{font-family:serif;line-height:1.35;margin:.4em 0}header h1{font-size:clamp(25px,4vw,42px)}p{margin:8px 0}header b,footer b{color:#f2c77d}nav{display:flex;gap:14px;flex-wrap:wrap;margin:14px 0 0}a{color:inherit;text-decoration-thickness:1px;text-underline-offset:5px}main{padding:0 3% 28px}h2{margin-top:35px;font-size:25px}article{background:#fffcf5;padding:18px 3%;border:1px solid #d6c9b7;margin:16px auto 28px;border-radius:16px}h3{font-size:22px}h3 span{font:bold 15px sans-serif;color:#975226;margin-right:9px}.pair{display:grid;grid-template-columns:1fr 1fr;gap:16px}figure{margin:0;display:flex;flex-direction:column;min-width:0}figcaption{padding:9px 0;flex:1}figcaption b{display:block;color:#84501f}figure+figure b{color:#08645f}img{width:100%;max-width:390px;border-radius:10px;align-self:center}footer,code{overflow-wrap:anywhere}.route{border-bottom:1px solid #d6c9b7;padding-bottom:10px;font-size:15px;color:#665541}small{font-size:14px}details{background:#fffdf7;padding:16px;border-radius:12px}summary{cursor:pointer;font-weight:bold}li{margin-bottom:7px}.up{display:block;text-align:right;color:#10615d;font-size:14px;margin-top:12px}@media(max-width:650px){.pair{grid-template-columns:1fr}article{padding:16px 3%}h3{font-size:20px}}@media print{article{break-inside:avoid}img{max-width:235px}.pair{grid-template-columns:1fr 1fr}.up{display:none}}
</style><body><header id="top"><b>Jobus Play Lab　/　人事風暴　/　V1.2-R6</b><h1>原目標失效，這一局還能做什麼？</h1><p>用同一條路比較 R5 和 R6。從兩個人的訊息開始，走到查證、赴會，再核對處置和原目標。</p><nav>"""
for n,(name,items) in enumerate(checkpoints):htmlout+=f'<a href="#s{n}">{name}</a>'
htmlout+='''<a href="#results">逐局結果</a></nav></header><main><h2>測試範圍</h2><p>同路重走 25 局，共 10 局達成原目標、6 局轉往另一種處置、9 局保留判斷。六局轉向都按原目標顯示未達成。</p><p>手機直式 Chromium，390 × 844，減少動態，載入離線單檔。從職務卡操作畫面按鈕，含快轉、重玩與換開場。以下是實際畫面與走查判讀。真人首玩與實機另待驗證。</p>'''
j=0
for n,(name,items) in enumerate(checkpoints):
 htmlout+=f'<h2 id="s{n}">{name}</h2>'
 for key,title,route,old,new in items:
  j+=1
  htmlout+=f'<article id="p{j}"><h3><span>{j:02d}</span>{title}</h3><p class="route">{route}</p><div class="pair">'
  for stage,tag,f,caption in [(0,'R5　卡點',b,old),(1,'R6　回歸',a,new)]:
   pic=key.split('|')[stage if '|' in key else 0]+'.jpg'
   raw=(f/pic).read_bytes()
   data=base64.b64encode(raw).decode()
   htmlout+=f'<figure><figcaption><b>{tag}</b>{caption}</figcaption><img alt="{tag}　{title}" src="data:image/jpeg;base64,{data}"></figure>'
  htmlout+='</div><a href="#top" class="up">回到索引 ↑</a></article>'
htmlout+='<h2 id="results">25 局同路核對</h2>'
for i,key in enumerate(codes):
 after=json.loads((a/(key+'.json')).read_text())
 prev=json.loads((b/(key+'.json')).read_text())
 assert after['sha256']==sha and len(after['runs'])==[7,9,9][i]
 assert prev['sha256']=='8b836ecd4dc4eb2c1192d2258a234ff62b5707d3731ad78a4d5d5b21de671cef'
 htmlout+=f'<details open><summary>{roles[i]}　{len(after["runs"])} 局</summary><ol>'
 for x,y in zip(after['runs'],prev['runs'],strict=True):
  assert all(x[k]==y[k] for k in ['opening','goal','evidence','result','met','route','key'])
  deck=[['留住書吏','查受理簿','查呈報底稿'],['查核章分功頁','翻各房抄本','暫緩傳閱'],['私問資深匠師','查開閘日誌','查修繕公文']][i]
  picks=' → '.join(deck[int(n)] for n in x['evidence']) or '空手赴會'
  goal=[['會後更正','保密追查'],['公布前更正','月會紀錄'],['記錄先後','私下核對']][i][x['goal']]
  htmlout+=f'<li>{(x["opening"]+" · ") if i else ""}{goal}　{picks} → <b>{x["result"]}</b>　原目標{"已" if x["met"] else "未"}達成</li>'
 htmlout+='</ol></details>'
htmlout+=f'''<p>跨案核對　人資在早朝先選說法。業務和工程先出示卷宗、回答一問，再回公司選說法。三案在赴會前均可取消，確認後不可再查。</p><p>另測一般與王牌路徑 204 組，依開場、原目標、查法、取牌順序和實際處置分列。重試、取消和裝置複測另計。這是功能覆蓋範圍，無法估算玩家勝率。</p></main><footer><b>本機版本　未發布</b><p>R5　{v5}<br>R6　{v6}<br>通用流程　7ac50e5b2f689070aa3ece90eb5c409ac2cd94ad</p><small>離線版 SHA-256　{sha}</small></footer></body></html>'''
s=htmlout
review=(ops/'REVIEW.md').read_text()
rows=[line for line in review.splitlines() if re.search(r'^\| [0-9][0-9] ',line)]
assert len(rows)==23
q='<h2 id="qa">23 項自查</h2><p>本機功能檢查通過。另用 390 × 844 直式模擬觸控完成 15 局。開場、結算與重玩可操作。首輪人資觸控測試載入逾時，分開重測後三個結局全通過。320 × 568 抽查三案，建議操作在剩 1 點時能看到也能按。未測實體手機與真人理解。</p>'
q+='<p>初稿只有一張查證卡時多顯示 undefined，已修正並逐幕重驗。人物飛入時量到最多 18 像素的短暫寬差，動畫結束後歸零。簡化閱讀版另驗證 122 組合法路徑與九個結局。</p><div class="qa">'
for row in rows:
 name,result,info=[x.strip() for x in row.split('|')[1:4]]
 info=re.sub(r'\[([^\]]+)\]\([^)]+\)',r'\1',info)
 q+=f'<section><b>{name}</b><span>{result}</span><p>{info}</p></section>'
q+='</div><p><a href="#top">回到索引 ↑</a></p>'
s=s.replace('</nav>','<a href="#qa">23 項自查</a></nav>').replace('</main>',q+'</main>').replace('</style>', '.qa{background:#fffcf5;padding:5px 3%;border-radius:12px}.qa section{display:flex;align-items:center;flex-wrap:wrap;gap:6px 12px;padding:12px 0;border-top:1px solid #ddd2bf}.qa section:first-child{border:none}.qa span{font-size:14px;color:#85401e;margin-left:auto}.qa p{width:100%;margin:0;font-size:15px}</style>')
(dest/'storm-R6-review.html').write_text(s)
