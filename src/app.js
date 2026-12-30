const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)],NS='http://www.w3.org/2000/svg',num=(x,d)=>{const n=parseFloat(String(x).replace(',','.'));return Number.isFinite(n)?n:d};
const store={get(k){try{return JSON.parse(localStorage.getItem('p3d-'+k))}catch{return null}},set(k,v){try{localStorage.setItem('p3d-'+k,JSON.stringify(v))}catch{}}};
const say=(q,t)=>{$(q).textContent=t},T=(tag,text,p,at={})=>{const e=document.createElement(tag);for(const k in at)e.setAttribute(k,at[k]);if(text!=null)e.textContent=text;p?.append(e);return e};

// ---- the part being edited
const ADV=[['pitch','Hole spacing, centre to centre',16,10,60],['peg_d','Prong thickness',4.2,3,5.5],['pin_len','Lower pin length',3.5,2,6],['lip_len','Top hook height',5,3,6],['grip','Gap for the board',2,1,3]];
const fresh=id=>({...Object.fromEntries(PARTS[id].fields.map(f=>[f[0],f[2]])),...Object.fromEntries(ADV.map(f=>[f[0],num(store.get('board')?.[f[0]],f[2])])),corner_r:ROUND[id][0],prongs:1,off:[]});
const work=store.get('work')||{},saved=store.get('copies')||[],list=store.get('batch')||[];
let id=PARTS[store.get('part')]?store.get('part'):'peg-hook',M=null,model=null,late=0;
for(const i in PARTS)work[i]={...fresh(i),...work[i]}; // fills in settings added since the last visit
const val=i=>work[i];
const full=v=>({...v,off:new Set(v.off)});
const fieldsOf=i=>[...PARTS[i].fields,['corner_r','Rounded corners',ROUND[i][0],0,ROUND[i][1]]];
function nameOf(i,v){
  const P=PARTS[i],g=grid(i,full(v)),f=x=>String(+(+x).toFixed(2)),p=[i==='peg-hook'?'long-peg-hook':i,P.key.map(k=>f(v[k])).join('x')+'mm'+(P.tail?'-'+P.tail:'')];
  if(i==='tray')p.push(v.cols*v.rows===1?'no-dividers':v.cols+'x'+v.rows+'-compartments');
  for(const [k,l,d] of P.fields)if(!P.key.includes(k)&&!['cols','rows'].includes(k)&&v[k]!==d&&(k!=='screw_d'||!v.prongs))p.push(f(v[k])+'mm-'+{tip:'tip',width:'wide',height:'tall',screw_d:'screw'}[k]);
  if(!v.prongs)p.push('no-prongs');else{
    let n=0,all=0;for(let r=0;r<g.R;r++)for(let c=0;c<g.C;c++)if(!g.blocked(c,r)){all++;if(!v.off.includes(c+','+r))n++}
    if(n<all)p.push(n+'-prongs');if(v.pitch!==16)p.push(f(v.pitch)+'mm-pegs');if(v.peg_d!==4.2)p.push(f(v.peg_d)+'mm-thick-prongs');if(v.pin_len!==3.5)p.push(f(v.pin_len)+'mm-pins');if(v.lip_len!==5)p.push(f(v.lip_len)+'mm-hooks');if(v.grip!==2)p.push(f(v.grip)+'mm-gap')}
  if(v.corner_r!==ROUND[i][0])p.push(f(v.corner_r)+'mm-corners');
  return p.join('_');
}
function make(i,v){const s=build(M,i,full(v)),b=s.boundingBox(),m=s.getMesh();const out=s.project(),o=out.simplify(.2).toPolygons().map(p=>p.map(q=>[+q[0].toFixed(1),+q[1].toFixed(1)]));out.delete();
  const r={b:b.max.map(x=>+x.toFixed(1)),V:m.vertProperties.slice(),F:m.triVerts.slice(),np:m.numProp,o};s.delete();return r}
