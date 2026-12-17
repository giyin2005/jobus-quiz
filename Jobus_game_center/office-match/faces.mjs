// The rig uses the same 800 × 680 coordinate system as the transparent toys.
function eye(x,mood){
  const side=Math.sign(x)
  let shape
  if(mood==='accept'){
    shape='<path fill="#ff2859" stroke="#c7204a" stroke-width="3" d="M0 36C-85 -23 -22 -55 0 -24C22 -55 85 -23 0 36"/><ellipse fill="#fff" cx="-17" cy="-19" rx="8" ry="5" transform="rotate(-32 -17 -19)"/>'
  } else if(mood==='defer'){
    shape='<path d="M-28 1Q0 24 28 1M16 7l5 9" class="line"/>'
  } else if(mood==='reject'){
    shape='<path d="M-19 -21 23 -2-19 12" class="line" transform="scale('+(-side)+' 1)"/><path fill="#68d9ff" d="M-3 8Q20 34 14 48C4 70 -35 51 -3 8"/><ellipse fill="white" cx="-7" cy="36" rx="4" ry="7"/>'
  } else if(mood==='stoic'){
    shape='<path d="M-20 1h40" class="line"/>'
  } else {
    shape='<ellipse cy="3" rx="25" ry="32" fill="#a34833" opacity=".28"/><ellipse rx="25" ry="32" fill="url(#eye)"/><circle fill="white" cx="-7" cy="-13" r="9.8"/><circle fill="white" cx="9" cy="9" r="4"/>'
    if(['sly','worried','smug','cat'].includes(mood))
      shape+='<path class="line brow" d="M-14 0 Q-2 -6 14 0" transform="translate(0 -48) rotate('+((mood==='worried'?22:-21)*side)+')"/>'
  }
  return '<g transform="translate('+x+' 0)">'+shape+'</g>'
}
const smiles={
  stoic:'<path class="line" d="M-16 26h32"/>',
  smug:'<path class="line" d="M-21 22q25 23 47 -5"/>',
  baby:'',defer:'<ellipse cy="31" rx="9" ry="12"/>',
  worried:'<path class="line" d="M-18 31Q0 12 18 31"/>',
  reject:'<path class="line" d="M-28 32q12 -22 27 -8Q17 9 28 32"/>',
  cat:'<path class="line" d="M-28 17q14 25 28 2q15 23 28 -2"/>',
  joy:'<path d="M-29 17Q-28 13 -20 15Q0 19 20 15Q30 13 29 19C27 61 -25 61 -29 17Z"/><path fill="#ff8480" d="M-17 37Q0 25 17 37Q0 55 -17 37"/>'
}
smiles.sly=smiles.smug
export function expression(mood){
  return [-109,109].map(x=>'<ellipse cx="'+x+'" cy="34" rx="27" ry="15" fill="#ff6474" opacity=".69"/>').join('')+
    eye(-72,mood)+eye(72,mood)+(smiles[mood]??smiles.joy)
}
export function toy(data,c){
  const [x,y,angle,w]=data.art[c.art].face
  return `<div class="toy" aria-hidden="true">
    <img src="art/${c.art}.webp" draggable="false" alt="">
    <svg viewBox="0 0 800 680"><defs>
      <linearGradient id="eye" x2="0" y2="1"><stop stop-color="#503040"/><stop offset=".65" stop-color="#25172a"/><stop offset="1" stop-color="#5e363c"/></linearGradient>
    </defs><g class="face" fill="#452438" transform="translate(${x} ${y}) rotate(${angle}) scale(${w/140})">${expression(c.mood)}</g></svg>
    <div class="dream">Z<sup>z ᶻ</sup></div>
  </div>`
}
