import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';

const scenes = ['A','B','C','D','E'];
const names = ['coffee','cat','calendar','cake','host'];
const limits = [[30,0,16],[45,12,16],[45,0,16],[55,20,24],[50,0,32]];
// [contract, original]; 0 ordinary, 1 stamp required, 2 batch
const files = [[0,1],[1,0],[0,2],[2,0],[1,2],[2,1]];
const targets = [0,1,1,0,1,0];
const gcd = (a,b) => b ? gcd(b,a%b) : a;
const lcm = (a,b) => a/gcd(a,b)*b;
const totalWeight = [240*96,240*72,240*192,240*432,60*36,60*216,120*1620,40*324,80*96,80*72].reduce(lcm,1);
const combinations = (list,k) => k === 0 ? [[]] : list.flatMap((x,i) =>
  combinations(list.slice(i+1),k-1).map(t => [x,...t]));
const orders = v => v.length === 0 ? [[]] : v.flatMap((x,i) =>
  orders(v.filter((_,j)=>j!==i)).map(t=>[x,...t]));
const ids = [0,1,2,3,4];
// A route is none (0), contract (1), original (2), or both (3).
const decks=[];
for(let s=0;s<5;s++) {
  const available = s===3?[2,3]:s===4?[4,5]:[0,1,2,3,4,5];
  for(const f of available) for(const v of [8,9]) for(const order of [0,1])
    for(const info of s===4?[0,1]:[0]) {
      const paired=s<2&&(f===2||f===3);
      const fileDen=s<2?(paired?3:12):available.length;
      const baseDen=5*fileDen*2*2*(s===4?2:1);
      const add=(roles,routes,w,k) => {
        assert(Number.isSafeInteger(w));
        decks.push({id:decks.length,s,f,v,order,info,roles,routes,w,k});
      };
      if(paired){
        const pool=s===0?[0,1]:[0,1,2,3];
        const pairs=combinations(pool,2);
        for(const pair of pairs)for(const other of ids.filter(x=>!pair.includes(x)))
          for(const swap of [0,1])for(const roles of orders([...pair,other]))
            add(roles,roles.map(r=>r===pair[swap]?1:r===pair[swap^1]?2:0),
              totalWeight/(baseDen*pairs.length*3*2*6),2);
      }else if(s===0||s===1||s===4){
        const pool=s===1?[0,1,2,3]:s===4&&info===1?[2,3]:[0,1];
        for(const k of [1,2]){
          const chosen=combinations(pool,k);
          for(const valid of chosen){
            const fillers=combinations(ids.filter(a=>!valid.includes(a)),3-k);
            for(const fill of fillers) for(const roles of orders([...valid,...fill]))
              add(roles,roles.map(r=>valid.includes(r)?1<<targets[f]:0),
                totalWeight/(4*baseDen*chosen.length*fillers.length*6)*(k===1?3:1),k);
          }
        }
      }else {
        const sets=s===2?combinations(ids,3):combinations(ids.slice(0,4),2).map(t=>[...t,4]);
        for(const people of sets)for(const roles of orders(people)){
          const visit=(routes,mul)=>{
            if(routes.length===3){
              add(roles,routes,totalWeight/(baseDen*sets.length*6)*mul,routes.filter(Boolean).length);
              return;
            }
            if(roles[routes.length]!==4) for(const r of [0,1,2]) visit([...routes,r],mul/3);
            else if(s===3) visit([...routes,3],mul);
            else for(const r of [0,3]) visit([...routes,r],mul*(r?1:2)/3);
          };
          visit([],1);
        }
      }
    }
}
assert.equal(decks.length,42624);
assert.equal(new Set(decks.map(d=>JSON.stringify([d.s,d.f,d.v,d.order,d.info,d.roles,d.routes]))).size,decks.length);
assert.equal(decks.reduce((n,d)=>n+d.w,0),totalWeight);
for(let s=0;s<5;s++)assert.equal(decks.filter(d=>d.s===s).reduce((n,d)=>n+d.w,0),totalWeight/5);
const minOrder = (r,i)=> r<2?(i===0?2:1):r<4?(i===0?5:4):12;
const validRoute = (d,i,meeting)=>{
  const r=d.roles[i], route=d.routes[i];
  if(!route || (d.s===4&&d.info!==meeting) || (r===2||r===3)&&!meeting) return 0;
  if(r===4) return d.s!==4 && !files[d.f].includes(1) ? 3 : 0;
  return files[d.f][route===1?0:1]===1?0:route;
};
const coreTime=(d,tool)=>d.v===8?16:tool===1?22:25;
const tomorrow = (f,i)=>files[f][i]===2?16:8;
const meetingTime=[3,15];
const noteTomorrow=[[12,10],[2,0]];
const pct = (w,t=totalWeight) => 100*w/t;
const readTime=(d,m)=>m?2:0;
const helpers=(d,meeting,mask)=>{
  let booked=0, t=0, b=0;
  for(let i=0;i<3;i++)if(mask>>i&1){
    const r=d.roles[i];
    t+=minOrder(r,i); b+=r<2?2:0;
    if(!booked) booked=validRoute(d,i,meeting);
  }
  return [t,b,booked];
};
const preDocs=(d,tool,mail,meeting,mask)=>{
  const [t,b,booked]=helpers(d,meeting,mask);
  return [coreTime(d,tool)+meetingTime[meeting]+readTime(d,mail)+t, limits[d.s][1]+b, booked];
};
const postDocs=(d,state,docs)=>{
  let [t,b,booked]=state;
  for(let i=0;i<2;i++) if(docs>>i&1) t+= booked>>i&1?0:limits[d.s][2];
  else b+=tomorrow(d.f,i);
  return [t,b];
};
const endings=(d,state,meeting,docs,note)=>{
  const [t,b]=postDocs(d,state,docs);
  return [t+note*2,b+noteTomorrow[meeting][note]];
};
const win = (d,result) => result[0]<=limits[d.s][0] && result[1]<=22;
const outcome = (d,tool,mail,meeting,mask,docs,note)=>endings(d,preDocs(d,tool,mail,meeting,mask),meeting,docs,note);
const chooseDocAndNote=(d,tool,mail,meeting,mask)=>{
  const pre=preDocs(d,tool,mail,meeting,mask);
  let best=null;
  for(let docs=0;docs<4;docs++)for(const note of [0,1]){
    const res=endings(d,pre,meeting,docs,note);
    if(win(d,res) && (!best||res[0]<best.res[0]||res[0]===best.res[0]&&res[1]<best.res[1])) best={mail,meeting,mask,docs,note,res};
  }
  return best;
};
const full=(d,tool,restr='any',role=-1)=>{
  // Reading changes no feasibility with full information, so ignore its cost.
  for(const meeting of [0,1]) for(let mask=0;mask<8;mask++){
    if(restr==='none'&&mask)continue;
    if(restr==='forbid'&&mask>>d.roles.indexOf(role)&1)continue;
    if(restr==='force'&&!(mask>>d.roles.indexOf(role)&1))continue;
    const out=chooseDocAndNote(d,tool,0,meeting,mask);
    if(out)return out;
  }
  return null;
};
const first=(d,m,elig=(d,i,m)=>validRoute(d,i,m))=>{
  for(let i=0;i<3;i++) if(elig(d,i,m)) return 1<<i;
  return 0;
};
const baseMeeting=d=>d.s===0||d.s===2?0:d.s===4?d.info:1;
const greedy=(d,tool,kind,match=0)=>{
  const meeting=d.s===4&&kind==='unread'?match:baseMeeting(d);
  const mail=Number(d.s===4&&kind!=='unread');
  const paired=d.s<2&&(d.f===2||d.f===3);
  const mask = d.s===2&&kind!=='literal'?0 : d.s===3&&kind!=='literal'?1<<d.roles.indexOf(4):first(d,meeting,
    paired&&kind!=='literal'?(d,i,m)=>validRoute(d,i,m)&(1<<targets[d.f]):undefined);
  // Follow section 7's actual walk, or allow remaining document and note choices
  // after a literal "first physical offer" using only visible booked route.
  if(kind==='literal')return chooseDocAndNote(d,tool,mail,meeting,mask);
  const docs = d.s===2?1<<(tomorrow(d.f,0)===8?1:0):d.s===3?3:1<<targets[d.f];
  const note = Number(d.s===1&&Boolean(mask)&&d.roles[Math.log2(mask)]<2);
  const res=outcome(d,tool,mail,meeting,mask,docs,note);
  return win(d,res)?{mail,meeting,mask,docs,note,res}:null;
};

