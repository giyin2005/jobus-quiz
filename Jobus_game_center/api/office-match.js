// Game 03 previews only. No persistent store. Only count allowlisted categories.
const allowed = new Set(['start','finish.angel','finish.ufo','finish.debt',
  'finish.cold','finish.love','finish.burnout','finish.keeper','finish.awkward','finish.escape'])

module.exports = function officeMatch(req,res) {
  res.setHeader('Cache-Control','no-store')
  const end=code=>{res.statusCode=code;res.end()}
  if(process.env.VERCEL_ENV!=='preview' ||
     !['dev/game03-office-match-v02-preview','dev/game03-office-match-v33-preview'].includes(process.env.VERCEL_GIT_COMMIT_REF))return end(404)
  if(req.method!=='POST'){
    res.setHeader('Allow','POST')
    return end(405)
  }
  const origin=req.headers.origin
  if(!origin || origin!=='https://'+req.headers.host)return end(403)
  if(req.headers['content-type']?.split(';')[0]!=='application/json')return end(415)
  if(Number(req.headers['content-length'])>128)return end(413)
  const body=req.body
  if(!body || body.consent!==true || Object.keys(body).length!==2 ||
     !allowed.has(body.event))return end(400)
  console.info(process.env.VERCEL_GIT_COMMIT_REF.endsWith('v33-preview')?'office-match-v3.3':'office-match-v0.2.0',body.event)
  return end(204)
}
