// Only the current tab can opt in. A mid-round opt-in starts next round.
// No event IDs, persistent queue, per-card history or third-party SDK.
export function createCounts(){
  let consent=false, round=false
  const pending=new Set()
  function send(event){
    if(!consent || !round)return
    const controller=new AbortController()
    pending.add(controller)
    const timer=setTimeout(()=>controller.abort(),4000)
    async function post(){
      try{
        await fetch('/api/office-match',{
          method:'POST',mode:'same-origin',redirect:'error',referrerPolicy:'origin',
          headers:{'Content-Type':'application/json'},body:JSON.stringify({consent:true,event}),
          signal:controller.signal
        })
      }catch{
        // Missing API, network or privacy settings must never block play.
      }finally{
        clearTimeout(timer)
        pending.delete(controller)
      }
    }
    post()
  }
  return {
    enabled:true,
    set(value){
      consent=value===true
      if(!consent){
        round=false
        for(const request of pending)request.abort()
        pending.clear()
      }
    },
    begin(){round=consent;send('start')},
    finish(ending){send('finish.'+ending);round=false}
  }
}