const OBS=(d,m)=>[d.s,d.f,d.v,d.order,...d.roles,...(m?[d.info]:[])].join(',');
const buckets=(items,key)=>{
  const b=new Map();
  for(const d of items){const k=key(d); if(!b.has(k))b.set(k,[]);b.get(k).push(d);}
  return b;
};
const weighted = items=>items.reduce((n,d)=>n+d.w,0);
function blind(items,tool){
  // The hidden meeting message is public only after choosing the meeting,
  // unless read. Coworker charges reveal no route before reaching documents.
  function afterMeeting(ds,m,mail){
    let best={w:-1};
    for(let mask=0;mask<8;mask++){
      const prepared=ds.map(d=>({d,state:preDocs(d,tool,mail,m,mask)}));
      const first=ds[0].order, second=first^1;
      for(const handle of [0,1]){
        const byReceipt=new Map();
        for(const {d,state} of prepared){
          const cost=handle&&!(state[2]>>first&1)?limits[d.s][2]:0;
          if(!byReceipt.has(cost))byReceipt.set(cost,[]);
          byReceipt.get(cost).push({d,state});
        }
        let w=0;
        const branches=[];
        for(const [cost,rows] of byReceipt){
          let secondBest={w:-1};
          for(const handle2 of [0,1]){
            const docs=handle<<first|handle2<<second;
            const receipts=new Map();
            for(const {d,state} of rows){
              const cost2=handle2&&!(state[2]>>second&1)?limits[d.s][2]:0;
              if(!receipts.has(cost2))receipts.set(cost2,[]);
              receipts.get(cost2).push({d,state});
            }
            let sub=0;const nb=[];
            for(const [cost2,same] of receipts){
              const ww=[0,1].map(n=>same.reduce((sum,{d,state})=>sum+(win(d,endings(d,state,m,docs,n))?d.w:0),0));
              const note=Number(ww[1]>ww[0]);sub+=ww[note];nb.push([cost2,note]);
            }
            if(sub>secondBest.w)secondBest={w:sub,handle2,nb};
          }
          w+=secondBest.w;branches.push([cost,secondBest]);
        }
        if(w>best.w)best={w,mask,handle,branches};
      }
    }
    return best;
  }
  const rs=[];
  for(const [key,ds] of buckets(items,d=>OBS(d,0))){
    const E=ds[0].s===4;const modes=[...buckets(ds,d=>d.info)];
    let top={w:-1};
    for(const meeting of [0,1]){
      const sub=modes.map(([i,ms])=>[i,afterMeeting(ms,meeting,0)]);
      const score=sub.reduce((n,[,p])=>n+p.w,0);
      if(score>top.w)top={w:score,mail:0,meeting,sub};
    }
    if(E){
      const sub=modes.map(([i,ms])=>{
        const m=[0,1].map(a=>afterMeeting(ms,a,1));
        const meeting=Number(m[1].w>m[0].w);
        return [i,{meeting,...m[meeting]}];
      });
      const score=sub.reduce((n,[,p])=>n+p.w,0);
      if(score>top.w)top={w:score,mail:1,sub};
    }
    rs.push({key,s:ds[0].s,...top,den:weighted(ds)});
  }
  return rs;
}

