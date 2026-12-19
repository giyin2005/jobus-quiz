"""Check every live card in deterministic full rounds on the narrowest portrait layout."""
from pathlib import Path
import shutil,sys,os,json
from playwright.sync_api import sync_playwright
url=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:3703/'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM") or shutil.which("chromium"))
    p=b.new_page(viewport={"width":320,"height":568},has_touch=True,is_mobile=True,reduced_motion="reduce")
    p.set_default_timeout(5000)
    p.add_init_script("let seed=113;Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)")
    p.goto(url)
    p.locator('#start').tap()
    p.wait_for_selector('#card .toy')
    r=p.evaluate("""async()=>{
        const all=new Set()
        let rounds=0,total=0,height=1000
        const qs=q=>document.querySelector(q)
        const check=(test,info)=>{if(!test)throw Error(info)}
        const tick=()=>new Promise(resolve=>requestAnimationFrame(resolve))
        while(rounds<75 && all.size<25){
            rounds++
            while(!qs('#play').hidden){
                const name=qs('#card h2').textContent
                const image=qs('#card img')
                await image.decode()
                check(image.naturalWidth===800,name)
                all.add(name)
                const area=qs('#card .photo').getBoundingClientRect()
                height=Math.min(height,area.height)
                check(area.height>=146,name)
                check(qs('#card').getBoundingClientRect().bottom<qs('#controls').getBoundingClientRect().top,name)
                for(const selector of ['.bio','.name','h2','.tag','.number','p']){
                    const item=qs('#card '+selector)
                    check(item.scrollWidth<=item.clientWidth+1,name+selector)
                    check(item.getBoundingClientRect().bottom<qs('#controls').getBoundingClientRect().top,name)
                }
                const n=qs('#card .number b').textContent
                qs('#controls .accept').click()
                while(!qs('#play').hidden && qs('#card .number b').textContent===n)await tick()
                total++
            }
            check(qs('#report').scrollWidth<=qs('#report').clientWidth+1,'report')
            qs('#replay').click();qs('#go').click()
        }
        return {rounds,total,minPhotoHeight:height,seen:Array.from(all)}
    }""")
    assert len(r['seen'])==25,r
    r.update(width=320,height=568,chromium=b.version,physicalDevice=False)
    b.close()
print(r)
(Path(__file__).resolve().parents[1]/'evidence'/'v02'/'small.json').write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
