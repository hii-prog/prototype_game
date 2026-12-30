"""Build a standalone HTML copy without changing the hosted or original files."""
from pathlib import Path
import base64
import json
import sys

root = Path(__file__).resolve().parents[1]
def read(f):
    return (root/f).read_text(encoding="utf8")

def pack(output):
    html=read('index.html')
    css=read('style.css')
    for p in (root/'assets').iterdir():
        if p.suffix not in ['.webp','.ttf']:
            continue
        mime='image/webp' if p.suffix=='.webp' else 'font/ttf'
        url='data:'+mime+';base64,'+base64.b64encode(p.read_bytes()).decode()
        css=css.replace('assets/'+p.name,url)
    html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
    lib=read('assets/three.module.min.js')
    modules={'../assets/three.module.min.js':lib}
    for name in ['menu','rules','audio','jelly','town','game']:
        modules['./'+name+'.js']=read('scripts/'+name+'.js')
    # The original file in the repository stays byte-identical. Only the embedded
    # copy uses the packaged dependency in place of the CDN.
    classic=read('classic.html').replace('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js','THREE_OFFLINE')
    sources=json.dumps([modules,classic],ensure_ascii=False).replace('</','<\\/')
    boot="""
const [sources,classicHTML]=SOURCES;
const urls={};
for(const [key,source] of Object.entries(sources)){
  const code=source.replace(/from '(.*?)'/g,(match,name)=>urls[name] ? "from '"+urls[name]+"'" : match);
  urls[key]=URL.createObjectURL(new Blob([code],{type:"text/javascript"}));
}
function openClassic(event){
  event.preventDefault();
  const frame=document.createElement('iframe');
  frame.style="position:fixed;inset:0;width:100%;height:100%;border:0;z-index:100";
  frame.srcdoc=classicHTML.replace('THREE_OFFLINE',urls['../assets/three.module.min.js']);
  const back=document.createElement('button');
  back.style="position:fixed;bottom:15px;right:16px;padding:8px;z-index:101";
  back.textContent='Slime Battle に戻る';
  back.onclick=()=>{frame.remove();back.remove()};
  document.querySelector('dialog').close();
  document.body.append(frame,back);
  frame.focus();
}
document.addEventListener('click',e=>{
  if(e.target.closest('a[href="classic.html"]'))openClassic(e);
  if(e.target.closest('a[href="./"]')){e.preventDefault();location.reload()}
});
import(urls['./game.js'])""".replace('SOURCES',sources)
    html=html.replace("import('./scripts/game.js')",boot)
    for path in ('assets/three-LICENSE.txt','assets/Fredoka-OFL.txt'):
        html+='\n<!--\n'+read(path)+'\n-->'
    Path(output).write_text(html,encoding='utf8')

if __name__=='__main__':
    pack(sys.argv[1])