function fixed(items,tool){
  const groups=[...buckets(items,d=>[d.s,d.v].join(',')).values()];
  const fits=groups.map(g=>new Float64Array(512));
  for(let meeting=0;meeting<2;meeting++) for(let note=0;note<2;note++)
    for(let docs=0;docs<4;docs++) for(let roles=0;roles<32;roles++){
      const index=((meeting*2+note)*4+docs)*32+roles;
      for(let j=0;j<groups.length;j++){
        let score=0;
        for(const d of groups[j]){
          const mask=(roles>>d.roles[0]&1)|((roles>>d.roles[1]&1)<<1)|((roles>>d.roles[2]&1)<<2);
          if(win(d,outcome(d,tool,0,meeting,mask,docs,note)))score+=d.w;
        }
        fits[j][index]=score;
      }
    }
  const best=(idxs)=>{
    let w=-1,action=[];
    for(let i=0;i<512;i++) {
      const ww=idxs.reduce((n,j)=>n+fits[j][i],0);
      if(ww>w){
        w=ww;
        action=[i>>8,i>>7&1,i>>5&3,i&31];
      }
    }
    return {w,action};
  };
  const pattern=(test)=>groups.flatMap((g,i)=>test(g[0])?[i]:[]);
  const g2=[8,9].map(v=>({v,...best(pattern(d=>d.v===v))})).sort((a,b)=>b.w-a.w)[0];
  const g3=scenes.map((_,s)=>({s,...[8,9].map(v=>({v,...best(pattern(d=>d.s===s&&d.v===v))})).sort((a,b)=>b.w-a.w)[0]}));
  const g4=scenes.flatMap((_,s)=>[8,9].map(v=>({s,v,...best(pattern(d=>d.s===s&&d.v===v))})));
  const stats=[g2.w,g3.reduce((n,p)=>n+p.w,0),g4.reduce((n,p)=>n+p.w,0)];
  return {stats,g2,g3,g4};
}

