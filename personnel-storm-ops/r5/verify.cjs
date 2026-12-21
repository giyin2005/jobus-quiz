// Check the text and choices on each visible screen, without consulting runtime data or saved progress.
(root, {sample,only}) => {
  const lines=[];
  const choices={1:{'':1,0:0,1:1,2:0,'01':1,'10':1,'20':0,'21':1},2:{'':0,0:0,1:0,2:1,'01':1,'10':1,'02':0,'20':0,'12':1,'21':1}};
  const legal={1:{'20':0,'01':1,'10':1},2:{'12':0,'21':0,'20':1,'02':1}};
  const titles=[['三個人的明天','守口如瓶','還沒蓋下的章'],['業績悄悄改回','更正寫進紀錄','一筆業績待確認'],['紀錄補上 70 分鐘','前輩出面說明','書面說明已收件']];
  const content=()=>root.querySelector('main > :not([hidden])');
  const text=()=>content().innerText;
  const visible=k=>content().querySelector('[data-act="'+k+'"]');
  const assert=(flag,msg)=>{if(!flag)throw Error(msg+' '+text().slice(-240))};
  const secret=/前輩|17:40|單子我晚點補|我親耳聽見|資深匠師/;
  const modern=/S17|R32|\d\d:\d\d|70 分鐘|開單|上線|變更單|前輩|專案經理|客戶資料|系統|群組|業績|月會|主管|協理|怡君|阿傑|儲存|試用期/;
  const old=pub=>{assert(!modern.test(text()),'era');if(pub)assert(!secret.test(text()),'private')};
  const click=(...keys)=>{
    for(const k of keys){
      const el=visible(k);
      if(!el&&['arrive','skip'].includes(k))continue;
      assert(el&&!el.disabled&&el.getClientRects().length,k);
      el.click();
    }
  };
  const header=k=>root.querySelector('#'+k).click();
  const play=(i,g,o,order,k)=>{
    click(o?'swap':'open:'+i,'skip');
    if(i)assert(text().includes('開場 '+'AB'[o]),'opening');
    click('thought','skip','goals');
    assert(o||visible('enter').disabled,'no preselection');
    click('goal:'+g,'enter','arrive','skip');
    if(i){
      // The bridge compares both periods. Keep checking the ancient dialogue separately.
      const bridge=content().querySelector('.crossing');
      assert(!modern.test(text().replace(bridge?.innerText||'','')),'ancient handoff');
      click('lines');
      const recap=content().querySelector('.recap');
      assert(!modern.test(text().replace(recap?.innerText||'','')),'ancient transcript');
      click('dismiss');
    }
    click('desk');
    if(i){
      old(false);header('help');old(false);click('dismiss','goals');old(false);click('desk');
    }
    const ace=!!o&&order.length===2;
    if(ace)click('ace');
    for(let z=0;z<order.length;z++){
      const n=order[z];
      if(!visible('source:'+n))click('fold');
      click('source:'+n);
      if(i)old(false);
      if(ace&&!z){click('queue:'+n);continue}
      if(ace)click('spend:'+n,'nextRead');else click('take:'+n);
      if(i)old(false);
      click('desk');
      assert(!visible('goals'),'target locked');
    }
    if(i)assert(ace===text().includes('已使用'),'ace');
    click('preview');
    if(i){old(false);assert(order.length===2||text().includes('放棄 '+(2-order.length)),'budget')}
    click('meeting');
    if(i){
      old(true);
      assert(content().querySelectorAll('.slip').length===order.length,'slips');
      for(const n of order)click('pick:'+n);
      click('submit');old(true);
      const ans=choices[i][order];
      if(i===1&&order==='0')assert(text().includes('各房看到'),'known assignment');
      click('answer:'+(1-ans));old(true);assert(text().includes('不扣點'),'retry');
      click('dismiss','answer:'+ans);old(true);
      assert(text().includes('查明的事'),'fact');
      click('return');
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
      for(const j of [0,1])if(j!==legal[i][order]){
        click('claim:'+j);
        assert(!visible('send')&&text().includes('尚未送出'),'gap');
        click('dismiss');
      }
      click('claim:'+k);
      const priv=(i===1&&k===0)||(i===2&&k===1);
      assert(content().querySelectorAll('.fileTile').length===(k===2?0:i===2&&k===1?1:2),'files');
      if(k===2)assert(text().includes('已有足夠資料')===Object.hasOwn(legal[i],order),'voluntary');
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
      click('echo','holdEcho');old(false);
      if(i===1&&k===2)assert(text().includes('兩個版本都')===(legal[1][order]===1),'versions');
      click('reply','skip','lines');
      if(i===1&&k===1)assert(text().includes('本來就想')===!o&&text().includes('終於講出口'),'speech');
      if(i===2&&k===0&&!o)assert(!secret.test(text()),'public summary');
      if(i===2&&k===1)assert(text().includes('謝謝你先跟我說')===!!o,'advance notice');
      click('dismiss','end');
    }else{
      click('claim:'+k);
      if(k!==2)click('pick:'+order[0],'pick:'+order[1],'submit','answer:'+(1-k));
      click('resolve','skip','epilogue','skip','return','send','skip');
      if(k===0){click('morning','skip');assert(root.querySelectorAll('.arrived').length===3,'seats')}
      click('end');
    }
    assert(text().includes(titles[i][k])&&text().includes('本局目標'+(g===k?'已':'未')+'達成'),'result');
    assert(!ace||text().includes('提示王牌'),'cue');
    assert(root.scrollWidth<=root.clientWidth+3,'width');
    lines.push(['PASS',i,'AB'[o],g,order||'-',k,ace?'ace':'normal',titles[i][k]].join(' '));
  };
  for(const i of (sample?[0,1,2]:[1,2])){
    if(only>0&&only!==i)continue;
    const counts=[0,0,0];
    const orders=sample?[['12','01','02'],['20','01','21'],['12','02','10']][i]:Object.keys(choices[i]);
    for(const order of orders){
      for(const k of (sample?[orders.indexOf(order)]:[legal[i][order],2].filter(Number.isInteger))){
        for(const g of (sample?[Number(k===1)]:[0,1])){
          for(const o of (i?[0,1]:[0])){
            play(i,g,o,order,k);
            counts[k===2?2:Number(k!==g)]++;
          }
          click('home');
        }
      }
    }
    if(!sample)assert(counts.join()===(i===1?'6,6,32':'8,8,40'),'counts');
    lines.push('TOTAL '+i+' '+counts.join('/'));
  }
  return lines;
}
