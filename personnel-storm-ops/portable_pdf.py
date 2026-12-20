"""Build a phone-sized link-only PDF with visible destination numbers."""
import fitz, json, subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from fontTools.ttLib import TTFont
from fontTools.subset import Subsetter
from sys import argv

base=Path(__file__).resolve().parent
scenes=json.loads(subprocess.check_output(['node',str(base/'portable.cjs'),'--json']))
# Collapse duplicate leaves and equivalent choices, retaining distinct evidence and goals.
aliases={s['key']:s['key'] for s in scenes}
while True:
    groups={}
    for s in scenes:
        k=(s['role'],s['label'],s['title'],tuple(s['paragraphs']),tuple((aliases[dest],*rest) for dest,*rest in s['links']))
        aliases[s['key']]=groups.setdefault(k,s['key'])
    if len(groups)==len(scenes):break
    scenes=[s for s in scenes if aliases[s['key']]==s['key']]
    aliases={k:aliases[v] for k,v in aliases.items()}
pos={s['key']:n for n,s in enumerate(scenes)}
target={k:pos[v] for k,v in aliases.items()}
book=fitz.open()
for s in scenes:book.new_page(width=390,height=790)
teal=(0.04,.28,.27)
tan=(.98,.94,.84)
gold=(.94,.74,.43)
red=(.56,.18,.09)
ink=(.19,.13,.10)
white=(1,.98,.92)
tmp=TemporaryDirectory()
fonts={}
for weight in ['Bold','Regular']:
    font=TTFont('/usr/share/fonts/opentype/noto/NotoSansCJK-'+weight+'.ttc',fontNumber=3)
    subset=Subsetter()
    subset.populate(text=Path(__file__).read_text()+json.dumps(scenes,ensure_ascii=False)+''.join(chr(i) for i in range(32,127)))
    subset.subset(font)
    path=str(Path(tmp.name)/(weight+'.otf'))
    font.save(path)
    fonts[weight]=(fitz.Font(fontfile=path),path)
# Use the same sprite as the HTML and clip each frame in the document.
sprite=fitz.open()
p=sprite.new_page(width=1536,height=1024)
jpeg=subprocess.check_output(['convert',str(base.parent/'personnel-storm/art/cast.webp'),'-quality','89','jpeg:-'])
p.insert_image(p.rect,stream=jpeg)
def portrait(rect,role):
    mid=[252,766,1282][role]
    half=236
    dy=half*rect.height/rect.width
    page.show_pdf_page(rect,sprite,0,clip=fitz.Rect(mid-half,484-dy,mid+half,484+dy))

def box(x,y,w,h,color,edge=None):
    page.draw_rect((x,y,x+w,y+h),color=edge,fill=color,width=1 if edge else 0)

def line(x,y,text,size,color=ink,bold=False,maxw=338):
    name='Bold' if bold else 'Regular'
    font,path=fonts[name]
    size=min(size,maxw/font.text_length(text,fontsize=1))
    assert size>=10,(text,size)
    page.insert_text((x,y),text,fontsize=size,fontname=name,fontfile=path,color=color)

def para(y,text,size,width=335):
    row=''
    for char in text:
        if fonts['Regular'][0].text_length(row+char,fontsize=size)>width and char not in '、。，！？）」':
            line(26,y,row,size)
            row=''
            y+=size*1.5
        row+=char
    line(26,y,row,size)
    return y+size*1.5+9

def link(rect,key):
    page.insert_link({'kind':fitz.LINK_GOTO,'page':target[key],'to':fitz.Point(0,0),'from':rect})
for i,s in enumerate(scenes):
    page=book[i]
    box(0,0,390,790,tan)
    box(0,0,390,114,teal)
    box(0,111,390,3,gold)
    if i==0:
        line(24,36,'JobUs  /  職客卡牌      ·      職場狼人殺',15,gold,True)
        line(22,89,'人事風暴',39,white,True)
        line(24,154,s['paragraphs'][0],17,ink,True)
        for n,(dest,name,hint) in enumerate(s['links']):
            y=180+n*152
            box(22,y,346,136,white,(.76,.56,.31))
            portrait(fitz.Rect(23,y+1,144,y+135),n)
            line(158,y+30,['人資專員','業務助理','新進工程師'][n],14,red,True)
            line(158,y+63,name,21,ink,True,196)
            line(158,y+91,hint,15,ink,False,197)
            line(158,y+119,'查看訊息   /   第 '+str(target[dest]+1)+' 頁',14,teal,True)
            link(fitz.Rect(22,y,368,y+136),dest)
        box(22,656,346,94,teal)
        line(36,686,'點卡片和選項即可前往下一步。',16,white,True)
        line(36,713,'如果閱讀器不能點選，請依選項標示',15,white)
        line(36,736,'跳到對應頁碼。每局最多查證兩次。',15,white)
    else:
        portrait(fitz.Rect(18,15,101,98),s['role'])
        line(116,43,s['label'],14,gold,True,254)
        line(116,80,s['title'],23,white,True,254)
        y=154
        for paragraph in s['paragraphs']:
            y=para(y,paragraph,17)
        y+=7
        for key,title,*hint in s['links']:
            if key=='home':continue
            h=80 if hint else 57
            box(23,y,344,h,teal)
            line(36,y+34 if not hint else y+30,title,17,white,True,236)
            if hint:line(36,y+60,hint[0],15,white,False,317)
            line(284,y+33,'第 '+str(target[key]+1)+' 頁',13,gold,True,76)
            link(fitz.Rect(23,y,367,y+h),key)
            y+=h+10
        assert y<730,(s['key'],y)
        box(23,729,147,44,white,(.72,.55,.34))
        line(34,757,'重新選案  /  第 1 頁',14,red,True)
        link(fitz.Rect(23,729,170,773),'home')
    line(218,757 if i else 776,'人事風暴   /   '+str(i+1)+' 頁',13,teal,True)
book.set_metadata({'title':'人事風暴｜三案翻頁試玩','author':'JobUs'})
book.save(argv[1],garbage=4,deflate=True)
with fitz.open(argv[1]) as saved:
    for i,s in enumerate(scenes):
        observed=[a['page'] for a in saved[i].get_links()]
        expected=[target[a[0]] for a in s['links']]
        assert sorted(observed)==sorted(expected),(i,observed,expected)
    print('PDF',len(saved),'pages',sum(len(s['links']) for s in scenes),'links read back successfully')
