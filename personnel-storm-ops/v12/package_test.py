"""Play from the delivered HTML and its embedded counterpart, offline, using visible buttons."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys, hashlib
here=Path(__file__).resolve().parent
embed='preview' in sys.argv
path=Path('/workspace/scratch/storm-v12/preview.html') if embed else here.parents[1]/'personnel-storm/index.html'
data=path.read_bytes()
print('Preview' if embed else 'Standalone',len(data),hashlib.sha256(data).hexdigest())
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium')
    p=browser.new_page(viewport=dict(width=360,height=780),has_touch=True,is_mobile=True,reduced_motion='reduce')
    p.context.set_offline(True)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.set_content(data.decode())
    root=(p.frame_locator('iframe') if embed else p).locator('#storm-r1')
    root.locator('.deck').wait_for()
    steps=root.evaluate("""async root=>{
      const scenes=[],log=[];
      const button=k=>Array.from(root.querySelectorAll('[data-act="'+k+'"]')).filter(x=>x.getClientRects().length).at(-1);
      function go(keys){
        for(const k of keys.split(' ')){
          const b=button(k);
          if(!b&&['skip','arrive'].includes(k))continue;
          if(!b||b.disabled)throw Error(k+' '+root.innerText.slice(-200));
          b.click();
        }
      }
      const titles=[['三個人的明天','守口如瓶','還沒蓋下的章'],['業績悄悄改回','更正寫進紀錄','一筆業績待確認'],['紀錄補上 70 分鐘','前輩出面說明','書面說明已收件']];
      for(let i=0;i<3;i++){
        for(let k=0;k<3;k++){
          for(let o=0;o<=(i?1:0);o++){
            go(o?'swap':'open:'+i);
            if(i&&!root.innerText.includes('開場 '+'AB'[o]))throw Error('opening');
            go('skip thought skip goals goal:'+Number(k===1)+' enter arrive skip desk');
            const hand=[['12','01','02'],['20','01','21'],['12','02','10']][i][k];
            for(const n of hand){
              if(!button('source:'+n))go('fold');
              go('source:'+n+' take:'+n+' desk');
            }
            go('preview meeting claim:'+k);
            if(k!==2){
              for(const n of hand)go('pick:'+n);
              if(i===2&&k===1)go('private:0');
              go('submit answer:'+[[1,0],[0,1],[1,0]][i][k]);
            }
            go('resolve skip');
            if(!i)go('epilogue skip');
            go('return skip send skip');
            if(!i&&!k)go('morning skip');
            go('end');
            if(root.dataset.view!=='end'||!root.innerText.includes(titles[i][k]))throw Error('missing result');
            if(root.scrollWidth>root.clientWidth+3)throw Error('overflow');
            log.push('PASS '+'AB'[o]+' '+titles[i][k]);
            await new Promise(resolve=>setTimeout(resolve,10));
          }
          go('home');
        }
      }
      return log;
    }""")
    print('\n'.join(steps))
    assert len(steps)==15 and not errors,errors
    print('PASS offline 15/15 browser paths and return to case selection')
    browser.close()
