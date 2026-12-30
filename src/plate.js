// the plate: 256 mm square, x from the left, y from the front. Each copy keeps its own place in i.at
const BED=256,GAP=5,CORNER=[226,224],bed=$('#bed'),mat=i=>PARTS[i.p].material;
let plate=0,pick=null;
const all1=()=>list.flatMap((i,k)=>i.at.map((a,c)=>({i,a,k,c,w:a.t?i.b[1]:i.b[0],d:a.t?i.b[0]:i.b[1],l:(k+1)+(i.q>1?String.fromCharCode(97+c%26):'')})));
const gapOf=(m,o)=>Math.max(o.a.x-m.a.x-m.w,m.a.x-o.a.x-o.w,o.a.y-m.a.y-m.d,m.a.y-o.a.y-o.d);
const inCorner=m=>m.a.x+m.w>CORNER[0]&&m.a.y+m.d>CORNER[1];
function faults(m,ps){
  const e=[];if(m.i.b[2]>BED)e.push([2,'is too tall to print']);
  if(m.a.x<0||m.a.y<0||m.a.x+m.w>BED||m.a.y+m.d>BED)e.push([2,'is off the plate']);
  else if(Math.min(m.a.x,m.a.y,BED-m.a.x-m.w,BED-m.a.y-m.d)<GAP)e.push([1,'is less than '+GAP+' mm from the edge']);
  if(inCorner(m))e.push([2,'is in the corner to keep clear']);
  for(const o of ps)if(o.a!==m.a&&o.a.p===m.a.p){
    if(mat(o.i)!==mat(m.i))e.push([2,'needs its own plate, because '+o.l+' is a different material']);
    const g=gapOf(m,o);if(g<0)e.push([2,'overlaps '+o.l,o]);else if(g<GAP)e.push([1,'is only '+Math.floor(g)+' mm from '+o.l+', leave '+GAP+' mm',o]);
  }
  return e;
}
function place(m,ps){ // first free spot from the front left, on the first plate that has one
  for(let p=0;p<40;p++){
    if(ps.some(o=>o.a.p===p&&mat(o.i)!==mat(m.i)))continue;
    for(let y=6;y<BED;y+=3)for(let x=6;x<BED;x+=3)for(const t of[0,1]){
      const w=t?m.i.b[1]:m.i.b[0],d=t?m.i.b[0]:m.i.b[1];if(x+w>BED-5||y+d>BED-5)continue;
      const n={...m,w,d,a:{p,x,y,t}};if(!inCorner(n)&&ps.every(o=>o.a.p!==p||gapOf(n,o)>=GAP+1))return Object.assign(m.a,n.a);
    }
    if(!ps.some(o=>o.a.p===p))return Object.assign(m.a,{p,x:Math.max(0,(BED-m.i.b[0])/2),y:Math.max(0,(BED-m.i.b[1])/2),t:0});
  }
}
function layout(add){
  let last;for(const i of list){i.at=(i.at||[]).slice(0,i.q);while(i.at.length<i.q){const a={p:-1,x:0,y:0,t:0};i.at.push(a);const ps=all1();place(ps.find(o=>o.a===a),ps.filter(o=>o.a.p>=0));last=a}}
  const used=[...new Set(all1().map(o=>o.a.p))].sort((a,b)=>a-b);for(const o of all1())o.a.p=used.indexOf(o.a.p); // no empty plates
  if(add&&last){plate=last.p;pick=null}plate=Math.min(plate,Math.max(0,used.length-1));
  if(!all1().some(o=>o.a===pick))pick=null;
}
const el=(n,a,p,t)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',n);for(const k in a)e.setAttribute(k,a[k]);if(t)e.textContent=t;p.append(e);return e};
const btn=(t,g,p)=>{const e=document.createElement('button');e.type='button';e.className='q';e.textContent=t;e.onclick=g;p.append(e);return e};
const keep=()=>{say('#pout','');store.set('batch',list);drawBed()};
function drawBed(){
  const ps=all1(),here=ps.filter(o=>o.a.p===plate),n=Math.max(0,...ps.map(o=>o.a.p+1)),tabs=box.querySelector('.tabs'),sel=box.querySelector('.sel'),msg=box.querySelector('.msg');
  tabs.replaceChildren();for(let p=0;p<n;p++){const on=ps.filter(o=>o.a.p===p),bad=on.some(o=>faults(o,ps).some(f=>f[0]>1));btn('Plate '+(p+1)+', '+[...new Set(on.map(o=>mat(o.i)))].join(' and ')+(bad?' (fix)':''),()=>{plate=p;pick=null;drawBed()},tabs).setAttribute('aria-pressed',p===plate)}
  bed.setAttribute('viewBox','-5 -5 266 276');bed.replaceChildren();
  const df=el('defs',{},bed),pa=el('pattern',{id:'no',width:7,height:7,patternUnits:'userSpaceOnUse',patternTransform:'rotate(45)'},df);el('rect',{width:7,height:7,fill:'#3a1208'},pa);el('rect',{width:3,height:7,fill:'#8f2a0f'},pa);
  el('rect',{x:-5,y:-5,width:266,height:266,fill:'url(#no)'},bed);el('rect',{width:BED,height:BED,fill:'#3b3536'},bed);
  let g='';for(let k=32;k<BED;k+=32)g+='M'+k+' 0V256M0 '+k+'H256';el('path',{d:g,stroke:'#fff','stroke-opacity':.13,'stroke-width':.6},bed);
  el('rect',{x:GAP,y:GAP,width:BED-2*GAP,height:BED-2*GAP,fill:'none',stroke:'#f59e1b','stroke-width':.8,'stroke-dasharray':'4 3'},bed);
  el('rect',{x:CORNER[0],y:0,width:BED-CORNER[0],height:BED-CORNER[1],fill:'url(#no)'},bed);
  el('text',{x:128,y:268,fill:'#fff','font-size':8,'text-anchor':'middle'},bed,'Front of the printer');
  for(const m of here){
    const lv=Math.max(0,...faults(m,ps).map(f=>f[0])),G=el('g',{class:'pt'+(m.a===pick?' on':''),tabindex:0,role:'button','aria-label':m.l+', '+m.i.n+', '+Math.round(m.a.x)+' mm from the left, '+Math.round(m.a.y)+' mm from the front'},bed);
    G.m=m;const D=m.i.b[1],X=([x,y])=>(m.a.x+(m.a.t?D-y:x)).toFixed(1)+' '+(BED-m.a.y-(m.a.t?x:y)).toFixed(1);el('rect',{x:m.a.x,y:BED-m.a.y-m.d,width:m.w,height:m.d,fill:['#efede5','#f59e1b','#e64e25'][lv],'fill-opacity':.35},G);el('path',{d:m.i.o.map(p=>'M'+p.map(X).join('L')+'Z').join(''),fill:['#efede5','#f59e1b','#e64e25'][lv],'fill-rule':'evenodd'},G);el('text',{x:m.a.x+m.w/2,y:BED-m.a.y-m.d/2},G,m.l);
  }
  sel.replaceChildren();const m=here.find(o=>o.a===pick);
  if(m){
    btn('Turn '+m.l,()=>{m.a.t=1-m.a.t;const w=m.d,d=m.w;m.a.x=lim(m.a.x+(m.w-w)/2,w);m.a.y=lim(m.a.y+(m.d-d)/2,d);keep()},sel);
    for(let p=0;p<=n;p++)if(p!==plate&&(p===n?here.length>1:ps.every(o=>o.a.p!==p||mat(o.i)===mat(m.i))))btn(p===n?'Move to a new plate':'Move to plate '+(p+1),()=>{m.a.p=p;layout();plate=m.a.p;keep()},sel);
  }else sel.textContent='Drag a part to move it. Tap one to turn it.';
  const t=here.flatMap(o=>faults(o,ps).filter(f=>!f[2]||ps.indexOf(o)<ps.indexOf(f[2])).map(f=>o.l+' '+f[1]+'.'));
  msg.textContent=t.length?t.join('\n'):'Everything on this plate has enough room.';
}
const lim=(v,w)=>Math.min(Math.max(Math.round(v),0),Math.floor(Math.max(0,BED-w)));
let mv=null;
bed.addEventListener('pointerdown',e=>{const G=e.target.closest('.pt');if(!G){pick=null;return drawBed()}const q=pos(e);mv={m:G.m,dx:q[0]-G.m.a.x,dy:q[1]-G.m.a.y};pick=G.m.a;e.preventDefault();try{bed.setPointerCapture(e.pointerId)}catch{}drawBed()});
const pos=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(bed.getScreenCTM().inverse());return[p.x,BED-p.y]};
bed.addEventListener('touchstart',e=>{if(e.target.closest('.pt'))e.preventDefault()},{passive:false});
bed.addEventListener('pointermove',e=>{if(!mv)return;const q=pos(e),m=mv.m;m.a.x=lim(q[0]-mv.dx,m.w);m.a.y=lim(q[1]-mv.dy,m.d);drawBed()});
for(const t of['pointerup','pointercancel'])bed.addEventListener(t,()=>{if(mv){mv=null;keep()}});
bed.addEventListener('focusin',e=>{const G=e.target.closest('.pt');if(G&&pick!==G.m.a&&!mv){pick=G.m.a;drawBed();refocus()}});
const refocus=()=>[...bed.querySelectorAll('.pt')].find(g=>g.m.a===pick)?.focus();
bed.addEventListener('keydown',e=>{const G=e.target.closest('.pt'),s={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(!G||!s)return;e.preventDefault();const m=G.m,k=e.shiftKey?10:1;m.a.x=lim(m.a.x+s[0]*k,m.w);m.a.y=lim(m.a.y+s[1]*k,m.d);keep();refocus()});
box.querySelector('.tidy').onclick=()=>{const ps=all1().sort((a,b)=>b.w*b.d-a.w*a.d),done=[];for(const m of ps){place(m,done);m.w=m.a.t?m.i.b[1]:m.i.b[0];m.d=m.a.t?m.i.b[0]:m.i.b[1];done.push(m)}layout();pick=null;keep()};