const results=[];
for(const tool of [0,1,2]){
  const stats={full:0,none:0,greedy:0,literal:0,unread0:0,unread1:0};
  const each=scenes.map(()=>({...Object.fromEntries(Object.keys(stats).map(k=>[k,0])),den:0,count:0}));
  const influence=names.map(()=>({necessary:0,harmful:0,seen:0,necessaryExample:null,harmfulExample:null}));
  const wait=scenes.map(()=>({w:0,faster:0,same:0,slower:0,timeDelta:{},debtDelta:{}}));
  const misses=[];
  const witnesses=[];
  const pairedStats=[0,1].map(()=>({den:0,literal:0,firstIsBatch:0,rejectFirstCostsWin:0}));
  for(const d of decks) {
    each[d.s].den+=d.w;each[d.s].count++;
    const options={full:full(d,tool),none:full(d,tool,'none'),greedy:greedy(d,tool,'guide'),literal:greedy(d,tool,'literal'),
      unread0:greedy(d,tool,'unread',0),unread1:greedy(d,tool,'unread',1)};
    const paired=d.s<2&&(d.f===2||d.f===3);
    if(paired){
      const row=pairedStats[d.s];
      row.den+=d.w;
      const firstMask=first(d,baseMeeting(d));
      const i=Math.log2(firstMask);
      const match=Boolean(validRoute(d,i,baseMeeting(d))&(1<<targets[d.f]));
      if(match)row.firstIsBatch+=d.w;
      if(options.literal)row.literal+=d.w;
      if(!full(d,tool,'force',d.roles[i]))row.rejectFirstCostsWin+=d.w;
    }
    for(const [k,out] of Object.entries(options)) if(out){stats[k]+=d.w;each[d.s][k]+=d.w;}
    if(!options.full||!options.greedy) misses.push(d.id);
    witnesses.push(options.full);
    for(const r of d.roles){
      const m=influence[r];m.seen+=d.w;
      if(options.full&&!full(d,tool,'forbid',r)){
        m.necessary+=d.w;if(m.necessaryExample===null)m.necessaryExample=d.id;
      }
      if(options.full&&!full(d,tool,'force',r)){
        m.harmful+=d.w;if(m.harmfulExample===null)m.harmfulExample=d.id;
      }
    }
    if(!paired&&[0,1,4].includes(d.s)){
      const m=baseMeeting(d);
      const possible=[0,1,2].filter(i=>validRoute(d,i,m));
      assert(possible.length===1||possible.length===2);
      if(possible.length===2){
        const [a,b]=possible.map(i=>{
          const note=Number(d.s===1&&d.roles[i]<2);
          return outcome(d,tool,Number(d.s===4),m,1<<i,1<<targets[d.f],note);
        });
        const stat=wait[d.s];
        stat.w+=d.w;
        const diff=b.map((x,i)=>x-a[i]);
        stat.timeDelta[diff[0]]=(stat.timeDelta[diff[0]]||0)+d.w;
        stat.debtDelta[diff[1]]=(stat.debtDelta[diff[1]]||0)+d.w;
        stat[diff[0]<0?'faster':diff[0]>0?'slower':'same']+=d.w;
      }
    }
  }
  const tables=fixed(decks,tool);
  const routesMasked=blind(decks,tool);
  const masked=scenes.map((_,s)=>routesMasked.filter(g=>g.s===s).reduce((n,g)=>n+g.w,0));
  const maskedTotal=masked.reduce((a,b)=>a+b,0);
  assert(tables.stats[0]<=tables.stats[1]&&tables.stats[1]<=tables.stats[2]&&tables.stats[2]<=maskedTotal);
  const maskedPairs=scenes.slice(0,2).map((_,s)=>routesMasked.filter(g=>g.s===s&&['2','3'].includes(g.key.split(',')[1])).reduce((n,g)=>n+g.w,0));
  results.push({tool,stats,each,influence,wait,misses,tables,masked,maskedTotal,routesMasked,witnesses,pairedStats,maskedPairs});
  console.log(JSON.stringify({tool,totalWeight, stats:Object.fromEntries(Object.entries(stats).map(([k,w])=>[k,pct(w)])),
    each:each.map(s=>Object.fromEntries(Object.entries(s).map(([k,w])=>[k,['count','den'].includes(k)?w:pct(w,s.den)]))),
    fixed:tables.stats.map(w=>pct(w)),masked:masked.map(w=>pct(w,totalWeight/5)),maskedTotal:pct(maskedTotal),pairedStats,maskedPairs,
    influence:influence.map(f=>({...f,necessary:pct(f.necessary),harmful:pct(f.harmful)})),
    wait:wait.map(f=>({...f,timeDelta:Object.fromEntries(Object.entries(f.timeDelta).map(([k,w])=>[k,pct(w,f.w)]))})),misses}));
}
writeFileSync(new URL('./audit.json',import.meta.url),JSON.stringify({totalWeight,decks,results}));
