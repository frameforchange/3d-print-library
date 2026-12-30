// ---- the 3D view: turn it, zoom it, tap a point and drag it
const stage=$('#stage'),cv=$('#gl'),ov=$('#ov'),gl=cv.getContext('webgl',{antialias:true,alpha:true}),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let ang=.7,tilt=.45,zoom=1,pan=[0,0],spin=false,count=0,prog,want=true,goal=null,view=null,hold=false; // goal/view: middle and half-size of the part, now and on its way there
const MID=16;let mode='shape',sel=null,act=null,sig='';const fingers=new Map();
const AX={X:'#c93a14',Y:'#047c59',Z:'#154fc3','∠':'#241f20',R:'#241f20'};
if(gl){
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};prog=gl.createProgram();
  gl.attachShader(prog,sh(gl.VERTEX_SHADER,'attribute vec3 p,n;uniform mat3 r;uniform vec3 a,c;uniform vec2 o;varying vec3 N;void main(){N=r*n;vec3 q=r*(p-c);gl_Position=vec4(q.x*a.x+o.x,q.y*a.y+o.y,-q.z*a.z,1.);}'));
  gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,'precision mediump float;varying vec3 N;void main(){vec3 n=normalize(N);float l=.42+.5*max(dot(n,normalize(vec3(-.5,.8,.7))),0.)+.18*max(dot(n,normalize(vec3(.8,-.1,.5))),0.);gl_FragColor=vec4(vec3(.902,.306,.145)*l*1.08,1.);}'));
  gl.linkProgram(prog);gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);
}else say('#hint','This browser can’t show the 3D view, but the sizes and print files still work.');
function show3d(m){
  const c=m.b.map((x,i)=>x/2+m.min[i]);goal={c,R:Math.hypot(...m.b)/2,b:m.b,min:m.min};want=true;if(!view||view.id!==id)view={id,c:[...c],R:goal.R};
  if(!gl)return;const f=m.F,V=m.V,k=m.np,o=new Float32Array(f.length*6);
  for(let t=0,w=0;t<f.length;t+=3){const p=[0,1,2].map(j=>[0,1,2].map(a=>V[f[t+j]*k+a]+m.min[a])),u=p[1].map((x,a)=>x-p[0][a]),v=p[2].map((x,a)=>x-p[0][a]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;for(const q of p){o.set([q[0],q[1],q[2],n[0]/l,n[1]/l,n[2]/l],w);w+=6}}
  gl.bindBuffer(gl.ARRAY_BUFFER,show3d.b??=gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,o,gl.DYNAMIC_DRAW);count=o.length/6;
  for(const[n,s]of[['p',0],['n',12]]){const a=gl.getAttribLocation(prog,n);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,s)}
}
const turnM=()=>{const c=Math.cos(ang),s=Math.sin(ang),C=Math.cos(tilt),S=Math.sin(tilt);return[c,s*S,-s*C,-s,c*S,-c*C,0,C,S]}; // x right, y up on screen, z towards you
const scale=()=>Math.min(cv.clientWidth-64,cv.clientHeight-70)*.6/view.R*zoom; // screen pixels per mm
const dirPx=d=>{const r=turnM(),k=scale();return[(r[0]*d[0]+r[3]*d[1]+r[6]*d[2])*k,-(r[1]*d[0]+r[4]*d[1]+r[7]*d[2])*k]};
const px=p=>{const e=dirPx(p.map((x,i)=>x-view.c[i]));return[cv.clientWidth/2+pan[0]+e[0],cv.clientHeight/2-MID+pan[1]+e[1]]};
function frame(once){
  if(once!==1)requestAnimationFrame(frame);if(!view)return;
  if(!hold){const t=[...goal.c,goal.R],n=[...view.c,view.R],far=t.some((x,i)=>Math.abs(x-n[i])>.05);if(far){const s=calm?1:.22,q=n.map((x,i)=>x+(t[i]-x)*s);view.c=q.slice(0,3);view.R=q[3];want=true}}
  if(!(spin||want))return;want=false;if(spin)ang+=.006;
  if(gl&&count){
    const d=Math.min(devicePixelRatio||1,2),w=cv.clientWidth*d|0,h=cv.clientHeight*d|0,k=scale()*2;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
    gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const U=n=>gl.getUniformLocation(prog,n);
    gl.uniformMatrix3fv(U('r'),false,turnM());gl.uniform3f(U('a'),k/cv.clientWidth,k/cv.clientHeight,.45/Math.max(view.R,goal.R));gl.uniform3f(U('c'),...view.c);gl.uniform2f(U('o'),pan[0]*2/cv.clientWidth,-(pan[1]-MID)*2/cv.clientHeight);gl.drawArrays(gl.TRIANGLES,0,count);
  }
  overlay();
}
// ---- points, arrows and axes drawn over the model
const pts=()=>{const v=val(id),P=points(id,full(v)),L=p=>lay(id,v,p);
  return(mode==='prongs'?P.sites:P[mode]).map(h=>({...h,at:L(h.p),base:h.base&&L(h.base),m:(h.m||[]).map(([k,d,g])=>{d=L(d);const a=d.map(Math.abs),f=metaOf(k);return{k,d,g,f,ax:f[6]?'∠':k==='corner_r'?'R':'XYZ'[a.indexOf(Math.max(...a))]}}).sort((a,b)=>'XYZ∠R'.indexOf(a.ax)-'XYZ∠R'.indexOf(b.ax))}))};
