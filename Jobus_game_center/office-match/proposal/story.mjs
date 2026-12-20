import {cfg,cases,parties,info,offer,preview,current} from './rules.mjs'

export const mornings=['怎麼現在才說？','明天已經排滿了','難得正常的一天','月底結帳日','今天要跑外點']
export const names=['合約','正本']
export const places=['行政部','檔案室']
export const tools=['空手','用上次那份 PPT 改','先喝一口珍奶']
export const perks=['這局靠自己','接下 V9，省 3 分鐘','第一次接下 0～5 分鐘的工作，精神 +6']
export const labels=['先不接','明天再做','我來做']
export const arrows=['←','↑','→']
export const cards={
  report:['報表小乖','report','joy','營收差一個零，你幫我對一下？','核對營收'],
  bill:['核銷精靈','bill','worried','報價含稅，成本那欄也含嗎？','核對成本'],
  slide8:['簡報寶寶 V8','pitch','baby','第三頁改一下就好。','簡報初稿'],
  slide9:['簡報寶寶 V9','pitch','sly','主管剛傳了一張表，順便換。','V8 又回來了'],
  slide10:['簡報寶寶 V10','pitch','worried','Logo 再放大一點，這次真的最後一版。','V9 又回來了'],
  finance:['財務部王大姐','coin','stoic','我都要打卡了，這幾張還沒核。','財務補件'],
  mail:['未讀小紅點','mail','worried','交接通知來了，要先看嗎？','交接通知'],
  meeting:['會議先生','meeting','smug','報價逐項對，十五分鐘就散。','確認報價'],
  coffee:['續命小拿鐵','coffee','joy','請你幫我顧一下分機。','我只去樓下買咖啡。'],
  cat:['董事長的貓','cat','cat','你幫忙顧貓，秘書順路幫你送。','秘書去銀行，貓留給你。'],
  calendar:['行事曆妹妹','calendar','joy','幫忙喬會議室，散會時一起交。','我今天都在座位上。'],
  cake:['慶生蛋糕','cake','joy','幫我對名單，散會時順路送。','我今天只來得及取蛋糕。'],
  host:['尾牙麥霸','mic','smug','兩箱都封好了？我一起載。','我今天就在樓上彩排。'],
  contract:['印表機阿伯','printer','stoic','合約都印好了，再跑一趟就能交。','合約'],
  original:['歸檔小箱','archive','stoic','這箱正本，總務還在等你點交。','正本'],
  'a-zhe':['阿哲','wifi','joy','我幫你核，紀錄你明早補。','阿哲代核'],
  notes:['會議紀錄君','report','stoic','開完會了。剛才是誰說他會整理？','最後一張'],
}
export const fileKind=n=>n<0?'缺章件':n===16?'整批件':'一般件'
export const fileIndex=k=>['contract','original'].indexOf(k)
export const clock=s=>{
  const t=18*60-s.time
  return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
}
export function appointment(s){
  return s.helper?'已約'+cards[s.helper][0]+' · 不能換人':'只能約一位 · 尚未約人'
}
export function message(s){
  if(s.d.s===4)return ['留在辦公室點交，請阿哲代核。','本人開完會才能當面交。'][info(s)] ??
    '外點通知未讀。辦公室、會後交接只開放一種。'
  return '小拿鐵和貓的秘書在辦公室交接。行事曆妹妹和慶生蛋糕要你本人開會。兩份都沒缺章，才能搭器材車。'
}
export function files(s){
  return cases[s.d.f].map((n,i)=>({
    name:names[i],where:places[i],kind:fileKind(n),debt:Math.abs(n),cost:cfg[s.d.s][2],
    status:s.docs[i]===-1?(s.reserved&(1<<i)?'已約代送':''):(['明天重跑','已排明天',s.bookedDocs[i]?'已交接':'已自送'][s.docs[i]])
  }))
}
export function brief(s){
  const paired=s.d.s<2&&[2,3].includes(s.d.f)
  return paired?'行政部和檔案室各有人順路，這局只能約一位。':
    ['三位同事會陸續來找你，只能約一位。','三位同事會陸續來找你，只能約一位。','你可以問同事，也可以自己跑。','兩份都能封箱，器材車可以一次載走。',message(s)][s.d.s]
}
export function description(s){
  const k=current(s), [name,art,mood,quote,tag]=cards[k]
  const c={name,art,mood,quote,tag,extra:'',blue:k==='report'||k==='bill'}
  const a=offer(s),i=fileIndex(k)
  if(a){
    c.tag='同事 '+(a.slot+1)+'/3 · '+['不順路','去行政部','去檔案室','器材車'][a.route]
    c.quote=a.route?quote:tag
    const condition=a.person<2?'辦公室交接':a.person<4?'本人開會':'兩份都能封箱'
    c.extra=a.eligible?condition+' · 能送'+['','合約','正本','兩份'][a.route]:a.reason
  }else if(i!==-1){
    const f=files(s)[i]
    c.tag=f.name+' → '+f.where
    c.extra=f.kind+' · '+(f.status?'已約 '+cards[s.helper][0]+'，右滑點交':'自己送 '+f.cost+' 分，延期 '+f.debt+' 分')
  }else if(k==='meeting'){
    c.extra='← 阿哲稍後代核 3 分　↑ 延期　→ 本人 15 分'
  }else if(k==='finance'){
    c.extra='只補先不接的資料 · 共 '+s.data.filter(x=>x==='pending').length+' 份'
  }else if(k==='a-zhe'&&!s.ask){
    c.quote='陪我順一下明天的開場白？'
    c.tag='陪練'
    c.extra=s.own?'你已確認報價':'報價已延期，陪練無法補件'
  }else if(k==='mail'){
    if(s.d.s===4)c.quote='外點的交接通知來了，要先看嗎？'
    c.extra='← 跳過　↑ 明早回信　→ 現在讀'
  }else if(k==='notes'){
    c.extra=s.quoted?(s.own?'本人已確認報價':'阿哲已代核，明天還要補紀錄'):'報價未核，沒有會議可記'
  }else if(k.startsWith('slide')){
    c.extra=['右滑放進寄件匣，稍後還有 V9','右滑覆蓋 V8，還有 V10','右滑覆蓋 V9，最後一張後自動寄出'][+k.slice(5)-8]
  }else if(c.blue)c.extra='← 等財務補件　↑ 延期無法補　→ 核對'
  return c
}
export const notesText='本人開會　← 明天 4　↑ 明天 2　→ 今天 2<br>阿哲代核　← 明天 14　↑ 明天 12<br>　　　　　→ 今天 2，明天 10（單位為分鐘）'
export function impact(s,a){
  const [t,,,b]=preview(s,a).delta
  return [t&&'今天 '+t,b&&'明天 +'+b].filter(Boolean).join(' · ') || '不花時間'
}
export function recap(s,e){
  const {card:k,a}=e
  const line={
    report:['營收待補','營收延期','營收已核對'],bill:['成本待補','成本延期','成本已核對'],
    finance:['財務缺件','補件延期','待補資料已核對'],mail:['跳過通知','明早回信','已讀交接通知'],
    meeting:['等阿哲代核','報價延期','報價已確認'],
    slide8:['寄件匣空白','寄件匣空白','V8 放進寄件匣'],
    slide9:['保留 V8','保留 V8','V9 覆蓋 V8'],slide10:['保留 V9','保留 V9','V10 覆蓋 V9'],
    'a-zhe':s.ask?['報價缺件','報價延期','阿哲已代核']:['阿哲自己練','明早陪練','陪練完成'],
    notes:s.quoted?['明天重辦','明天整理',s.own?'完成紀錄':'明天補完紀錄']:['沒有會議可記','沒有會議可記','確認紀錄空白']
  }[k]
  if(line)return line[a]
  if(parties.includes(k))return ['這次先不約','明天再幫忙',s.helper===k?'已約送'+['','合約','正本','兩份'][s.reserved]:'幫了忙，沒有代送'][a]
  return ['明天重跑','明天點交',!s.helper||e.delta[0]?'已自己送達':'已交接給'+cards[s.helper][0]][a]
}
