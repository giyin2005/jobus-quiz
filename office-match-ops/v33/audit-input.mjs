import {existsSync,readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
// Prefer a fresh numerical solve. A compact snapshot lets tests run in a clean checkout.
export function loadAudit(){
  const source=new URL('audit.json',import.meta.url)
  return JSON.parse(existsSync(source)?readFileSync(source):gunzipSync(readFileSync(new URL('evidence/audit.json.gz',import.meta.url))))
}