const metaOf=k=>[...fieldsOf(id),...ADV].find(f=>f[0]===k);
const show=(k,x)=>{const f=metaOf(k);return+(+x).toFixed(2)+(f[5]?'':f[6]||' mm')};
let now=[],tips=[],triad=[],nodes={};
function pillAt(g,x,y,t,w){const W=w||t.length*7.2+14;g.setAttribute('transform','translate('+x.toFixed(1)+' '+y.toFixed(1)+')');const r=g.firstChild;r.setAttribute('x',-W/2);r.setAttribute('width',W);g.lastChild.textContent=t}
function pillNew(p,c,cls){const g=el('g',{class:cls||''},p);el('rect',{y:-11,height:22,rx:11,fill:c},g);el('text',{fill:'#fff'},g);return g}
function overlay(){
  now=pts();const W=cv.clientWidth,H=cv.clientHeight,S=id+mode+sel+now.map(h=>h.n+(h.on??'')).join();
  if(S!==sig){sig=S;const f=ov.contains(document.activeElement)?document.activeElement.dataset.n:null;ov.replaceChildren();nodes={ax:{},tri:{},dot:{},arr:{}};
    for(const a of'XYZ')nodes.ax[a]=[el('path',{stroke:AX[a],'stroke-width':1.5,fill:'none'},ov),pillNew(ov,AX[a])];
    const t=el('g',{class:'tri'},ov);for(const a of'XYZ')nodes.tri[a]=[el('path',{stroke:AX[a],'stroke-width':3},t),pillNew(t,AX[a])];
    for(const m of now.find(h=>h.n===sel)?.m||[])nodes.arr[m.k]=[el('path',{stroke:'#fff','stroke-width':8,'stroke-linecap':'round'},ov),el('path',{stroke:AX[m.ax],'stroke-width':4,'stroke-linecap':'round'},ov),pillNew(ov,AX[m.ax],'tip')];
    for(const h of now){const site=mode==='prongs',G=el('g',{class:'dot'+(h.n===sel?' on':'')+(site?h.on?' is':' off':''),tabindex:0,role:site?'checkbox':'button','data-n':h.n,'aria-label':site?(h.row?'Pin':'Hook')+', row '+(h.row+1)+', column '+(h.col+1):h.n+': '+h.m.map(m=>m.f[1]).join(', ')},ov);if(site)G.setAttribute('aria-checked',h.on);el('circle',{r:site?9:11},G);el('path',{d:site?h.on?'M-4 0H4':'M-4 0H4M0 -4V4':'M-3.5 0H3.5M0 -3.5V3.5'},G);nodes.dot[h.n]=G}
    if(f!=null)nodes.dot[f]?.focus()}
  const ln=(p,a,b)=>p.setAttribute('d','M'+a.map(x=>x.toFixed(1)).join(' ')+'L'+b.map(x=>x.toFixed(1)).join(' '));
  // the part's own X, Y and Z lengths, drawn on the edges of its box that are easiest to see
  const lo=goal.min,b=goal.b,C=(x,y,z)=>px([lo[0]+x*b[0],lo[1]+y*b[1],lo[2]+z*b[2]]),mid=(a,c)=>(a[1]+c[1])/2,quiet=!!act?.h||mode==='prongs';
  const E={X:[[C(0,0,0),C(1,0,0)],[C(0,1,0),C(1,1,0)]].sort((a,c)=>mid(...c)-mid(...a))[0],Y:[[C(0,0,0),C(0,1,0)],[C(1,0,0),C(1,1,0)]].sort((a,c)=>mid(...c)-mid(...a))[0],Z:[[0,0],[1,0],[0,1],[1,1]].map(q=>[C(...q,0),C(...q,1)]).sort((a,c)=>a[0][0]-c[0][0])[0]};
  'XYZ'.split('').forEach((a,i)=>{const[p,q]=E[a],o=a==='Z'?[-12,0]:[0,12],l=Math.hypot(p[0]-q[0],p[1]-q[1]),[L,T]=nodes.ax[a],hid=l<26||mode==='prongs';L.style.display=T.style.display=hid?'none':'';if(hid)return;
    const A=[p[0]+o[0],p[1]+o[1]],B=[q[0]+o[0],q[1]+o[1]],t=a+' '+Math.round(b[i]*10)/10,w=t.length*7.2+14;ln(L,A,B);pillAt(T,Math.max(w/2+4,Math.min(W-w/2-4,(A[0]+B[0])/2+(a==='Z'?-w/2+4:0))),Math.max(50,Math.min(H-14,(A[1]+B[1])/2+(a==='Z'?0:12))),t,w)});
  // the little axes in the corner: tap a letter to look from that side
  const r=turnM(),o=[46,H-46];triad=[];[['X',0],['Y',3],['Z',6]].map(([a,k])=>[a,[r[k]*30,-r[k+1]*30],r[k+2]]).sort((a,c)=>a[2]-c[2]).forEach(([a,d])=>{const e=[o[0]+d[0],o[1]+d[1]],[L,T]=nodes.tri[a];ln(L,o,e);pillAt(T,...e,a,22);triad.push([a,e]);T.parentNode.append(L,T)});
  tips=[];for(const h of now){let[x,y]=px(h.at);if(act?.site===h.n&&act.moved)[x,y]=act.p;nodes.dot[h.n].setAttribute('transform','translate('+x.toFixed(1)+' '+y.toFixed(1)+')');h.xy=[x,y];
    if(h.n===sel)for(const m of h.m){const d=dirPx(m.d),l=Math.hypot(...d),ok=l>scale()*.2&&(!act?.m||act.m===m.k),N=nodes.arr[m.k];N.forEach(n=>n.style.display=ok?'':'none');if(!ok)continue;let u=[d[0]/l,d[1]/l],e=[x+u[0]*54,y+u[1]*54];if(e[0]<16||e[0]>W-16||e[1]<16||e[1]>H-16)e=[x-u[0]*54,y-u[1]*54]; // stay inside the picture
      ln(N[0],[x,y],e);ln(N[1],[x,y],e);pillAt(N[2],...e,m.ax,26);tips.push([m,e])}}
}
// ---- changing a size, from a point, the box under the model or the list
const snap=(f,x)=>{const s=f[5]||(f[6]?1:f[4]-f[3]>30?1:f[4]-f[3]>8?.5:.1);return Math.min(f[4],Math.max(f[3],+(Math.round(x/s)*s).toFixed(2)))};
const stepOf=f=>f[5]||(f[6]?1:f[4]-f[3]>30?1:f[4]-f[3]>8?.5:.1);
function put(k,x){const v=val(id);if(v[k]===x)return;v[k]=x;boardKeep(k,x);$('#ver').value='';$('#drop').hidden=true;say('#out','');draw();sync()}
const boardKeep=(k,x)=>{if(['pitch','peg_d','grip'].includes(k))store.set('board',{...store.get('board'),[k]:x})};
function sync(){const v=val(id);for(const i of $$('[data-k]',$('#editor')))if(i.tagName==='INPUT'&&i!==document.activeElement){i.value=v[i.dataset.k];const L=i.closest('label');if(L?.classList.contains('bad')){L.classList.remove('bad');$('small',L).textContent=''}}}
function choose(n){sel=n;want=true;const B=$('#bar');B.replaceChildren();const h=n!=null&&mode!=='prongs'&&pts().find(h=>h.n===n);
  if(!h){T('p',mode==='prongs'?'Tap a hole to add or remove a prong. Drag a prong to move it to another hole.':'Tap a white point, then drag it or one of its arrows. Drag anywhere else to turn the part.',B);return}
  T('b',h.n,B);for(const m of h.m){const f=m.f,R=T('div',null,B,{class:'mv'}),a=T('span',m.ax,R,{class:'ax',style:'background:'+AX[m.ax]});const L=T('label',f[1],R),q=T('div',null,R,{class:'step'}),b=(t,s)=>{const e=T('button',t,q,{type:'button',class:'q','aria-label':(s<0?'Less: ':'More: ')+f[1]});e.onclick=()=>put(m.k,snap(f,val(id)[m.k]+s*stepOf(f)))};
    b('−',-1);const i=T('input',null,q,{inputmode:'decimal','data-k':m.k,'aria-label':f[1]+', '+f[3]+' to '+f[4]});i.value=val(id)[m.k];i.onchange=()=>{const x=num(i.value,NaN);i.blur();if(Number.isFinite(x))put(m.k,Math.min(f[4],Math.max(f[3],f[5]?Math.round(x):x)));sync()};T('i',f[5]?'':f[6]||'mm',q);b('+',1)}
}
function setMode(m){mode=m;for(const b of $$('#modes button'))b.setAttribute('aria-pressed',b.dataset.m===m);if(m!=='shape'&&Math.sin(ang)<.35){ang=2.2;tilt=.35}else if(m==='shape'&&Math.sin(ang)>.6){ang=.7;tilt=.45}choose(null)}
for(const b of $$('#modes button'))b.onclick=()=>setMode(b.dataset.m);
function look(a){spin=false;[ang,tilt]={X:[-Math.PI/2,0],Y:[0,0],Z:[0,Math.PI/2]}[a];$('#spin').textContent='Spin';want=true}
const flipSite=k=>{const v=val(id);v.off=v.off.includes(k)?v.off.filter(o=>o!==k):[...v.off,k];$('#ver').value='';draw()};
// ---- fingers and mouse
const far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),near=(l,p,r)=>l.map(x=>[far(x[1],p),x[0]]).filter(x=>x[0]<r).sort((a,b)=>a[0]-b[0])[0]?.[1];
const at=e=>{const r=stage.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const begin=()=>{mark();hold=true;tag('')},tag=t=>{const e=$('#tag');e.textContent=t;e.hidden=!t};
stage.onpointerdown=e=>{
  if(!view||e.button)return;const p=at(e);fingers.set(e.pointerId,p);try{stage.setPointerCapture(e.pointerId)}catch{}if(spin){spin=false;$('#spin').textContent='Spin'}
  if(fingers.size===2){finish(false);const[a,b]=[...fingers.values()];act={pinch:far(a,b),z:zoom,pan:[...pan],c:[(a[0]+b[0])/2,(a[1]+b[1])/2]};return}
  if(fingers.size>2)return;const m=near(tips,p,24),h=!m&&near(now.map(h=>[h,h.xy]),p,mode==='prongs'?22:28),t=!m&&!h&&near(triad,p,17);
  if(m){act={h:sel,m:m.k,p,raw:val(id)[m.k]};begin()}
  else if(h&&mode==='prongs')act={site:h.n,on:h.on,p,from:p};
  else if(h){if(sel!==h.n)choose(h.n);act={h:h.n,p,from:p};begin()}
  else act={turn:1,p,from:p,t};
};
stage.onpointermove=e=>{
  if(!fingers.has(e.pointerId)||!act)return;const p=at(e);fingers.set(e.pointerId,p);want=true;
  if(act.pinch){if(fingers.size<2)return;const[a,b]=[...fingers.values()],c=[(a[0]+b[0])/2,(a[1]+b[1])/2],k=setZoom(act.z*far(a,b)/act.pinch)/act.z,m=[cv.clientWidth/2,cv.clientHeight/2-MID];pan=[0,1].map(i=>c[i]-m[i]-(act.c[i]-m[i]-act.pan[i])*k);return}
  if(act.from&&!act.moved){if(far(p,act.from)<6)return;act.moved=true;
    if(act.h){const d=[p[0]-act.from[0],p[1]-act.from[1]],best=now.find(h=>h.n===act.h).m.map(m=>{const u=dirPx(m.d),l=Math.hypot(...u);return[l>scale()*.2?Math.abs(d[0]*u[0]+d[1]*u[1])/l:-1,m.k]}).sort((a,b)=>b[0]-a[0])[0];if(best[0]<0)return;act.m=best[1];act.raw=val(id)[act.m];act.p=act.from}}
  if(act.site!=null){act.p=p;return}
  const dx=p[0]-act.p[0],dy=p[1]-act.p[1];act.p=p;
  if(act.turn){ang+=dx*.01;tilt=Math.max(-Math.PI/2,Math.min(Math.PI/2,tilt+dy*.01));return}
  if(!act.m)return;const m=pts().find(h=>h.n===act.h)?.m.find(m=>m.k===act.m);if(!m)return;const u=dirPx(m.d),l2=u[0]**2+u[1]**2;if(l2<(scale()*.15)**2)return;
  act.raw+=(dx*u[0]+dy*u[1])/l2*m.g;put(act.m,snap(m.f,act.raw));tag(m.f[1]+' '+show(act.m,val(id)[act.m]));
};
function finish(ok){const a=act;act=null;hold=false;tag('');want=true;if(!a)return;if(a.h){mark();draw()}
  if(!ok)return;if(a.t&&!a.moved)look(a.t);
  if(a.site!=null){if(!a.moved)flipSite(a.site);else if(a.on){const k=near(now.filter(h=>h.n!==a.site).map(h=>[h,px(h.base)]),a.p,34);if(k&&!k.on){const v=val(id);v.off=[...v.off.filter(o=>o!==k.n),a.site];$('#ver').value='';draw()}}}}
stage.onpointerup=e=>{if(!fingers.delete(e.pointerId))return;if(act?.pinch){if(!fingers.size)act=null;return}if(!fingers.size)finish(true)};
stage.onpointercancel=e=>{fingers.delete(e.pointerId);if(!fingers.size)finish(false)};
ov.onfocus=null;ov.addEventListener('focusin',e=>{const n=e.target.dataset?.n;if(n&&mode!=='prongs'&&n!==sel&&!act&&e.target.matches(':focus-visible'))choose(n)});
ov.addEventListener('keydown',e=>{const n=e.target.dataset?.n;if(!n)return;if(mode==='prongs'){if(e.key===' '||e.key==='Enter'){e.preventDefault();flipSite(n)}return}
  const s={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(!s)return;e.preventDefault();const M=pts().find(h=>h.n===n).m,m=M[(e.key==='ArrowUp'||e.key==='ArrowDown')&&M[1]?1:0];put(m.k,snap(m.f,val(id)[m.k]+s*stepOf(m.f)))});
const setZoom=z=>{zoom=Math.max(.6,Math.min(6,z));want=true;return zoom};
$('#in').onclick=()=>{const k=setZoom(zoom*1.4)/zoom;pan=pan.map(x=>x*k)};$('#outz').onclick=()=>setZoom(zoom/1.4);$('#fit').onclick=()=>{setZoom(1);pan=[0,0];ang=mode==='shape'?.7:2.2;tilt=.45};
$('#spin').onclick=()=>{spin=!spin;$('#spin').textContent=spin?'Stop':'Spin'};addEventListener('resize',()=>want=true);
// ---- undo and redo, kept for each part until the page closes
const past={};let wait=0;
function mark(){clearTimeout(wait);const h=past[id]??={a:[],k:-1},s=JSON.stringify(val(id));if(h.a[h.k]!==s){h.a.splice(h.k+1);h.a.push(s);if(h.a.length>100)h.a.shift();h.k=h.a.length-1}hist()}
function hist(){const h=past[id];$('#undo').disabled=!h||h.k<1;$('#redo').disabled=!h||h.k>=h.a.length-1}
function go(s){mark();const h=past[id];if(!h.a[h.k+s])return;h.k+=s;work[id]=JSON.parse(h.a[h.k]);const n=sel;open(id,true);choose(pts().some(p=>p.n===n)?n:null);hist()}
$('#undo').onclick=()=>go(-1);$('#redo').onclick=()=>go(1);
