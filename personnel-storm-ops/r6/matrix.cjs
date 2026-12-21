// Check the text and choices on each visible screen, without consulting runtime data or saved progress.
(root, {sample,only}) => {
  const lines=[];
  const choices={0:{'':0,0:0,1:0,2:0,'01':0,'02':0,'12':0,'21':0},1:{'':1,0:0,1:1,2:0,'01':1,'10':1,'20':0,'21':1},2:{'':0,0:0,1:0,2:1,'01':1,'10':1,'02':0,'20':0,'12':1,'21':1}};
  const legal={0:{'12':0,'21':0,'01':1},1:{'20':0,'01':1,'10':1},2:{'12':0,'21':0,'20':1,'02':1}};
  const titles=[['三個人的明天','守口如瓶','還沒蓋下的章'],['業績悄悄改回','更正寫進紀錄','一筆業績待確認'],['紀錄補上 70 分鐘','前輩出面說明','書面說明已收件']];
  const content=()=>root.querySelector('main > :not([hidden])');
  const text=()=>content().innerText;
  const visible=k=>content().querySelector('[data-act="'+k+'"]');
  const assert=(flag,msg)=>{if(!flag)throw Error(msg+' '+text().slice(-240))};
  const secret=/前輩|17:40|單子我晚點補|我親耳聽見|資深匠師/;
  const modern=/青禾百貨|S17|R32|\d\d:\d\d|70 分鐘|開單|上線|變更單|前輩|專案經理|客戶資料|系統|群組|業績|月會|主管|協理|怡君|阿傑|儲存|試用期/;
  const old=pub=>{assert(!modern.test(text()),'era');if(pub)assert(!secret.test(text()),'private')};
  const click=(...keys)=>{
    for(const k of keys){
      const el=visible(k);
      if(!el&&['arrive','skip'].includes(k))continue;
      assert(el&&!el.disabled&&el.getClientRects().length,k);
      el.click();
      assert(!/undefined|NaN|S17/.test(text()),'stale text');
    }
  };
  const header=k=>root.querySelector('#'+k).click();
  const play=(i,g,o,order,k,ace)=>{
    click(o?'swap':'open:'+i,'skip');
    assert(!/R32/.test(text())&&text().includes('看看疑點'),'chat');
    if(i)assert(text().includes('開場 '+'AB'[o]),'opening');
    click('thought','skip','goals');
    assert(o||visible('enter').disabled,'no preselection');
    click('goal:'+g,'enter','arrive','skip');
    // Only the transition narration and its replay may connect the two eras.
    const bridge=content().querySelector('.crossing');
    const narrative=bridge.querySelector('p').innerText;
    const identity=bridge.querySelector('.identities').innerText.replace(/\s/g,'');
    assert(identity===['人資專員→吏部官員','業務助理→掌簿人','新進工程師→見習匠師'][i],'identity');
    assert(narrative.includes('職務卡')&&narrative.includes('醒'),'crossing');
    const cue=[['小真'],['怡君','阿傑'],['研發主管','前輩']][i][o];
    assert(narrative.includes(cue),'opening continuity');
    const task=content().querySelector('.arrival .chapterTitle b').innerText;
    const query=[['辦案數','造冊'],['傳閱前','當眾訂正'],['立文','私下核對']][i][g];
    assert(task.includes(query),'handoff task');
    if(i)assert(!modern.test(text().replace(bridge.innerText,'')),'ancient handoff');
    click('lines');
    const recap=content().querySelector('.recap').innerText;
    assert(recap.includes(narrative)&&recap.includes(task),'replay crossing');
    if(i)assert(!modern.test(text().replace(recap,'')),'ancient transcript');
    click('dismiss');
    click('desk');
    if(i){
      old(false);header('help');old(false);click('dismiss','goals');old(false);click('desk');
    }
    const names=[['退回重擬','密呈御史台','先不下結論'],['會前私下核對','月會公開更正','暫緩核定'],['提出時間軸','私下核實交辦','提交書面說明']][i];
    const firstLost=[['0','12'],['01','2'],['0','1']][i][g];
    const projected=legal[i][order]??2;
    const recovery=[['查受理簿','查呈報底稿','查受理簿'],['翻各房抄本','查核章分功頁','查核章分功頁'],['查修繕公文','查修繕公文']][i];
    assert(visible('preview').innerText.includes('預覽赴會'),'preview action');
    if(ace)click('ace');
    for(let z=0;z<order.length;z++){
      const n=order[z];
      if(!visible('source:'+n))click('fold');
      click('source:'+n);
      if(i)old(false);
      if(ace&&!z){click('queue:'+n);continue}
      const warn=!!content().querySelector('.warning');
      const lostNow=z===0?firstLost.includes(n):projected!==g&&(ace||!firstLost.includes(order[0]));
      assert(warn===lostNow,'charge warning '+i+' '+g+' '+order);
      if(ace)click('spend:'+n,'nextRead');else click('take:'+n);
      if(i)old(false);
      click('desk');
      assert(!visible('goals')&&text().includes('已鎖定'),'target locked');
      assert(text().includes('剩 '+(1-z)+' 個查證點'),'remaining');
      const lost=z?projected!==g:firstLost.includes(n);
      assert(lost===text().includes('已無法達成') && lost===text().includes('還能做什麼'),'lost desk');
      if(lost&&!z){
        const next=recovery[n];
        assert(content().querySelector('.direction').innerText.includes(next),'next action');
        assert([...content().querySelectorAll('.playcard')].some(b=>!b.disabled&&b.innerText.includes(next)),'available');
      }
    }
    if(i)assert(ace===text().includes('已使用'),'ace');
    click('preview');
    if(i){old(false);assert(order.length===2||text().includes('放棄 '+(2-order.length)),'budget')}
    assert(visible('meeting').innerText==='確認赴會','confirm');
    assert(text().includes('還能做什麼')===(projected!==g),'early outcome');
    click('dismiss');
    assert(text().includes('剩 '+(2-order.length)+' 個查證點'),'cancel preview');
    click('preview','meeting');
    assert(!visible('desk')&&!visible('goals')&&!visible('ace'),'locked');
    if(projected!==g)assert(text().includes('還能做什麼'),'meeting action');
    if(i){
      old(true);
      const where=i===1?(order[0]==='2'?'帳房':'論功堂'):'問責堂';
      assert(text().includes(where)&&text().includes('選擇處置'),'venue');
      for(const j of [0,1])if(j!==legal[i][order]){
        click('claim:'+j);old(true);
        assert(!visible('submit')&&text().includes('尚未處置'),'gap');
        click('dismiss');
      }
      click('claim:'+k);old(true);
      assert(content().querySelectorAll('.slip').length===order.length,'slips');
      if(order.length){
        const n=order[0];click('pick:'+n,'pick:'+n);
        assert(visible('submit').disabled,'withdraw');
      }
      for(const n of order)click('pick:'+n);
      click('submit');old(true);
      const ans=choices[i][order];
      if(i===1&&order==='0')assert(text().includes('各房看到'),'known assignment');
      click('answer:'+(1-ans));old(true);assert(text().includes('不扣點'),'retry');
      click('dismiss','answer:'+ans);old(true);
      assert(text().includes('查明的事')&&!visible('return'),'fact');
      if(k===2)assert(text().includes('已有足夠資料')===Object.hasOwn(legal[i],order),'voluntary');
      click('resolve','skip');old(true);
      assert(text().includes(where)&&visible('epilogue')&&!visible('return'),'ordered ruling');
      const ruling=i===1?['照這一份傳','照核章頁訂正','七日後帶齊']:['兩個時辰照卷','單獨問話','交書吏收下'];
      assert(text().includes(ruling[k]),'explicit decision');
      click('lines');assert(text().includes(ruling[k]),'ruling transcript');click('dismiss','epilogue','skip');old(false);
      assert(text().includes('處置結果')&&visible('return')&&!visible('send'),'after');
      const response=i===1?[['契書','當面跟她'],['準備了半年','把位子'],['賞銀','等七日']]:
        [['沒漏','沒拿出來'],['封袋我收了','先來說一聲'],['一起送去覆核','沒寫進去']];
      assert(text().includes(response[k][o]),'opening-specific aftermath');
      click('lines');assert(text().includes(response[k][o]),'after transcript');
      click('dismiss','return');
      assert(text().includes(names[k])&&!visible('claim:2')&&visible('dispatch'),'same route');
      assert(content().querySelectorAll('.fileTile').length===order.length,'record count');
      if(i===1){
        assert(text().includes('17:42')===(order==='21'),'alternate');
        assert(text().includes('怡君 100%')===order.includes('0'),'assigned');
        assert(text().includes('阿傑 100%')===(order.includes('1')&&order!=='21'),'circulated');
      }else{
        assert(text().includes('21:10')===order.includes('2'),'ticket time');
        assert(text().includes('20:00')===order.includes('1'),'release');
        assert(text().includes('70 分鐘')===(legal[i][order]===0),'interval');
        assert(!secret.test(text()),'protected');
      }
      for(const n of order){
        click('file:'+n);
        assert(text().includes('17:40')===(i===2&&n==='0'),'timestamp');
        click('dismiss');
      }
      click('dispatch','return','dispatch');
      assert(text().includes(names[k])&&!visible('claim:2'),'review without changing decision');
      const priv=(i===1&&k===0)||(i===2&&k===1);
      assert(content().querySelectorAll('.fileTile').length===(k===2?0:i===2&&k===1?1:2),'files');
      if(priv){
        assert(visible('send').disabled,'recipient');
        click('recipient:0');
        assert(text().includes('不能公開')&&!secret.test(text()),'blocked');
        click('dismiss','recipient:1');
        if(i===2)assert(text().includes('通知前輩並私下送出')===!!o,'reminder');
      }else assert(!visible('recipient:1')&&!secret.test(text()),'public');
      click('send');
      assert(root.dataset.view==='receipt','receipt');
      if(i===1&&k===0)assert(/08:55.*09:10.*09:30/s.test(text())&&!text().includes('待補'),'time order');
      assert(visible('reply')&&!visible('echo'),'direct modern response');
      click('reply','skip');
      assert(root.dataset.view==='reply'&&!visible('echo')&&!text().includes('回望'),'stay modern');
      click('lines');
      if(i===1&&k===1)assert(text().includes('本來就想')===!o&&text().includes('終於講出口'),'speech');
      if(i===2&&k===0&&!o)assert(!secret.test(text()),'public summary');
      if(i===2&&k===1)assert(text().includes('謝謝你先跟我說')===!!o,'advance notice');
      click('dismiss','end');
    }else{
      for(const j of [0,1]){
        if(j===projected)continue;
        assert(!visible('claim:'+j),'unsupported action');
        click('gap:'+j);assert(text().includes('證據不足')&&!visible('submit'),'gap only');click('dismiss');
      }
      click('claim:'+k);
      if(k!==2)click('pick:'+order[0],'pick:'+order[1],'submit','answer:'+(1-k));
      click('resolve','skip','epilogue','skip','return','send','skip');
      if(k===0){click('morning','skip');assert(root.querySelectorAll('.arrived').length===3,'seats')}
      click('end');
    }
    assert(text().includes(titles[i][k])&&text().includes('本局目標'+(g===k?'已':'未')+'達成'),'result');
    if(i)assert(!ace||text().includes('提示王牌'),'cue');
    assert(root.scrollWidth<=root.clientWidth+3,'width');
    lines.push(['PASS',i,'AB'[o],g,order||'-',k,ace?'ace':'normal',titles[i][k]].join(' '));
  };
  const i=only;
  const counts=[0,0,0];
  for(const order of Object.keys(choices[i])){
    for(const k of [legal[i][order],2].filter(Number.isInteger)){
      for(const g of [0,1]){
        for(const ace of (order.length===2?[false,true]:[false])){
          for(const o of (i?[0,1]:[0])){
            play(i,g,o,order,k,ace);
            counts[k===2?2:Number(k!==g)]++;
          }
          click('home');
        }
      }
    }
  }
  assert(counts.join()===['6,6,24','12,12,48','16,16,64'][i],'counts');
  lines.push('TOTAL '+i+' '+counts.join('/'));
  return lines;
}
