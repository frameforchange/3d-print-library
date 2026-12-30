import base64,re,sys
import os;A=os.path.dirname(os.path.abspath(__file__))+'/src/';r=lambda p:open(p).read()
ps=['peg-hook','l-bracket','cable-clip','cold-shoe','mount-plate','rod-clamp','tray','hook'];P=r(A+'parts.js')
nm=dict(re.findall(r"'?([\w-]+)'?: \{name: '([^']+)'",P))
im=lambda n:'data:image/webp;base64,'+base64.b64encode(open(A+f'img/{n}.webp','rb').read()).decode()
nav=''.join(f'<button type="button" data-i="{i}" aria-pressed="false"><img src="{im(i)}" alt="">{nm[i]}</button>' for i in ps)
m=r(A+'manifold/manifold.js').replace('import.meta.url','document.baseURI').replace('export default Module;','')
s=r(A+'page.html')
for k,v in {'/*BASE*/':r(A+'base.css'),'<!--NAV-->':nav,'/*WASM*/':base64.b64encode(open(A+'manifold/manifold.wasm','rb').read()).decode(),'/*MANIFOLD*/':m,'/*PARTS*/':re.sub(r'^export ','',P,flags=re.M),'/*APP*/':r(A+'app.js').replace('/*PLATE*/',r(A+'plate.js')).replace('/*EDIT*/',r(A+'edit.js'))}.items():
    assert s.count(k)==1,k; s=s.replace(k,v)
open(A+'../index.html','w').write(s);print(len(s))
