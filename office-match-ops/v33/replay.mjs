import {loadAudit} from './audit-input.mjs'
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const audit=loadAudit();
const cfg=[[30,0,16],[45,12,16],[45,0,16],[55,20,24],[50,0,32]];
const cases=[[8,-8],[-8,8],[8,16],[16,8],[-8,16],[16,-8]];
const parties=['coffee','cat','calendar','cake','host'];
// L, U, R with time, spirit, goodwill, tomorrow.
const effects={
  report:[[0,1,-26,0],[0,-3,-18,12],[5,-6,15,0]], bill:[[0,-3,-25,0],[0,-2,-18,16],[5,-8,15,0]],
  slide8:[[0,3,-3,0],[0,2,0,6],[6,-5,5,0]], slide9:[[0,3,-3,0],[0,1,0,9],[9,-9,3,0]],
  slide10:[[0,3,-4,0],[0,0,0,4],[4,-4,6,0]], finance:[[0,1,-6,0],[0,0,-4,7],[7,-5,3,0]],
  mail:[[0,0,0,0],[0,0,0,2],[2,0,0,0]],
  meeting:[[0,6,-3,0],[0,0,0,15],[15,-12,6,0]],
  agent:[[0,1,-8,0],[0,0,-5,0],[3,-2,3,0]], practice:[[0,2,0,0],[0,1,0,5],[5,-3,4,0]],
  personalNotes:[[0,1,-4,4],[0,0,0,2],[2,-1,2,0]],
  agentNotes:[[0,1,-4,14],[0,0,0,12],[2,-1,2,10]],
  noNotes:[[0,1,0,0],[0,0,0,0],[0,0,0,0]],
  coffee:[[0,-3,0,0],[0,0,0,5],[1,23,0,2]], cat:[[0,-1,-3,0],[0,1,0,5],[1,15,5,2]],
  calendar:[[0,0,-11,0],[0,4,5,5],[4,-7,0,0]], cake:[[0,2,-8,0],[0,4,4,6],[4,-10,1,0]],
  host:[[0,5,-2,0],[0,0,0,23],[12,-15,7,0]],
};
const clip=n=>Math.max(0,Math.min(100,n));
function replay(d,tool,policy,trace=false){
  const [budget,startingDebt,delivery]=cfg[d.s];
  let time=budget,spirit=80,boss=60,debt=startingDebt,slide=0,own=false,ask=false,quoted=false,reserved=0,used=false;
  const data=['',''], sheet=cases[d.f], t=[];
  const bookedDocs=[false,false]; const count=[0,0,0];
  const run=(card,meta={})=>{
    const dataNow={time,spirit,boss,debt,slide,own,ask,quoted,reserved,bookedDocs:[...bookedDocs],data:[...data],...meta};
    const a=policy(card,dataNow);
    assert([0,1,2].includes(a));
    count[a]++;
    let e;
    if(card==='contract'||card==='original'){
      const i=card==='contract'?0:1;
      const borrowed=(reserved&(1<<i))!==0;
      e=a===0?[0,1,-6,20]:a===1?[0,0,0,Math.abs(sheet[i])]:borrowed?[0,0,3,0]:[delivery,-12,3,0];
      if (borrowed && a===2) bookedDocs[i]=true;
    }else{
      const effectKey=card==='a-zhe'?(ask?'agent':'practice'):card==='notes'?(quoted?(own?'personalNotes':'agentNotes'):'noNotes'):card;
      e=[...effects[effectKey][a]];
    }
    if(card==='finance') {
      const pending=data.filter(x=>x==='pending').length;
      e=e.map(x=>x*pending);
      for(let i=0;i<2;i++)if(data[i]==='pending')data[i]=['missing','later','ok'][a];
    }
    if(card==='report'||card==='bill')data[card==='report'?0:1]=['pending','later','ok'][a];
    if(card.startsWith('slide')&&a===2)slide=Number(card.slice(5));
    if(card==='meeting'){own=a===2;ask=a===0;quoted=own;}
    if(card==='a-zhe'&&a===2&&ask)quoted=true;
    if(meta.slot!==undefined && a===2){
      if(meta.slot===0 && meta.person!==4)e[0]++;
      const road=d.routes[meta.slot];
      const slotCompatible=d.s!==4 || (d.info===0&&ask)||(d.info===1&&own);
      if(!reserved&&road&&slotCompatible){
        if(meta.person===4){
          if(d.s!==4&&sheet.every(x=>x>0))reserved=3;
        }else{
          const dest=road===1?0:1;
          if((meta.person<2||own)&&sheet[dest]>0)reserved=1<<dest;
        }
      }
    }
    if(a===2&&!used){
      if(tool===1&&card==='slide9'){e[0]-=3;used=true;}
      if(tool===2&&e[0]<=5){e[1]+=6;used=true;}
    }
    time-=e[0];spirit=clip(spirit+e[1]);boss=clip(boss+e[2]);debt+=e[3];
    if(trace)t.push({card,action:['←','↑','→'][a],delta:e,time,spirit,boss,debt,slide,quoted,reserved,data:[...data]});
  };
  run('report');run('bill');if(data.includes('pending'))run('finance');
  run('slide8');const show9=slide===8;run('mail');if(show9)run('slide9');
  const show10=slide===9;run('meeting');
  for(let i=0;i<3;i++)run(parties[d.roles[i]],{slot:i,person:d.roles[i]});
  run(d.order===0?'contract':'original',{fileSlot:0});if(show10)run('slide10');run(d.order===0?'original':'contract',{fileSlot:1});
  run('a-zhe');run('notes');
  const win=time>=0&&debt<=22&&quoted&&slide===d.v&&data.every(x=>x==='ok');
  return {win,time,spirit,boss,debt,quoted,slide,data,count,t,used};
}
function directPolicy(p,v){
  return (k,s)=>{
    if(['report','bill','finance','slide8'].includes(k))return 2;
    if(k==='slide9')return v===9?2:0;
    if(k==='slide10')return 0;
    if(k==='mail')return p.mail?2:0;
    if(k==='meeting')return p.meeting?2:0;
    if(k==='a-zhe')return p.meeting?0:2;
    if(k==='notes')return p.note?2:1;
    if(k==='contract')return p.docs&1?2:1;
    if(k==='original')return p.docs&2?2:1;
    return p.mask>>s.slot&1?2:0;
  };
}
function fixedPolicy(p,d){
  const [meeting,note,docs,roles]=p.action;
  const mask=d.roles.reduce((a,r,k)=>a|((roles>>r&1)<<k),0);
  return directPolicy({meeting,note,docs,mask,mail:0},p.v);
}
function maskedPolicy(config,d){
  const [i,after]=config.sub.find(([mode])=>mode===d.info);
  const meeting=config.mail?after.meeting:config.meeting;
  const before=directPolicy({meeting,mail:config.mail,mask:after.mask,docs:0,note:0},d.v);
  let docStart,branch;
  return (k,s)=>{
    if(s.fileSlot===0){docStart=s.time;return after.handle?2:1;}
    if(s.fileSlot===1){
      branch=after.branches.find(([w])=>w===docStart-s.time)[1];docStart=s.time;
      return branch.handle2?2:1;
    }
    if(k==='notes'){
      // Between the two documents there can be V10 (left costs zero).
      // Between the second document and notes, account for A-zhe's own three minutes.
      const cost=docStart-s.time-(meeting?0:3);
      return branch.nb.find(([w])=>w===cost)[1]?2:1;
    }
    return before(k,s);
  };
}
export {audit,replay,directPolicy,fixedPolicy,maskedPolicy}
if(import.meta.main){
const report=[]; const examples={};
for(const item of audit.results){
  const target=item.tool;
  const byMask=new Map(item.routesMasked.map(p=>[p.key,p]));
  const keys=[0,0,0,0,0,0];
  const pairedWeight=[0,0], pairedWin=[0,0], pairedMasked=[0,0];
  let routeCounts={all:0,reject:0,defer:0,accept:0,urgentOnly:0,justPitchAndQuote:0};
  for(const d of audit.decks){
    const wit=item.witnesses[d.id];
    let res=replay(d,target,directPolicy(wit,d.v));
    assert.equal(res.win,true);
    assert.equal(res.time,cfg[d.s][0]-wit.res[0]);assert.equal(res.debt,wit.res[1]);
    const candidates=[item.tables.g2,item.tables.g3[d.s],item.tables.g4[2*d.s+d.v-8]];
    candidates.forEach((p,n)=>{keys[n]+=d.w*Number(replay(d,target,fixedPolicy(p,d)).win);});
    const masked=byMask.get([d.s,d.f,d.v,d.order,...d.roles].join(','));
    const didWinMasked=replay(d,target,maskedPolicy(masked,d)).win;
    keys[3]+=d.w*Number(didWinMasked);
    const guideMeeting=d.s===0||d.s===2?0:d.s===4?d.info:1;
    let booked,route,notes=0;
    const paired=d.s<2&&(d.f===2||d.f===3);
    const bulkRoute=d.f===2?2:1;
    if(paired){
      pairedWeight[d.s]+=d.w;
      if(didWinMasked)pairedMasked[d.s]+=d.w;
      const first=d.routes.findIndex(x=>x!==0);
      const p={meeting:guideMeeting,mail:0,mask:1<<first,note:Number(d.s===1&&d.roles[first]<2),docs:d.routes[first]};
      if(replay(d,target,directPolicy(p,d.v)).win)pairedWin[d.s]+=d.w;
    }
    function firstOffer(k,s){
      if(s.slot===undefined)return null;
      if(d.s===2)return 0;
      if(d.s===3&&s.person!==4)return 0;
      if(booked)return 0;
      const offered=d.routes[s.slot];
      if(!offered||(s.person===2||s.person===3)&&!guideMeeting||paired&&offered!==bulkRoute)return 0;
      booked=true;route=offered;
      if(d.s===1&&s.person<2)notes=1;
      return 2;
    }
    function guide(k,s){
      const decision=firstOffer(k,s);
      if(decision!==null)return decision;
      if(k==='contract'||k==='original'){
        const n=k==='contract'?0:1;
        if(d.s===2)return (cases[d.f][0]===8||cases[d.f][0]===-8)?(n?2:1):(n?1:2);
        return route>>n&1?2:1;
      }
      return directPolicy({mail:d.s===4,meeting:guideMeeting,note:notes,mask:0,docs:0},d.v)(k,s);
    }
    keys[4]+=d.w*Number(replay(d,target,guide).win);
    routeCounts.all++;
    const restricted={
      reject:()=>0, defer:()=>1, accept:()=>2,
      urgentOnly:k=>['report','bill'].includes(k)?2:0,
      justPitchAndQuote:k=>['slide8','meeting'].includes(k)||(k==='slide9'&&d.v===9)?2:0,
    };
    for(const [k,f] of Object.entries(restricted))routeCounts[k]+=Number(replay(d,target,f).win);
  }
  assert.deepEqual(keys.slice(0,3),item.tables.stats);
  assert.deepEqual(keys.slice(3,5),[item.maskedTotal,audit.totalWeight]);
  assert(Object.keys(routeCounts).filter(k=>k!=='all').every(k=>routeCounts[k]===0));
  assert.deepEqual(pairedWeight,pairedWin.map(w=>2*w));
  assert.equal(pairedMasked[0],pairedWin[0]);
  assert.equal(pairedMasked[1],target===1?pairedWin[1]:pairedWeight[1]*4/9);
  report.push({target,keys,routeCounts,pairedWeight,pairedWin,pairedMasked});
}

const find=(s,f,v,roles,routes,info=0)=>audit.decks.find(d=>d.s===s&&d.f===f&&d.v===v&&d.order===0&&d.info===info&&d.roles.join()===roles.join()&&d.routes.join()===routes.join());
function example(key,d,policy,expected,tool=0){
  const rs=replay(d,tool,policy,true);
  assert.deepEqual([rs.win,rs.time,rs.debt],expected);
  examples[key]={d,rs,tool};
}
const normal=find(0,0,9,[0,1,3],[1,0,0]);
example('A_exact',normal,directPolicy({meeting:0,mail:0,mask:1,note:0,docs:1},9),[true,0,22]);
example('A_no_coffee',normal,directPolicy({meeting:0,mail:0,mask:0,note:0,docs:1},9),[false,-14,20]);
const swap1=find(0,2,9,[0,1,2],[1,2,0]);
const swap2=find(0,2,9,[0,1,2],[2,1,0]);
assert(swap1&&swap2&&swap1.w===swap2.w);
for(const tool of [0,1]){
  const savings=tool===1?3:0;
  example('A_wrong_first_t'+tool,swap1,directPolicy({meeting:0,mail:0,mask:1,note:0,docs:1},9),[false,savings,30],tool);
  example('A_skip_first_t'+tool,swap1,directPolicy({meeting:0,mail:0,mask:2,note:0,docs:2},9),[true,1+savings,22],tool);
  example('A_swap_accept_first_t'+tool,swap2,directPolicy({meeting:0,mail:0,mask:1,note:0,docs:2},9),[true,savings,22],tool);
}
const C=find(2,2,9,[0,1,3],[1,0,0]);
example('C_first_but_self_original',C,directPolicy({meeting:0,mail:0,mask:1,note:0,docs:3},9),[false,-1,14]);
example('C_first_but_defer_original',C,directPolicy({meeting:0,mail:0,mask:1,note:0,docs:1},9),[false,15,30]);
example('C_wait_and_deliver_original',C,directPolicy({meeting:0,mail:0,mask:0,note:0,docs:2},9),[true,1,20]);
const D=find(3,2,9,[1,2,4],[1,2,3]);
example('D_first_wrong',D,directPolicy({meeting:1,mail:0,mask:1,note:1,docs:3},9),[false,-13,22]);
example('D_wait_for_host',D,directPolicy({meeting:1,mail:0,mask:4,note:0,docs:3},9),[true,3,22]);
const E0=find(4,4,9,[0,2,1],[2,0,0]);
const E1=find(4,4,9,[0,2,1],[0,2,0],1);
example('E_read_office',E0,directPolicy({meeting:0,mail:1,mask:1,note:0,docs:2},9),[true,18,22]);
example('E_read_meeting',E1,directPolicy({meeting:1,mail:1,mask:2,note:0,docs:2},9),[true,4,10]);
example('E_unread_wrong',E0,directPolicy({meeting:1,mail:0,mask:0,note:0,docs:2},9),[false,-22,10]);
const edge=find(0,0,9,[0,1,3],[0,1,0]);
example('A_24_from_postpone_mail',edge,(k,s)=>k==='mail'?1:directPolicy({meeting:0,mail:0,mask:2,note:0,docs:1},9)(k,s),[false,1,24]);
const C8=find(2,2,8,[0,1,3],[1,0,0]);
example('C_23_from_postpone_cat',C8,(k,s)=>k==='cat'?1:directPolicy({meeting:0,mail:0,mask:0,note:1,docs:2},8)(k,s),[false,8,23]);
const maxLength=replay(normal,0,(k,s)=>['report','bill'].includes(k)?0:directPolicy({meeting:0,mail:0,mask:1,note:0,docs:1},9)(k,s),true);
assert.equal(maxLength.t.length,15);
assert.equal(maxLength.t.filter(t=>t.card==='finance').length,1);
assert.deepEqual(Object.values(examples.A_exact.rs).slice(0,5),[true,0,83,86,22]);
writeFileSync(new URL('./replay.json',import.meta.url),JSON.stringify({report,examples,maxLength},null,2));
console.log(JSON.stringify(report));
}
