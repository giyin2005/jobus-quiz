import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import assert from 'node:assert/strict'

test('Game 03 #start button label is 開始下班挑戰',()=>{
  const html=readFileSync(new URL('../../Jobus_game_center/office-match/index.html',import.meta.url),'utf8')
  const start=html.match(/<button\b[^>]*\sid=["']start["'][^>]*>(.*?)<\/button>/s)
  assert.ok(start,'Missing button#start in office-match/index.html')

  // The arrow in the aria-hidden span is decorative.
  const label=start[1].replace(/<span aria-hidden=["']true["']>.*?<\/span>/gs,'')
    .replace(/<[^>]+>/g,'').trim()
  assert.equal(label,'開始下班挑戰')
})