function draw(){
  const v=val(id),P=PARTS[id];store.set('work',work);store.set('part',id);
  say('#file',nameOf(id,v)+'.3mf');prongs();
  if(!M)return;clearTimeout(late);late=setTimeout(()=>{
    try{model=make(id,v);show3d(model);const[w,d,h]=model.b,big=Math.max(w,d,h)>256;
      say('#size',big?'Too big for the A1: '+[w,d,h].map(Math.round).join(' × ')+' mm. The most it can print is 256 mm each way.':'Prints '+[w,d,h].map(Math.round).join(' × ')+' mm, '+P.material+', '+P.walls+' walls, '+P.infill+'% infill, supports '+(v.prongs?'on':'off')+'.');
      for(const b of $$('.needs'))b.disabled=big}catch(e){model=null;say('#size','That combination doesn’t work. Try sizes closer to the starting ones.');for(const b of $$('.needs'))b.disabled=true}
  },60);
}
function open(i){
  id=i;const P=PARTS[id],v=val(id);$('#name').textContent=P.name;say('#use',P.use);say('#needs',P.needs);say('#tip',P.note);
  for(const b of $$('nav button'))b.setAttribute('aria-pressed',b.dataset.i===id);
  const F=$('#fields');F.replaceChildren();for(const f of fieldsOf(id))field(F,f,v);
  const A=$('#adv');A.replaceChildren();for(const f of ADV)field(A,f,v);
  versions();fillNotes();say('#out','');draw();
}
function field(p,[k,l,d,lo,hi,step],v){
  const L=T('label',l,p),s=T('span',null,L),i=T('input',null,s,{id:'f-'+k,inputmode:'decimal',autocomplete:'off'});i.value=v[k];if(!step)T('i','mm',s);const m=T('small',null,L);
  i.oninput=()=>{const x=num(i.value,NaN),ok=x>=lo&&x<=hi&&(!step||x===Math.round(x));m.textContent=ok?'':lo+' to '+hi;L.classList.toggle('bad',!ok);if(ok){v[k]=x;if(k==='pitch'||k==='peg_d'||k==='grip'){store.set('board',{...store.get('board'),[k]:x})}$('#ver').value='';say('#out','');draw()}};
}
// ---- prong picker: the back of the part, seen from behind
function prongs(){
  const v=val(id),g=grid(id,full(v)),S=v.pitch,svg=$('#pr'),k=S*.7;$('#pron').checked=!!v.prongs;$('#prbox').hidden=!v.prongs;svg.replaceChildren();if(!v.prongs)return;
  svg.setAttribute('viewBox',[-k,-k,g.W+2*k,g.H+2*k].join(' '));
  for(let c=-2;c<g.C+2;c++)for(let r=-2;r<g.R+2;r++)el('circle',{cx:g.x0+c*S,cy:3+r*S,r:2.9,fill:'#0d0e14'},svg);
  el('rect',{width:g.W,height:g.H,rx:2,fill:'#3557e6',opacity:.88},svg);let a=0,b=0;
  for(let r=0;r<g.R;r++)for(let c=0;c<g.C;c++){
    if(g.blocked(c,r))continue;const x=g.x0+c*S,y=3+r*S,key=c+','+r,on=!v.off.includes(key),G=el('g',{class:'h',tabindex:0,role:'checkbox','aria-checked':on,'aria-label':(r?'Pin':'Hook')+', row '+(r+1)+', column '+(c+1),'data-k':key},svg);
    el('circle',{class:'t',cx:x,cy:y,r:Math.min(S*.48,8),fill:'transparent'},G);
    if(on){r?b++:a++;r?el('circle',{cx:x,cy:y,r:v.peg_d/2+.3,fill:'#f6b81a'},G):el('rect',{x:x-v.peg_d/2,y:y-v.lip_len-2,width:v.peg_d,height:v.lip_len+4,rx:2,fill:'#f6b81a'},G)}else el('circle',{cx:x,cy:y,r:2.3,fill:'none',stroke:'#fff','stroke-width':.5,'stroke-dasharray':'1.2 1'},G);
    const flip=()=>{v.off=on?[...v.off,key]:v.off.filter(o=>o!==key);$('#ver').value='';draw()};
    G.onclick=flip;G.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();flip();$('#pr [data-k="'+key+'"]')?.focus()}};
  }
  say('#prst',a?a+(a>1?' hooks':' hook')+' on top, '+b+(b===1?' pin':' pins')+' below. Tap a hole to add or remove a prong.':'Keep at least one hook in the top row. Pins alone won’t hold the part on.');
}
// ---- saved copies
function versions(){const s=$('#ver'),mine=saved.filter(c=>c.p===id);s.replaceChildren(new Option(mine.length?'The one you’re editing':'No saved copies yet',''),...mine.map(c=>new Option(c.f,c.f)));$('#drop').hidden=true}
$('#ver').onchange=()=>{const c=saved.find(c=>c.p===id&&c.f===$('#ver').value);if(!c)return versions();work[id]=structuredClone(c.v);const f=c.f;open(id);$('#ver').value=f;$('#drop').hidden=false};
$('#save').onclick=()=>{const v=structuredClone(val(id)),same=saved.find(c=>c.p===id&&JSON.stringify(c.v)===JSON.stringify(v));let f=nameOf(id,v),k=2;
  if(!same){while(saved.some(c=>c.f===f))f=nameOf(id,v)+'_v'+k++;saved.push({p:id,f,v});store.set('copies',saved)}versions();$('#ver').value=same?same.f:f;$('#drop').hidden=false;say('#out',same?'You already saved this one.':'Saved on this device. It’s in the drop-down.')};
$('#drop').onclick=()=>{const k=saved.findIndex(c=>c.p===id&&c.f===$('#ver').value);if(k>=0)saved.splice(k,1);store.set('copies',saved);versions();say('#out','Removed the saved copy.')};
$('#reset').onclick=()=>{work[id]=fresh(id);open(id)};
$('#pron').onchange=e=>{val(id).prongs=e.target.checked?1:0;$('#ver').value='';draw()};
$('#fill').onclick=()=>{val(id).off=[];draw()};
$('#add').onclick=()=>{const v=structuredClone(val(id)),m=make(id,v),f=$('#ver').value||nameOf(id,v),x=list.find(i=>i.p===id&&JSON.stringify(i.v)===JSON.stringify(v));x?x.q++:list.push({p:id,n:PARTS[id].name,f,v,b:m.b,o:m.o,q:1});showList(true);say('#out','Added to the plate below.')};
$('#one').onclick=()=>{const v=val(id),f=nameOf(id,v);const m=make(id,v),i={p:id,f,v,b:m.b};get3mf(f+'.3mf',[{i,a:{x:(256-m.b[0])/2,y:(256-m.b[1])/2,t:0}}],'#out')};

// ---- writing the print file: a 3MF is a zip of three small text files
const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0}return b=>{let c=~0;for(const x of b)c=t[(c^x)&255]^(c>>>8);return~c>>>0}})();
function zip(files){
  const e=new TextEncoder(),out=[],dir=[];let at=0;
  for(const[n,t]of files){const N=e.encode(n),D=e.encode(t),c=CRC(D),h=(sig,extra)=>{const a=new DataView(new ArrayBuffer(sig===0x04034b50?30:46));a.setUint32(0,sig,true);let o=4;if(sig!==0x04034b50){a.setUint16(o,20,true);o+=2}a.setUint16(o,20,true);a.setUint16(o+8,0x5c21,true);a.setUint32(o+10,c,true);a.setUint32(o+14,D.length,true);a.setUint32(o+18,D.length,true);a.setUint16(o+22,N.length,true);if(extra!=null)a.setUint32(42,extra,true);return new Uint8Array(a.buffer)};
    const l=h(0x04034b50);dir.push(h(0x02014b50,at),N);out.push(l,N,D);at+=l.length+N.length+D.length}
  const size=dir.reduce((a,b)=>a+b.length,0),z=new DataView(new ArrayBuffer(22));z.setUint32(0,0x06054b50,true);z.setUint16(8,files.length,true);z.setUint16(10,files.length,true);z.setUint32(12,size,true);z.setUint32(16,at,true);
  return new Blob([...out,...dir,new Uint8Array(z.buffer)],{type:'model/3mf'});
}
const X=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function threemf(ps){
  const ids=new Map(),obj=[],cfg=[],items=[];
  for(const{i,a}of ps){
    if(!ids.has(i)){const n=ids.size+1,m=make(i.p,i.v),P=PARTS[i.p],V=[],F=[];ids.set(i,n);
      for(let k=0;k<m.V.length;k+=m.np)V.push('<vertex x="'+m.V[k].toFixed(4)+'" y="'+m.V[k+1].toFixed(4)+'" z="'+m.V[k+2].toFixed(4)+'"/>');
      for(let k=0;k<m.F.length;k+=3)F.push('<triangle v1="'+m.F[k]+'" v2="'+m.F[k+1]+'" v3="'+m.F[k+2]+'"/>');
      obj.push('<object id="'+n+'" name="'+X(i.f)+'" type="model"><mesh><vertices>'+V.join('')+'</vertices><triangles>'+F.join('')+'</triangles></mesh></object>');
      const s='<metadata key="name" value="'+X(i.f)+'"/>';cfg.push('<object id="'+n+'">'+s+'<metadata key="wall_loops" value="'+P.walls+'"/><metadata key="sparse_infill_density" value="'+P.infill+'%"/><metadata key="enable_support" value="'+(i.v.prongs?1:0)+'"/><part id="'+n+'" subtype="normal_part">'+s+'</part></object>')}
    items.push('<item objectid="'+ids.get(i)+'" transform="'+(a.t?'0 1 0 -1 0 0 0 0 1 '+(a.x+i.b[1]):'1 0 0 0 1 0 0 0 1 '+a.x)+' '+a.y+' 0"/>')}
  const H='<?xml version="1.0" encoding="UTF-8"?>';
  return zip([['[Content_Types].xml',H+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/><Default Extension="config" ContentType="text/xml"/></Types>'],
    ['_rels/.rels',H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="r1" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>'],
    ['3D/3dmodel.model',H+'<model unit="millimeter" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><resources>'+obj.join('')+'</resources><build>'+items.join('')+'</build></model>'],
    ['Metadata/model_settings.config',H+'<config>'+cfg.join('')+'</config>']]);
}
// inside Claude the app saves the file; anywhere else it is an ordinary download
const saver=window.claude?.use?.('downloads').catch(()=>null);
async function get3mf(name,ps,q){
  const done=()=>{const d=store.get('made')||[];if(!d.includes(name))store.set('made',[...d,name].slice(-20));say(q,'Downloaded '+name+'. Open it in Bambu Studio.')};
  try{
    const b=threemf(ps);window.LAST=b;
    if(saver){const d=await saver;if(!d)return say(q,'Files can’t be downloaded from here. Open the website version of this page instead.');await d.save({filename:name,data:b});return done()}
    const a=T('a',null,document.body,{download:name});a.href=URL.createObjectURL(b);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);done();
  }catch(e){say(q,e?.code==='declined'?'Not saved.':e?.code?'This app couldn’t save the file. Try the page in a browser or on a computer.':'That file didn’t work. Please add it to your notes: '+(e.message||e))}
}

// ---- the plate
const box=$('#batch'),pill=$('.pill');
/*PLATE*/
function showList(add){
  layout(add);store.set('batch',list);const ul=$('ul',box),n=list.reduce((a,i)=>a+i.q,0);ul.replaceChildren();
  list.forEach((i,k)=>{const li=T('li',null,ul),t=T('div',null,li),q=T('div',null,li,{class:'qty'});T('b',(k+1)+'. '+i.n,t);T('span',i.f,t);
    const mk=(x,l,g)=>{const e=T('button',x,q,{type:'button',class:'q','aria-label':l+' '+i.f});e.onclick=()=>{g();if(i.q<1)list.splice(list.indexOf(i),1);showList()}};mk('−','One fewer',()=>i.q--);T('i',i.q,q);mk('+','One more',()=>i.q++)});
  $('.empty').hidden=n>0;$('.plate').hidden=!n;say('#pout','');pill.hidden=!n;pill.textContent='Plate: '+n+(n>1?' parts':' part');if(n)drawBed();
}
$('#clear').onclick=()=>{list.length=0;showList()};
$('#get').onclick=()=>{
  const ps=all1(),here=ps.filter(o=>o.a.p===plate);if(here.some(m=>faults(m,ps).some(f=>f[0]>1)))return say('#pout','Fix the red parts first, or tap “Arrange for me”.');
  const n=Math.max(...ps.map(o=>o.a.p+1));get3mf('plate'+(n>1?'-'+(plate+1):'')+'_'+here.length+'-part'+(here.length>1?'s':'')+'_'+mat(here[0].i).toLowerCase()+'.3mf',here,'#pout');
};
new IntersectionObserver(e=>{pill.style.visibility=e.at(-1).isIntersecting?'hidden':''}).observe(box);

// ---- notes
const notes=store.get('notes')||{parts:{},all:{}},Q=[['board','Prongs in the board',['Fits well','Too tight','Too loose','Doesn’t line up']],['item','Holding the cable, rod or device',['Fits well','Too tight','Too loose']],['print','Printing it',['Went well','Some trouble','Failed']],['load','With weight on it',['Held well','Bent or slipped','Broke']]];
function fillNotes(){
  const n=notes.parts[id]??={},d=$('#nq');say('#nh','Notes on the '+PARTS[id].name.toLowerCase());d.replaceChildren();
  for(const[k,l,o]of Q){const L=T('label',l,d),s=T('select',null,L,{id:'n-'+k,class:'ver'});s.append(new Option('Not tried yet',''),...o.map(x=>new Option(x,x)));s.value=n[k]||'';s.onchange=()=>{n[k]=s.value;store.set('notes',notes)}}
  const t=$('#ntext');t.value=n.text||'';t.oninput=()=>{n.text=t.value;store.set('notes',notes)};
}
for(const k of['printer','site','want']){const e=$('#a-'+k);e.value=notes.all[k]||'';e.oninput=()=>{notes.all[k]=e.value;store.set('notes',notes)}}
function report(){
  const o=['3D print library test notes'];const A=notes.all;if(A.printer)o.push('Printer, plastic and board: '+A.printer);
  for(const i in PARTS){const n=notes.parts[i]||{},l=Q.filter(q=>n[q[0]]).map(q=>q[1]+': '+n[q[0]]);if(n.text)l.push(n.text);if(l.length)o.push('',PARTS[i].name+' ('+nameOf(i,val(i))+')',...l.map(x=>'- '+x))}
  if(A.site)o.push('','The page: '+A.site);if(A.want)o.push('','Wants next: '+A.want);
  const m=store.get('made');if(m?.length)o.push('','Files downloaded: '+m.join(', '));return o.join('\n');
}
$('#send').onclick=async()=>{const t=report(),p=$('#sent');p.textContent=t;p.hidden=false;
  if(navigator.share&&matchMedia('(pointer:coarse)').matches)try{await navigator.share({title:'3D print library test notes',text:t});return say('#nout','Thanks. If nothing was sent, copy the text below.')}catch(e){if(e.name==='AbortError')return say('#nout','Not sent yet. You can copy the text below instead.')}
  try{await navigator.clipboard.writeText(t);say('#nout','Copied. Paste it into a message to the person who sent you this page.')}catch{say('#nout','Copy the text below and send it to the person who sent you this page.')}};

// ---- the spinning model
const cv=$('#gl'),gl=cv.getContext('webgl',{antialias:true,alpha:true});let ang=.7,tilt=.45,spin=!matchMedia('(prefers-reduced-motion:reduce)').matches,count=0,R3=1,prog,dragging=null,want=true;
if(gl){
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};prog=gl.createProgram();
  gl.attachShader(prog,sh(gl.VERTEX_SHADER,'attribute vec3 p,n;uniform mat3 r;uniform vec2 a;varying vec3 N;void main(){N=r*n;vec3 q=r*p;gl_Position=vec4(q.x*a.x,q.y*a.y,-q.z*.4,1.);}'));
  gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,'precision mediump float;varying vec3 N;void main(){vec3 n=normalize(N);float l=.42+.5*max(dot(n,normalize(vec3(-.5,.8,.7))),0.)+.18*max(dot(n,normalize(vec3(.8,-.1,.5))),0.);gl_FragColor=vec4(vec3(.24,.39,1.)*l*1.05,1.);}'));
  gl.linkProgram(prog);gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);
}else say('#hint','This browser can’t show the 3D view, but the print files still work.');
function show3d(m){
  if(!gl)return;const f=m.F,V=m.V,k=m.np,o=new Float32Array(f.length*6),c=m.b.map(x=>x/2);R3=Math.hypot(...c);
  for(let t=0,w=0;t<f.length;t+=3){const p=[0,1,2].map(j=>[0,1,2].map(a=>V[f[t+j]*k+a]-c[a])),u=p[1].map((x,a)=>x-p[0][a]),v=p[2].map((x,a)=>x-p[0][a]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;for(const q of p){o.set([q[0],q[1],q[2],n[0]/l,n[1]/l,n[2]/l],w);w+=6}}
  gl.bindBuffer(gl.ARRAY_BUFFER,show3d.b??=gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,o,gl.STATIC_DRAW);count=o.length/6;
  for(const[n,s]of[['p',0],['n',12]]){const a=gl.getAttribLocation(prog,n);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,s)}want=true;
}
function frame(){
  requestAnimationFrame(frame);if(!gl||!count||!(spin||want))return;want=false;if(spin&&!dragging)ang+=.006;
  const d=Math.min(devicePixelRatio||1,2),w=cv.clientWidth*d|0,h=cv.clientHeight*d|0;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const c=Math.cos(ang),s=Math.sin(ang),C=Math.cos(tilt),S=Math.sin(tilt),z=Math.min(w,h)/R3*.98; // x right, y up on screen, z towards you; the plate is flat
  gl.uniformMatrix3fv(gl.getUniformLocation(prog,'r'),false,[c/R3,s*S/R3,-s*C/R3,-s/R3,c*S/R3,-c*C/R3,0,C/R3,S/R3]);gl.uniform2f(gl.getUniformLocation(prog,'a'),z*R3/w,z*R3/h);gl.drawArrays(gl.TRIANGLES,0,count);
}
cv.onpointerdown=e=>{dragging=[e.clientX,e.clientY];spin=false;$('#spin').textContent='Spin';try{cv.setPointerCapture(e.pointerId)}catch{}};
cv.onpointermove=e=>{if(!dragging)return;ang+=(e.clientX-dragging[0])*.01;if(e.pointerType==='mouse')tilt=Math.max(-1.5,Math.min(1.5,tilt+(e.clientY-dragging[1])*.01));dragging=[e.clientX,e.clientY];want=true};
cv.onpointerup=cv.onpointercancel=()=>{dragging=null};
$('#spin').onclick=()=>{spin=!spin;$('#spin').textContent=spin?'Stop':'Spin'};$('#over').onclick=()=>{tilt=tilt>0?-.5:.45;$('#over').textContent=tilt>0?'See underneath':'See the top';want=true};
if(!spin)$('#spin').textContent='Spin';addEventListener('resize',()=>want=true);

// ---- start
for(const b of $$('nav button'))b.onclick=()=>{open(b.dataset.i);$('#editor').scrollIntoView({behavior:'smooth'})};
open(id);showList();frame();
try{const bin=Uint8Array.from(atob($('#wasm').textContent.trim()),c=>c.charCodeAt(0));M=await Module({wasmBinary:bin,locateFile:f=>f});M.setup?.();window.READY=1;draw()}
catch(e){say('#size','This browser can’t build the parts. Please try Chrome or Safari, up to date.')}
