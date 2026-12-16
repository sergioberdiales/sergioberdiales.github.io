'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const icons={
 shoe:'M4 13Q1 8 4 4Q6 1 8 5L9 12ZM5 16l4-1 .4 2Q8 21 5.5 18ZM15 15l1-7q3-5 5 1l-1 7ZM15 18l4 1q-2 6-4 1Z',
 rewind:'M4 5v14M20 5l-8 7 8 7V5ZM12 5l-8 7 8 7V5Z',pencil:'M4 16 16.8 3.2a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L8 20l-5 1z M14.5 5.5l4 4',
 undo:'M9 5 3 11l6 6M4 11h10q7 0 7 8',redo:'M15 5l6 6-6 6m5-6H10q-7 0-7 8',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9 9a3 3 0 1 1 5 2q-2 1-2 3 M12 17v.2',
 folder:'M2 19V5q0-1 1-1h6l3 3h8q1 0 1 1v2M2 19l3-9h18l-3 10H3Z',
 save:'M5 3h12l4 4v12q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM8 3v6h8V3M7 21v-8h10v8',
 stage:'M3 20V4h18v16M3 5q9 7 0 12m18-12q-9 7 0 12M4 13l3 7m13-7-3 7M2 20h20',
 top:'M3 5h18v14H3ZM7 9h.2M12 14h.2M17 9h.2',
 grid:'M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18',
 full:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',shrink:'M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6',
 move:'M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4m12-8 4 4-4 4',
 group:'M15 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM3 20q0-6 8-6t8 6M18 5q5 3 0 6m2 3q3 1 3 5',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',mirror:'M12 2v3m0 4v3m0 4v2m0 3v1M3 18l5-12v12zM21 18 16 6v12z',
 note:'M9 17V6l12-3v11M9 10l12-3M9 17q0 4-4 4t-2-4q2-2 6-2m12-1q0 4-4 4t-2-4q2-2 6-2',
 down:'M6 9l6 6 6-6',play:'M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z',pause:'M6 4h3v16H6zM15 4h3v16h-3z',next:'M5 5l10 7-10 7ZM18 5h1v14h-1z',prev:'M19 5 9 12l10 7ZM6 5H5v14h1z',
 loop:'M16 2l4 4-4 4m4-4H8Q3 6 3 12M8 22l-4-4 4-4m-4 4h12q5 0 5-6',
 tempo:'M8 4h7l5 17H3ZM7 15h9m-5 0 9-12',
 cut:'M9 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM8 9l13 11M8 15 21 4',
 x:'M5 5l14 14m0-14L5 19',check:'M4 12l5 5L20 6',
 dots:'M5 12h.2M12 12h.2M19 12h.2'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(['play','prev','next','pause'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(k==='dots'?3:1.75)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
$$('[data-i]').forEach(e=>e.innerHTML=icon(e.dataset.i));
const on=(id,fn)=>$('#'+id).onclick=fn;
const pressed=(id,b)=>$('#'+id).setAttribute('aria-pressed',String(b));
const escapeText=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let toastTimer;
function toast(t){$('#toast').textContent=t;$('#toast').className='show';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').className='',3200)}
const {steps,colors}=Ballet, maxBeats=4096;
function clip(i,len,x,z,flip=false){return{step:steps[i],len,x,z,flip}}
function demo(){
 const make=(name,color,tone,seq,points,right)=>({name,color,tone,clips:seq.map((n,i)=>clip(n,4,...points[i],right!== (i>=4&&i<7))),end:{x:points[0][0],z:points[0][1]}});
 const L=[[.205,.39],[.205,.39],[.27,.55],[.23,.7],[.18,.56],[.19,.3],[.3,.33],[.22,.39]];
 const first={version:1,title:'Jardín de invierno',beats:32,bpm:96,offset:0,audio:null,dancers:[
 make('Alba',0,0,[3,4,6,0,8,2,5,1],[[.5,.75],[.5,.75],[.46,.38],[.5,.3],[.4,.46],[.6,.5],[.5,.75],[.5,.75]],false),
 make('Vera',1,1,[4,2,5,1,6,0,8,3],L,true),
 make('Luna',2,3,[4,2,5,1,6,0,8,3],L.map(([x,z])=>[1-x,z]),false)
 ]};
 // Two contrasting beats before the final phrase.
 for(let d of first.dancers){
  const c=d.clips[3];c.len=2;
  const n=d.clips[4];
  d.clips.splice(4,0,clip(7,2,(c.x+n.x)/2,(c.z+n.z)/2));
 }
 return first
}
function study(){
 const clips=[clip(3,4,.34,.5),clip(4,4,.34,.5),clip(0,2,.34,.5),clip(8,4,.34,.5),clip(6,4,.60,.5)];
 return {version:1,title:'Estudio de movimiento',beats:18,bpm:96,offset:0,audio:null,
  dancers:[{name:'Alba',color:0,tone:0,clips,end:{x:.60,z:.5}}]}
}
// The same editable clips used by the palette, including walk and rest.
function repertoire(){
 const order=[0,1,2,3,4,5,6,7,8,10,9],lengths=[2,3,3,3,3,3,4,2,4,3,2];
 const clips=order.map((step,i)=>clip(step,lengths[i],step===10?.622:.378,.64,false));
 return {version:1,title:'Repertorio clásico',beats:32,bpm:96,offset:0,audio:null,
  dancers:[{name:'Alba',color:0,tone:0,clips,end:{x:.378,z:.64}}]}
}
// A short crossing with two bends and a return via a travelling leap.
function diagonal(){
 const clips=[
  clip(10,2,.266,.29),clip(10,2,.405,.49),clip(10,2,.579,.64),
  clip(4,3,.734,.645),clip(5,3,.734,.645),
  clip(10,2,.734,.645,true),clip(10,2,.616,.53,true),
  clip(8,4,.485,.44,true),clip(6,4,.266,.57,true)
 ];
 return {version:1,title:'En diagonal',beats:24,bpm:96,offset:0,audio:null,
  dancers:[{name:'Alba',color:0,tone:0,clips,end:{x:.266,z:.57}}]}
}
function validCues(cues,offset,duration=86400){
 return Array.isArray(cues)&&cues.every((c,i)=>c&&Number.isInteger(c.b)&&c.b>(i?cues[i-1].b:0)&&c.b<=maxBeats&&Number.isFinite(c.s)&&c.s>(i?cues[i-1].s:offset)&&c.s<duration)
}
// Piecewise-linear mapping between choreography counts and the recording clock.
// Each cue is zero-based in the project and one-based in the UI.
function clockMap(v,inverse=false){
 let b=0,s=0;
 for(const cue of P.cues||[]){
  let t=cue.s-P.offset;
  if(inverse?v<=t:v<=cue.b){
   let ratio=(t-s)/(cue.b-b);
   return inverse?b+(v-s)/ratio:s+(v-b)*ratio
  }
  b=cue.b;s=t
 }
 return inverse?b+(v-s)/sec():s+(v-b)*sec()
}
function valid(p){
 if(!p||p.version!==1||typeof p.title!=='string'||p.title.length>80||!Number.isInteger(p.beats)||p.beats<1||p.beats>maxBeats||!Number.isFinite(p.bpm)||p.bpm<20||p.bpm>300||!Number.isFinite(p.offset)||p.offset<0||p.offset>86400||!(p.audio===null||typeof p.audio==='string')||!Array.isArray(p.dancers)||!p.dancers.length||p.dancers.length>12)return false;
 if(p.cues!==undefined&&(!validCues(p.cues,p.offset)||(!p.audio&&p.cues.length)))return false;
 const pos=c=>c&&[c.x,c.z].every(v=>Number.isFinite(v)&&v>=0&&v<=1);
 return p.dancers.every(d=>typeof d.name==='string'&&d.name.length<=24&&Number.isInteger(d.color)&&colors[d.color]&&Number.isInteger(d.tone)&&d.tone>=0&&d.tone<=3&&pos(d.end)&&Array.isArray(d.clips)&&d.clips.every(c=>pos(c)&&(steps.includes(c.step)||Swans.names.includes(c.step))&&typeof c.flip==='boolean'&&Number.isInteger(c.len)&&c.len>=1)&&d.clips.reduce((a,c)=>a+c.len,0)===p.beats)
}
const key='arabesque-project-1';
// Direct links rehearse an example without overwriting a local
// project. Promote the example to the editor only on the first edit.
const examples=new Map([['cisnes',Swans.example],['estudio',study],['jardin',demo],['repertorio',repertoire],['diagonal',diagonal]]);
const exampleName=typeof location==='undefined'?null:new URLSearchParams(location.search).get('ejemplo');
let linkedExample=examples.has(exampleName);
let P=linkedExample?examples.get(exampleName)():Swans.example();
if(!linkedExample)try{let stored=JSON.parse(localStorage.getItem(key));if(valid(stored))P=stored}catch{}
let selected=0,beat=0,group=false,placement='',grid=true,overhead=false,loop=false,speed=1;
let past=[],future=[],playing=false,drag=null,beatWidth=36;
const dancer=()=>P.dancers[selected],sec=()=>60/P.bpm;
const point=c=>({x:c.x,z:c.z});
const playbackRoutes=new WeakMap();
function at(d,b){
 let start=0,crossing=1;
 for(let i=0;i<d.clips.length;i++){
   let c=d.clips[i];
   if(b<start+c.len||i===d.clips.length-1){
     const route=(playing?playbackRoutes.get(d):Movement.routes(d,i))?.[i];
     return {c,i,start,crossing,route,prev:d.clips[i-1],following:d.clips[i+2]||d.end,
      next:d.clips[i+1]||d.end,t:clamp((b-start)/c.len,0,1)}
   }
   if(c.step==='Changement'&&c.len%2)crossing=-crossing;
   if(!Swans.names.includes(c.step)||Swans.walks(c,d.clips[i+1]||d.end))crossing=1;
   start+=c.len;
 }
}
const current=()=>at(dancer(),beat);
const cygnet=c=>Swans.names.includes(c.step);
const position=info=>cygnet(info.c)?Swans.position(info):Movement.position(info);
function focusBeat(start){
 const {c,next}=at(dancer(),start);
 const span=Swans.walks(c,next)?Movement.plan(c,next).split:1;
 const peak=c.step==='Reverencia'?(next.step||span<1?.52:.94):c.step==='Enlace'?.45:(Math.floor((c.len-1)/2)+.5)/c.len;
 return start+(cygnet(c)?span*peak:Movement.preview(c,next))*c.len
}
function persist(){
 try{
  if(linkedExample){
   const last=localStorage.getItem(key);
   if(last&&valid(JSON.parse(last)))localStorage.setItem(key+'-previous',last)
  }
  localStorage.setItem(key,JSON.stringify(P))
 }catch{toast('Guardado local no disponible. Descarga el proyecto.');return}
 if(linkedExample){
  linkedExample=false;
  try{
   const url=new URL(location.href);url.searchParams.delete('ejemplo');
   history.replaceState(history.state,'',url)
  }catch{}
 }
}
function snapshot(){return JSON.stringify({P,selected,beat})}
function remember(){past.push(snapshot());if(past.length>60)past.shift();future=[]}
function restore(from,to){
 if(!from.length)return;
 stop();to.push(snapshot());({P,selected,beat}=JSON.parse(from.pop()));placement='';render();persist()
}
function edit(fn){stop();placement='';remember();fn();render();persist()}
on('undo',()=>restore(past,future));on('redo',()=>restore(future,past));
// Break at an exact musical count, carrying the interpolated location across the cut.
function divide(d,b){
 if(b>=P.beats)return d.clips.length;
 let info=at(d,b),{i,start,c}=info;
 if(b===start)return i;
 d.clips.splice(i+1,0,{...c,...position(info),len:start+c.len-b});c.len=b-start;
 return i+1
}
function replace(d,a,b,props){
 let i=divide(d,a),j=divide(d,b);
 d.clips.splice(i,j-i,{...d.clips[i],...props,len:b-a})
}
function targets(){return group?P.dancers:[dancer()]}
function choose(step){
 let {c,start}=current();
 edit(()=>{
  targets().forEach(d=>replace(d,start,start+c.len,{step}));
  beat=focusBeat(start)
 })
}
function resizeClip(delta){
 const {c,start}=current(),len=c.len+delta;
 if(len<1||start+len>P.beats)return;
 edit(()=>{
  for(const d of targets()){
   if(delta<0)divide(d,start+len);
   replace(d,start,start+len,{step:c.step,flip:c.flip})
  }
  beat=focusBeat(start);
 })
}
on('less',()=>resizeClip(-1));on('more',()=>resizeClip(1));
on('mirror',()=>{let {start,c}=current(),flip=!c.flip;edit(()=>{for(let d of targets()){
 const i=divide(d,start),j=divide(d,start+c.len);for(let n=i;n<j;n++)d.clips[n].flip=flip
}beat=focusBeat(start)})});
on('group',()=>{group=!group;pressed('group',group);selectBlocks();toast(group?'Editarás los mismos tiempos en todas las pistas.':'Edición individual')});
on('rest',()=>choose('Pausa'));
on('walk',()=>{
 choose('Caminar');
 const {c,next}=current();
 if(!Movement.plan(c,next).count){
   view(true);place('end');toast('Arrastra el círculo hasta el destino y pulsa ✓.')
 }
});
on('split',()=>{let b=Math.floor(beat+1e-6);if(b<=current().start||b>=P.beats)return;edit(()=>{targets().forEach(d=>divide(d,b));beat=b})});
function extend(count){
 if(P.beats+count>maxBeats)return;
 for(let d of P.dancers)for(let k=0;k<count;k+=4)d.clips.push(clip(9,Math.min(4,count-k),d.end.x,d.end.z));
 P.beats+=count
}
on('extend',()=>{let b=P.beats;edit(()=>{extend(8);beat=b});reveal()});
function select(i){stop();selected=i;placement='';refresh()}
function seek(b,follow=false){beat=clamp(b,0,P.beats);refresh();if(follow)reveal()}
function jump(b){stop();placement='';seek(b,true)}
on('rewind',()=>jump(0));
on('prev',()=>jump(Math.ceil(beat-.0001)-1));
on('next',()=>jump(Math.floor(beat+.0001)+1));
function time(s){let n=Math.floor(s+.00001);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
let swanLibrary=P.score==='cygnets';
function paintSteps(){
 $('.steps').replaceChildren();
 pressed('classic',!swanLibrary);pressed('cygnets',swanLibrary);
 const list=swanLibrary?[...Swans.names,'Plié','Relevé','Sauté']:steps.slice(0,9);
 for(let step of list){
  const el=document.createElement('button');el.className='step';el.dataset.name=step;el.innerHTML='<canvas aria-hidden="true"></canvas>'+step;el.onclick=()=>choose(step);el.title='Usar '+step+' en el bloque seleccionado';
  $('.steps').append(el)
 }
}
function library(swan){
 swanLibrary=swan;paintSteps();resizeSteps();selectBlocks()
}
on('classic',()=>library(false));on('cygnets',()=>library(true));
function resizeSteps(){
 $$('.step canvas').forEach(el=>{
  const name=el.parentElement.dataset.name,isSwan=cygnet({step:name});
  const w=el.width=el.clientWidth*2,h=el.height=el.clientHeight*2;
  if(!w||!h)return;
  const c={step:name,len:4,x:.5,z:.5,flip:false};
  const t=isSwan?(name==='Reverencia'?1:name==='Enlace'?.30:.125):name==='Plié'?.60:.5;
  const info={c,i:0,next:{x:.5,z:.5},start:0,t};
  const frame=isSwan?Swans.frame(info,()=>({x:0,y:0,s:1})):null;
  const rig=Rig.frame(info,frame),tilt=.155;
  const az=name==='Pirouette'?Math.PI+.54:0;
  // Bound the actual projected gesture, including the tutu and head.
  const points=[...rig.arms.flatMap(a=>a.joints),...rig.legs.flatMap(l=>[l.knee,l.toe,l.ankle])];
  const xx=p=>Rig.dot(p,Rig.right(az)),yy=p=>p[1]*Math.cos(tilt)-Rig.dot(p,Rig.forward(az))*Math.sin(tilt);
  const x0=Math.min(xx(rig.pelvis)-52,...points.map(xx))-6,x1=Math.max(xx(rig.pelvis)+52,...points.map(xx))+6;
  const y0=Math.min(...points.map(yy))-6,y1=Math.max(yy(rig.head)+30,...points.map(yy))+6;
  const s=.96*Math.min(h/(y1-y0),w/(x1-x0));
  Portrait.draw(el.getContext('2d'),w/2-s*(x1+x0)/2,h/2+s*(y0+y1)/2,s,rig,{swan:isSwan,color:0,tone:0},az,tilt)
 })
}
function makeTracks(){
 let names='<div class="beats">Tiempos</div>', sheet='<div id="ruler" title="Arrastra para recorrer los tiempos">';
 const marked=new Map((P.cues||[]).map(c=>[c.b+1,c.s]));
 for(let k=1;k<=P.beats;k++)sheet+=(marked.has(k)?'<span class="cue" title="'+marked.get(k)+' s">':'<span>')+k+'</span>';
 sheet+='</div>';let marks='';
 P.dancers.forEach((d,i)=>{
   let pal=colors[d.color],name=escapeText(d.name);
   names+='<div class="name"><button data-person="'+i+'"><b class="dot" style="--dot:'+pal[3]+'"></b><strong>'+name+'</strong></button><button data-options="'+i+'" title="Editar '+name+'" aria-label="Editar '+name+'">'+icon('dots')+'</button></div>';
   marks+='<button class="tag" data-person="'+i+'" style="--dot:'+pal[3]+'"><b class="dot"></b><span>'+name+'</span></button>';
   sheet+='<div class="track" style="--line:'+pal[1]+';--fill:'+pal[4]+';--text:'+pal[5]+'">';
   let a=0;
   for(let c of d.clips){
    let label=c.step+' · '+d.name+' · '+(a+1)+'–'+(a+c.len);
    sheet+='<button class="block'+(c.step==='Pausa'?' empty':'')+'" data-a="'+a+'" data-d="'+i+'" title="'+escapeText(label)+'" style="left:calc('+100*a/P.beats+'% + 2px);width:calc('+100*c.len/P.beats+'% - 4px)">'+c.step+'</button>';a+=c.len
   }
   sheet+='</div>'
 });
 $('#names').innerHTML=names;$('#sheet').innerHTML=sheet+'<div id="needle"></div>';$('#marks').innerHTML=marks;
 $$('[data-person]').forEach(e=>e.onclick=()=>select(+e.dataset.person));
 $$('[data-options]').forEach(e=>e.onclick=()=>personDialog(+e.dataset.options));
 $('#sheet').onclick=e=>{let b=e.target.closest('.block');if(b){let a=+b.dataset.a;selected=+b.dataset.d;let c=at(dancer(),a).c;jump(c.step==='Pausa'?a:focusBeat(a))}};
 $('#ruler').onpointerdown=e=>{
  stop();placement='';let el=e.currentTarget;el.setPointerCapture(e.pointerId);
  let move=e=>{let r=el.getBoundingClientRect();seek(clamp((e.clientX-r.left)/r.width*P.beats,0,P.beats))};
  el.onpointermove=move;el.onpointerup=el.onpointercancel=()=>{el.onpointermove=null};move(e)
 };
 sizeTracks();
}
function sizeTracks(){
 beatWidth=Math.max(29,$('#scroller').clientWidth/P.beats);
 $('#sheet').style.width=(beatWidth*P.beats)+'px';$('#sheet').style.setProperty('--beat',beatWidth+'px');$('#sheet').style.setProperty('--bar',beatWidth*4+'px')
}
function reveal(){
 const s=$('#scroller'),x=beatWidth*beat;
 if(x>s.scrollLeft+s.clientWidth-3||x<s.scrollLeft)s.scrollLeft=Math.max(0,x-(playing?20:s.clientWidth*.4))
}
let lastBlock='';
function selectBlocks(){
 let {start,c}=current();
 $$('.track').forEach((track,i)=>{
  for(let b of track.children){
   let a=+b.dataset.a;
   b.classList.toggle('chosen',group?(a<start+c.len&&(b.nextElementSibling?+b.nextElementSibling.dataset.a:P.beats)>start):(i===selected&&a===start))
  }
 });
 $$('.name').forEach((el,i)=>el.classList.toggle('chosen',selected===i));
 $$('.tag').forEach((el,i)=>el.classList.toggle('chosen',selected===i));
 $$('.step').forEach((el,i)=>el.setAttribute('aria-pressed',el.dataset.name===c.step));
 $('#dur').textContent=c.len+' t';$('#dur').title=c.len+' tiempos';pressed('mirror',c.flip);
 $('#less').disabled=c.len<=1;$('#more').disabled=start+c.len>=P.beats;
 lastBlock=selected+':'+start
}
function refresh(){
 let a=current().start;
 if(!playing||lastBlock!==selected+':'+a)selectBlocks();
 $('#split').disabled=Math.floor(beat+1e-6)<=a||beat>=P.beats;
 $('#now').textContent=time(clockMap(beat));$('#needle').style.left=clamp(beat*beatWidth,3,beatWidth*P.beats-3)+'px';
 $('#place').hidden=!!placement;$('#movebar').hidden=!placement;
 $('#atStart').classList.toggle('active',placement==='start');$('#atEnd').classList.toggle('active',placement==='end');
 drawScene()
}
function render(){
 $('#project span').textContent=P.title;$('#song').textContent=P.audio||(P.score==='cygnets'?Swans.music:'Piano de ensayo');$('#tempo span').textContent=P.bpm+' BPM';$('#end').textContent=time(clockMap(P.beats));
 $('#undo').disabled=!past.length;$('#redo').disabled=!future.length;
 $('#extend').disabled=P.beats>maxBeats-8;$('#add').disabled=P.dancers.length>=12;
 makeTracks();if(W&&H)background();refresh()
}
// Stage projection. Positions are stored on the floor, independently of screen size.
const scene=$('#scene'),ctx=scene.getContext('2d'),bg=document.createElement('canvas');
let W=0,H=0,dpr=1,hits=[],solo=false,azimuth=0;
// Use more of the phone screen for the compact quartet. Keep the
// stage coordinate system fixed for editing, including pointer drags.
const closeQuartet=()=>P.score==='cygnets'&&P.dancers.length===4&&P.dancers.every(d=>d.swan);
let stageWidth=875;
function fitStage(){
 const one=P.dancers.length===1;
 stageWidth=one?376:658;
 for(const d of P.dancers)for(const p of [...d.clips,d.end]){
   stageWidth=Math.max(stageWidth,2*(760*Math.abs(p.x-.5)+(one?141:65)))
 }
}
const scale3D=()=>closeQuartet()?Math.min(H*.00267,W/stageWidth):Math.min(H*.00246,W/(P.dancers.length===1?stageWidth:875));
const pitch3D=.304;
function resizeStage(){
 W=scene.clientWidth;H=scene.clientHeight;dpr=Math.min(2,window.devicePixelRatio||1);
 scene.width=bg.width=Math.round(W*dpr);scene.height=bg.height=Math.round(H*dpr);
 ctx.setTransform(dpr,0,0,dpr,0,0);background();drawScene()
}
function project({x,z}){
 if(overhead)return {x:28+x*(W-56),y:70+z*(H-136),s:scale3D()};
 const s=scale3D();
 return {x:W/2+(x-.5)*760*s,y:H*.748+(z-.5)*380*s*Math.sin(pitch3D),s}
}
function unproject(x,y){
 const s=scale3D();
 return {z:clamp(overhead?(y-70)/(H-136):.5+(y-H*.748)/(380*s*Math.sin(pitch3D)),0,1),
  x:clamp(overhead?(x-28)/(W-56):.5+(x-W/2)/(760*s),.02,.98)}
}
function background(){
 if(closeQuartet()||P.dancers.length===1)fitStage();
 const g=bg.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
 const fill=(c,x=0,y=0,w=W,h=H)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const linear=(y,z,cs)=>{let b=g.createLinearGradient(0,y,0,z);cs.forEach(([a,c])=>b.addColorStop(a,c));return b};
 const glow=(x,y,w,h,c)=>{
  g.save();g.translate(x,y);g.scale(w,h);let b=g.createRadialGradient(0,0,0,0,0,1);b.addColorStop(0,c);b.addColorStop(1,'#968aff00');fill(b,-1,-1,2,2);g.restore()
 };
 let seed=812;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const line=(x,y,a,b,c,w=.8)=>{g.beginPath();g.strokeStyle=c;g.lineWidth=w;g.moveTo(x,y);g.lineTo(a,b);g.stroke()};
 const horizon=.565*H;
 fill(linear(0,horizon,[[0,'#16122e'],[.65,'#35275c'],[1,'#64548a']]));
 glow(W*.5,H*.39,W*.6,H*.66,'#9075c05c');
 for(let i=0;i<42;i++){
  const x=i*W/42,w=W/42;
  let b=g.createLinearGradient(x,0,x+w,0);b.addColorStop(0,'#160d3200');b.addColorStop(.4,'#1d103b'+(12+~~(random()*19)).toString(16).padStart(2,'0'));b.addColorStop(1,'#160d3200');fill(b,x,0,w,horizon)
 }
 fill(linear(horizon,H,[[0,'#4e4374'],[.36,'#504576'],[1,'#211d3c']]),0,horizon);
 glow(W*.5,horizon,W*.56,H*.14,'#dbcaff54');
 for(let i=-48;i<=48;i++)line(W*(.5+i*.026),horizon,W*(.5+i*.067),H,random()<.16?'#1f18381a':'#dac8ff0a');
 for(let i=0;i<=26;i++){let y=horizon+(H-horizon)*(i/26)**1.6;line(0,y,W,y,'#e1ccff0b')}
 if(grid&&!overhead&&!solo){
  for(let i=-12;i<=12;i++)line(W*(.5+i*.057),horizon,W*(.5+i*.14),H,'#f3edff32');
  for(let i=0;i<=7;i++){let y=horizon+(H-horizon)*((Math.exp(i/6)-1)/2.21);line(0,y,W,y,'#f5eeff38')}
 }
 // Soft-edged light shafts and their pools.
 for(let [source,foot,y,w,c] of [[.08,.24,.715,.21,'#dfceff'],[.92,.76,.715,.21,'#d7caff'],[.50,.5,.801,.245,'#ffe7ff']]){
   const f=y*H;
   for(let j=0;j<16;j++){
    const u=j/16,top=W*(.013+.063*u),end=W*w*(.26+u*.88);
    let b=g.createLinearGradient(0,0,0,f);b.addColorStop(0,c+'09');b.addColorStop(.6,c+'05');b.addColorStop(1,c+'00');
    g.fillStyle=b;g.beginPath();g.moveTo(source*W-top,-1);g.lineTo(source*W+top,-1);g.lineTo(foot*W+end,f);g.lineTo(foot*W-end,f);g.fill()
   }
   glow(foot*W,f,W*w*1.1,H*.127,'#f6e8ff68');glow(foot*W,f,W*w*.76,H*.071,'#ffecff42');
   glow(source*W,-H*.08,W*.19,H*.33,'#f8e4ff52')
 }
 for(let i=0;i<230;i++){
  let x=random()*W,y=random()*horizon,r=random()**3*1.15+.18;
  g.fillStyle='rgba(255,244,234,'+(.08+random()*.42)+')';g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
 }
 const vignette=g.createLinearGradient(0,0,W,0);for(let [n,c] of [[0,'#0e092894'],[.25,'#1a113000'],[.75,'#1a113000'],[1,'#0e092894']])vignette.addColorStop(n,c);fill(vignette);
 if(!solo&&P.dancers.some(d=>d.swan)){
  fill('#0c347451');
  const radius=Math.min((closeQuartet()?.062:.078)*H,.045*W);
  const x=W*.5,y=H*(closeQuartet()?(H>W*.60?.19:.115):(W<540?.245:.145));
  glow(x,y,radius*3.6,radius*3.6,'#a8dcff8c');
  g.beginPath();g.arc(x,y,radius,0,Math.PI*2);
  g.fillStyle=linear(y-radius,y+radius,[[0,'#ffffff'],[1,'#bcd9ff']]);g.fill();
  for(let i=0;i<60;i++){
    const row=horizon+random()*H*.19,w=random()*W*.057;
    const start=x+(random()-.5)*W*.13;
    line(start-w,row,start+w,row,'#c7e5ff26',.8+random())
  }
 }
 if(overhead){
  fill('#1d1838ec');fill('#544975',28,70,W-56,H-136);
  for(let i=0;i<=12;i++)if(grid||i===0||i===12){
    let x=28+(W-56)*i/12,y=70+(H-136)*i/12;
    line(x,70,x,H-66,'#eee8ff40');line(28,y,W-28,y,'#eee8ff40')
  }
  g.font='bold 12px DM';g.textAlign='center';g.fillStyle='#cec8ec';g.fillText('PÚBLICO',W/2,H-33)
 }
}
function drawScene(){
 if(!W||!H)return;
 ctx.drawImage(bg,0,0,W,H);
 const tags=$$('.tag');
 hits=P.dancers.map((d,i)=>{
   let info=at(d,beat);
   if(placement){
    const focus=current();
    const targetTime=focus.start+(placement==='end'?focus.c.len:0);
    info=i===selected?{...focus,t:placement==='end'?1:0}:at(d,targetTime)
   }
   let pos=!overhead&&cygnet(info.c)?Swans.frame(info,project):project(position(info));
   if(pos.body&&d.swan)pos.body.white=true;
   return {...pos,i,d,info}
 }).sort((a,b)=>a.y-b.y||Number(a.i===selected)-Number(b.i===selected));
 Swans.link(hits);
 if(solo){
   hits=hits.filter(h=>h.i===selected);
   const h=hits[0],root=Rig.world(position(h.info)),angle=azimuth*Math.PI/180;
   h.x=W/2;h.y=H-47;h.s=Math.max(.15,Math.min((H-88)/267,W/285));
   if(grid){
    const map=(x,z)=>{const p=[x-root[0],0,z-root[2]];
     return [h.x+Rig.dot(p,Rig.right(angle))*h.s,h.y+Rig.dot(p,Rig.forward(angle))*h.s*Math.sin(.165)]};
    ctx.save();ctx.beginPath();ctx.rect(0,H*.565,W,H);ctx.clip();
    ctx.strokeStyle='#edddff2f';ctx.lineWidth=1;
    ctx.beginPath();
    for(let i=-20;i<=20;i++){
     ctx.moveTo(...map(i*50,-1200));ctx.lineTo(...map(i*50,1200));
     ctx.moveTo(...map(-1200,i*50));ctx.lineTo(...map(1200,i*50))
    }
    ctx.stroke();ctx.restore()
   }
 }
 for(const tag of tags)tag.hidden=solo;
 $('#place').hidden=solo||!!placement;

 if(placement||overhead)P.dancers.forEach((d,i)=>{
   if(!overhead&&i!==selected)return;
   let info=at(d,beat),a=project(info.c),b=project(info.next);
   ctx.save();ctx.strokeStyle=colors[d.color][2];ctx.setLineDash([5,4]);ctx.lineWidth=1.6;
   ctx.beginPath();ctx.moveTo(a.x,a.y);
   if(info.route){
    for(let n=1;n<=24;n++){
     const p=project(position({...info,t:n/24}));ctx.lineTo(p.x,p.y)
    }
   }else ctx.lineTo(b.x,b.y);
   ctx.stroke();ctx.setLineDash([]);
   ctx.beginPath();ctx.arc(placement==='end'?a.x:b.x,placement==='end'?a.y:b.y,5,0,Math.PI*2);ctx.stroke();ctx.restore()
 });
 const linked=[];
 const performance=playing&&!overhead&&!placement;
 for(let {x,y,s,i,d,info,body} of hits){
  let pal=colors[d.color],active=selected===i;
  const ellipse=(rx,ry,c,style='fill')=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx[style+'Style']=c;ctx[style]()};
  ctx.save();
  if(overhead){
   let r=W>570?17:11;
   ellipse(r,r,pal[3]);if(active){ctx.lineWidth=2;ellipse(r+4,r+4,'#fff','stroke')}
   ctx.font='bold 14px DM';ctx.fillStyle='#27213f';ctx.textAlign='center';ctx.fillText(String(i+1),x,y+5)
  }else{
   const rig=Rig.frame(info,{body});
   const angle=solo?azimuth*Math.PI/180:0,tilt=solo?.165:pitch3D;
   ctx.save();ctx.globalAlpha*=1-Math.min(.76,rig.rise/55);
   for(let j=1;j<=14;j++)ellipse(s*(12+j*2.7),s*(1+j*.36),'#140d2d0b');
   for(const leg of rig.legs){
    if(leg.toe[1]>.6)continue;
    ctx.fillStyle='#160f3366';ctx.beginPath();
    ctx.ellipse(x+s*Rig.dot(leg.toe,Rig.right(angle)),y+s*Math.sin(tilt)*Rig.dot(leg.toe,Rig.forward(angle)),s*8,s*1.6,0,0,Math.PI*2);ctx.fill()
   }
   ctx.restore();
   if(active&&!performance){
    ctx.shadowColor=pal[3];ctx.shadowBlur=10;
    ellipse(47*s,9*s,pal[3]+'36');ctx.lineWidth=1.65;ellipse(47*s,9*s,pal[2],'stroke');ctx.shadowBlur=0
   }
   if(!solo&&P.dancers.length<=6){
    ctx.save();ctx.translate(x,y);ctx.scale(1,-.68);ctx.globalAlpha=.085;
    Portrait.draw(ctx,0,0,s,rig,d,angle,-tilt,true);ctx.restore()
   }
   const defer=!solo&&rig.kind==='cygnet'&&(body.left||body.right);
   if(defer)linked.push({x,y,s,rig,d});
   Portrait.draw(ctx,x,y,s,rig,d,angle,tilt,false,defer?1:0)
  }
  ctx.restore();
  let label=tags[i];if(label){
   label.style.left=clamp(x,39,W-39)+'px';
   label.style.top=Math.min(H-29,y+(overhead?(W>570?24:17):Math.max(7,s*14)))+'px';
   label.classList.toggle('compact',W<510&&!!d.swan);
   label.hidden=solo||performance||!!placement&&W<600
  }
 }
 if(linked.length)Portrait.finish(ctx,linked,pitch3D)
}
function orbit(value){
 azimuth=Math.round(clamp(value,-180,180));$('#angle').value=azimuth;$('#degrees').textContent=azimuth+'°';drawScene()
}
$('#angle').oninput=e=>orbit(+e.target.value);
scene.onpointerdown=e=>{
 if(solo){scene.setPointerCapture(e.pointerId);drag={orbit:true,azimuth,x:e.clientX};return}

 const r=scene.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 const hit=hits.slice().reverse().filter(h=>Math.abs(x-h.x)<(overhead?25:Math.max(27,h.s*67))&&y>=h.y-(overhead?24:h.s*250)&&y<=h.y+16)
   .sort((a,b)=>Math.abs(x-a.x)-Math.abs(x-b.x))[0];
 if(!hit)return;
 stop();if(selected!==hit.i){placement='';selected=hit.i}
 scene.setPointerCapture(e.pointerId);
 drag={x,y,ox:hit.x,oy:hit.y,moved:false};refresh()
};
scene.onpointermove=e=>{
 if(solo){if(drag?.orbit)orbit(drag.azimuth+(drag.x-e.clientX)*300/W);return}

 const r=scene.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 if(!drag){scene.style.cursor=hits.some(h=>Math.abs(x-h.x)<(overhead?25:Math.max(26,h.s*65))&&Math.abs(y-h.y+(overhead?0:h.s*101))<(overhead?25:h.s*130))?'grab':'default';return}
 let dx=x-drag.x,dy=y-drag.y;
 if(!drag.moved){
  if(Math.hypot(dx,dy)<4)return;
  remember();drag.moved=true;if(!placement)placement='start';
  let pos=project(placement==='end'?current().next:current().c);drag.ox=pos.x;drag.oy=pos.y
 }
 const info=current(),target=placement==='end'?info.next:info.c;
 Object.assign(target,unproject(drag.ox+dx,drag.oy+dy));scene.style.cursor='grabbing';refresh()
};
scene.onpointerup=scene.onpointercancel=()=>{if(drag?.moved){persist();if(closeQuartet()||P.dancers.length===1){background();drawScene()}$('#undo').disabled=false;$('#redo').disabled=true}drag=null;scene.style.cursor='grab'};
function place(where){if(solo&&where)view(false);stop();placement=where;refresh()}
on('place',()=>{place('start');toast('Arrastra la figura para fijar el inicio y luego el final del paso.')});
on('atStart',()=>place('start'));on('atEnd',()=>place('end'));on('finish',()=>{
 const {c,next,start,route}=current(),r=Movement.plan(c,next);
 if(cygnet(c)){place('');return}
 place('');
 if(!r.count){
   if(c.step==='Caminar')toast('El inicio y el final coinciden. Mueve la posición final para caminar.');
   return
 }
 const a=start+c.len*(r.jump?0:r.split);
 const elapsed=clockMap(a+c.len*r.fraction)-clockMap(a);
 const count=route?route.p.until-route.p.q:r.count;
 if(count>4.5*elapsed)toast('Recorrido muy rápido. Amplía la duración del bloque o acerca el destino.')
});
function view(top,detail=false){
 solo=detail;drag=null;if(solo){placement='';$('#movebar').hidden=true}
 $('#orbit').hidden=!solo;
 $('#solo').classList.toggle('active',solo);pressed('solo',solo);
 overhead=top;$('#front').classList.toggle('active',!top&&!solo);$('#over').classList.toggle('active',top);background();drawScene()}
on('solo',()=>view(false,true));on('front',()=>view(false));on('over',()=>view(true));on('grid',()=>{grid=!grid;pressed('grid',grid);background();drawScene()});
on('full',()=>{let b=document.body.classList.toggle('wide');$('#full').innerHTML=icon(b?'shrink':'full');$('#full').title=b?'Volver al editor':'Ampliar escenario';window.scrollTo(0,0)});
// The audio clock drives both the animated figures and the playhead.
let audio,source,origin,initialBeat,raf,preview=null,uploaded=null,fileName='',piano,pianoKey='';
function engine(){
 if(!audio)audio=new AudioContext();
 if(audio.state==='suspended')audio.resume();
 return audio
}
function pianoTrack(){
 if(P.score==='cygnets')return Swans.score(audio,P.bpm);
 const id=P.bpm+'|'+Math.min(32,P.beats);
 if(id===pianoKey&&piano)return piano;
 const rate=24000,n=Math.min(P.beats,32),length=Math.round(n*sec()*rate);
 const buffer=audio.createBuffer(1,length,rate),out=buffer.getChannelData(0);
 // Original eight-bar piano study, with a bass pulse and broken chords.
 const chords=[[50,57,62,65],[46,53,58,62],[48,55,60,64],[45,52,57,61],[50,57,62,65],[43,50,58,62],[45,52,57,64],[50,57,62,65]];
 const melody=[69,74,77,76,74,72,70,69,67,72,76,79,76,73,69,64,65,69,74,77,79,77,74,70,69,73,76,81,77,76,74,69];
 const notes=new Map();
 function note(m,b,vol){
   let data=notes.get(m);
   if(!data){
    let f=440*2**((m-69)/12);data=new Float32Array(rate*2.6);
    for(let i=0;i<data.length;i++){
     let t=i/rate,x=Math.PI*2*f*t;
     data[i]=Math.min(1,t*185)*Math.exp(-t*(1.55+f*.0015))*(.62*Math.sin(x)+.26*Math.sin(x*1.0015)+Math.exp(-t*3)*(.32*Math.sin(2.001*x)+.13*Math.sin(3.003*x)+.05*Math.sin(5.007*x)))
    }
    notes.set(m,data)
   }
   let start=Math.round(b*sec()*rate);
   for(let j=0;j<data.length;j++)out[(j+start)%length]+=vol*data[j]
 }
 for(let i=0;i<n;i++){
   let c=chords[Math.floor(i/4)];
   note(melody[i],i,.17);note(c[[0,2,1,2][i%4]],i,i%4===0?.19:.115);
   note(c[i%2===0?1:3],i+.5,.085)
 }
 pianoKey=id;piano=buffer;return buffer
}
const musicReady=()=>!P.audio||!!uploaded&&fileName===P.audio;
function stop(){
 playing=false;cancelAnimationFrame(raf);
 if(source){try{source.stop()}catch{}source.disconnect();source=null}
 $('#play').title='Reproducir (espacio)';$('#play').innerHTML=icon('play');$('#play').setAttribute('aria-label','Reproducir')
}
function play(){
 placement='';
 if(beat>=P.beats-.0001)beat=0;
 try{
  engine();
  if(!musicReady())toast('Ensayo sin sonido. Vuelve a cargar «'+P.audio+'» en Música.');
  const buffer=musicReady()?(P.audio?uploaded:pianoTrack()):null;
  for(const d of P.dancers)playbackRoutes.set(d,Movement.routes(d));
  initialBeat=beat;origin=audio.currentTime+.035;
  if(buffer){
   let offset=P.audio?P.offset+clockMap(beat):(beat*sec())%buffer.duration;
   if(!P.audio||offset<buffer.duration){
    source=audio.createBufferSource();source.buffer=buffer;source.loop=!P.audio;source.playbackRate.value=speed;source.connect(audio.destination);source.start(origin,offset)
   }else toast('El audio termina antes de este tiempo.')
  }
  playing=true;$('#play').title='Pausar (espacio)';$('#play').innerHTML=icon('pause');$('#play').setAttribute('aria-label','Pausar');frame()
 }catch(e){stop();toast('No se pudo iniciar el audio. Comprueba los permisos del navegador.')}
}
function frame(){
 if(!playing)return;
 beat=Math.min(P.beats,clockMap(clockMap(initialBeat)+Math.max(0,audio.currentTime-origin)*speed,true));
 refresh();reveal();
 if(beat>=P.beats){stop();if(loop){beat=0;play()}else drawScene();return}
 raf=requestAnimationFrame(frame)
}
function toggle(){if(playing){stop();refresh()}else play()}
on('play',toggle);
on('loop',()=>{loop=!loop;pressed('loop',loop)});
on('speed',()=>{let resume=playing;stop();speed=speed===1?.75:speed===.75?.5:speed===.5?.25:1;$('#speed').textContent=String(speed).replace('.',',')+'×';$('#speed').classList.toggle('slow',speed!==1);if(resume)play()});
const dlg=$('#dlg');
function modal(title,html){
 stop();$('#modalTitle').textContent=title;$('#content').innerHTML=html;if(!dlg.open)dlg.showModal()
}
on('close',()=>dlg.close());dlg.onclose=()=>{endPreview();draft=null;$('#content').replaceChildren()};
dlg.addEventListener('click',e=>{if(e.target===dlg){let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}});
function endPreview(){
 if(preview){try{preview.src.stop()}catch{}preview.src.disconnect();cancelAnimationFrame(preview.raf);preview=null}
 if($('#audition'))$('#audition').textContent='Escuchar'
}
let draft=null;
function musicDialog(reset=true){
 if(reset)draft={score:P.score,name:P.audio,buffer:P.audio&&musicReady()?uploaded:null,bpm:P.bpm,offset:P.offset,cues:[...(P.cues||[])]};
 endPreview();
 modal('Música y sincronización',
 '<div class="toolbar"><button id="loadTrack">'+icon('note')+' Cargar audio</button><button id="defaultTrack">Piano</button><button id="swanTrack">Cisnes</button></div>'+
 '<div class="hint" id="fileStatus"></div>'+
 '<div class="fields"><label>Tempo (BPM)<input id="bpm" type="number" min="20" max="300" step="0.1" value="'+draft.bpm+'"></label><button class="secondary" id="tap">Marcar el pulso</button></div>'+
 '<div id="audioSettings" '+(draft.buffer?'':'hidden')+'><label>Primer tiempo (segundos)<input id="offset" type="number" min="0" step="0.01" value="'+draft.offset+'"></label>'+
 '<input aria-label="Inicio de la música" id="startSlider" type="range" min="0" max="'+(draft.buffer?.duration||1)+'" step=".01" value="'+draft.offset+'">'+
 '<div class="toolbar"><button id="audition">Escuchar</button><button id="pin">Marcar inicio</button><span id="clock" class="hint"></span></div></div>'+
 '<details id="cuePanel" '+(draft.buffer?'':'hidden')+'><summary>Sincronizar tiempos concretos</summary>'+
 '<p class="hint">Indica en qué segundo de la canción debe empezar cada tiempo. El ritmo se ajustará entre las marcas y seguirá con los BPM indicados tras la última.</p>'+
 '<div class="fields"><label>Tiempo<input id="cueBeat" type="number" min="2" max="4097" value="'+clamp(Math.round(beat)+1,2,4097)+'"></label><label>Segundo<input id="cueTime" type="number" step=".01" min="0"></label><button class="secondary" id="cueAdd">Añadir</button></div>'+
 '<div class="toolbar"><button id="atSound">Tomar al escuchar</button><button id="jumpSound">Oír desde aquí</button></div><div id="cueList"></div></details>'+
 '<p class="hint" id="musicHelp"></p><label id="fitBox" '+(draft.buffer?'style="display:flex;align-items:center;font-weight:400"':'hidden')+'><input id="fit" type="checkbox" '+(draft.name!==P.audio?'checked':'')+'> Ampliar la coreografía hasta el final de la canción</label>'+
 '<div class="buttons"><button class="primary" id="applyMusic">Aplicar</button></div>');
 $('#fileStatus').textContent=draft.name?(draft.buffer?draft.name+' · '+time(draft.buffer.duration):'Vuelve a cargar '+draft.name):draft.score==='cygnets'?'P. I. Chaikovski · Danza de los pequeños cisnes · adaptación instrumental':'Piano de ensayo · composición original';
 $('#musicHelp').textContent=draft.buffer?'Pulsa varias veces al ritmo de la canción para estimar el tempo. «Marcar inicio» fija el primer tiempo mientras escuchas. El audio se queda en tu dispositivo.':'Indica el tempo o pulsa varias veces al ritmo que quieras. La cuadrícula usa un tempo constante.';
 on('loadTrack',()=>$('#soundFile').click());
 on('swanTrack',()=>{draft={name:null,score:'cygnets',buffer:null,bpm:100,offset:0,cues:[]};musicDialog(false)});
 on('defaultTrack',()=>{draft={name:null,buffer:null,bpm:+$('#bpm').value,offset:0,cues:[]};musicDialog(false)});
 let taps=[];
 on('tap',()=>{
  let t=performance.now();if(t-taps.at(-1)>3200)taps=[];
  taps.push(t);if(taps.length>12)taps.shift();
  if(taps.length>1)$('#bpm').value=clamp(Math.round(600000*(taps.length-1)/(t-taps[0]))/10,20,300);
  $('#tap').textContent='Pulso · '+taps.length
 });
 const setOffset=v=>{$('#offset').value=$('#startSlider').value=clamp(v,0,(draft.buffer?.duration||1)-.01).toFixed(2)};
 $('#offset').oninput=()=>{endPreview();$('#startSlider').value=$('#offset').value};
 $('#startSlider').oninput=e=>{endPreview();setOffset(+e.target.value)};
 on('pin',()=>{if(preview){setOffset(audio.currentTime-preview.t);endPreview()}else $('#clock').textContent='Pulsa Escuchar'});
 on('audition',()=>audition(+$('#offset').value));
 function audition(start){
  if(preview)return endPreview();
  engine();const src=audio.createBufferSource();src.buffer=draft.buffer;src.connect(audio.destination);
  let a=clamp(start,0,src.buffer.duration-.01);preview={src,t:audio.currentTime-a};src.start(0,a);
  $('#audition').textContent='Parar';
  const tick=()=>{if(preview?.src!==src)return;$('#clock').textContent=(audio.currentTime-preview.t).toFixed(2)+' s';preview.raf=requestAnimationFrame(tick)};
  tick();src.onended=()=>{if(preview?.src===src)endPreview()}
 }
 function listCues(){
  $('#cueList').innerHTML=draft.cues.map((c,i)=>'<div class="fields"><span>Tiempo '+(c.b+1)+' · '+c.s.toFixed(2)+' s</span><button aria-label="Quitar marca" data-cue="'+i+'">'+icon('x')+'</button></div>').join('');
  $$('[data-cue]').forEach(e=>e.onclick=()=>{draft.cues.splice(+e.dataset.cue,1);listCues()})
 }
 listCues();
 on('atSound',()=>{if(preview){$('#cueTime').value=(audio.currentTime-preview.t).toFixed(2);endPreview()}else $('#clock').textContent='Pulsa Escuchar'});
 on('jumpSound',()=>{endPreview();audition(+$('#cueTime').value)});
 on('cueAdd',()=>{
  let b=+$('#cueBeat').value-1,s=+$('#cueTime').value;
  let cues=[...draft.cues.filter(c=>c.b!==b),{b,s}].sort((a,b)=>a.b-b.b);
  if(!validCues(cues,+$('#offset').value,draft.buffer.duration)){$('#musicHelp').textContent='Comprueba que los tiempos y segundos sean crecientes y estén dentro del audio.';return}
  draft.cues=cues;listCues();$('#musicHelp').textContent='Marca añadida. Pulsa Aplicar para guardar.';$('#cueBeat').value=b+9;$('#cueTime').value=''
 });
 on('applyMusic',()=>{
  let bpm=+$('#bpm').value,offset=draft.name?+$('#offset').value:0;
  if(bpm<20||bpm>300||offset<0||offset>86400||draft.buffer&&offset>=draft.buffer.duration){$('#musicHelp').textContent='Usa un tempo de 20 a 300 BPM y un inicio dentro del audio.';return}
  if(!validCues(draft.cues,offset,draft.buffer?.duration)){$('#musicHelp').textContent='Revisa el orden de las marcas y el primer tiempo.';return}
  const fit=$('#fit').checked;
  if(draft.buffer){uploaded=draft.buffer;fileName=draft.name}
  dlg.close();
  edit(()=>{
    P.bpm=Math.round(bpm*10)/10;P.offset=offset;P.audio=draft.name;P.score=draft.score;P.cues=draft.cues;beat=0;
    if(draft.buffer&&fit){
     let n=Math.ceil(clockMap(uploaded.duration-offset,true));
     if(n>maxBeats)toast('La pista se ha limitado a '+maxBeats+' tiempos.');
     if(n>P.beats)extend(Math.min(maxBeats,n)-P.beats)
    }
  });reveal()
 })
}
$('#soundFile').onchange=async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 endPreview();let ticket=draft;$('#fileStatus').textContent='Leyendo audio…';$('#applyMusic').disabled=true;
 try{
  let buffer=await engine().decodeAudioData(await file.arrayBuffer());if(!dlg.open||ticket!==draft||!$('#bpm'))return;
  draft={buffer,name:file.name,bpm:+$('#bpm').value,offset:file.name===P.audio?P.offset:0,cues:file.name===P.audio?[...(P.cues||[])]:[]};musicDialog(false)
 }catch{if($('#fileStatus')){$('#fileStatus').textContent='No se pudo leer el archivo. Prueba con MP3 o WAV.';$('#applyMusic').disabled=false}}
};
on('music',()=>musicDialog());on('tempo',()=>musicDialog());
function personDialog(i){
 let isNew=i===P.dancers.length,d=P.dancers[i]||{color:i%6,tone:i%4,name:'Bailarina '+(i+1)};
 let options=(list,n)=>list.map((s,k)=>'<option value="'+k+'" '+(n===k?'selected':'')+'>'+s+'</option>').join('');
 modal(isNew?'Añadir bailarina':'Editar bailarina',
 '<label>Nombre<input id="personName" maxlength="24" value="'+escapeText(d.name)+'"></label>'+
 '<div class="fields"><label>Vestuario<select id="costume">'+options(['Lila','Coral','Menta','Rosa','Azul','Dorado','Cisne blanco'],d.swan?6:d.color)+'</select></label>'+
 '<label>Apariencia<select id="skin">'+options(['Morena','Castaña','Piel oscura','Pelirroja'],d.tone)+'</select></label></div>'+
 (isNew?'<label>Coreografía inicial<select id="copy"><option value="-1">Pista vacía</option>'+options(P.dancers.map(v=>'Copiar a '+escapeText(v.name)),-1)+'</select></label>':'')+
 '<div class="buttons">'+(!isNew&&P.dancers.length>1?'<button class="danger" id="remove">Eliminar</button>':'')+'<button class="primary" id="applyPerson">'+(isNew?'Añadir':'Aplicar')+'</button></div>');
 if($('#remove'))on('remove',()=>{dlg.close();edit(()=>{P.dancers.splice(i,1);selected=clamp(selected-(i<selected?1:0),0,P.dancers.length-1)})});
 on('applyPerson',()=>{
  let name=$('#personName').value.trim();if(!name){$('#personName').focus();return}
  edit(()=>{
   Object.assign(d,{name,swan:$('#costume').value==='6',color:$('#costume').value==='6'?d.color:+$('#costume').value,tone:+$('#skin').value});
   if(isNew){
    let src=P.dancers[+$('#copy').value];
    if(src){
      let dx=src.clips[0].x>.5?-.14:.14;
      let shift=c=>({...c,x:clamp(c.x+dx,.02,.98)});
      d.clips=src.clips.map(shift);d.end=shift(src.end)
    }else{
      d.clips=[];d.end={x:[.5,.18,.82,.34,.66,.5][i%6],z:i%2?.15:.85};
      for(let k=0;k<P.beats;k+=4)d.clips.push(clip(9,Math.min(P.beats-k,4),d.end.x,d.end.z))
    }
    P.dancers.push(d)
   }selected=i
  });dlg.close();$('#names').children[i+1].scrollIntoView({block:'nearest'})
 })
}
on('add',()=>personDialog(P.dancers.length));
function newDialog(){
 modal('Nueva coreografía','<label>Título<input id="newTitle" maxlength="80" placeholder="Mi coreografía"></label><div class="fields"><label>Bailarinas<input id="newCount" type="number" min="1" max="12" value="1"></label><label>Tiempos<input id="newBeats" type="number" min="1" max="4096" value="32"></label></div><p class="hint" id="newHint">Empezarás con pistas vacías. Guardaremos el proyecto actual en Ejemplos para que puedas recuperarlo.</p><div class="buttons"><button id="cancelNew">Cancelar</button><button class="primary" id="createBlank">Crear coreografía</button></div>');
 on('cancelNew',()=>dlg.close());
 on('createBlank',()=>{
   const n=+$('#newCount').value,beats=+$('#newBeats').value;
   if(!Number.isInteger(n)||n<1||n>12||!Number.isInteger(beats)||beats<1||beats>maxBeats){
     $('#newHint').textContent='Elige de 1 a 12 bailarinas y de 1 a 4096 tiempos.';return
   }
   const dancers=Array.from({length:n},(_,i)=>{
    const row=Math.floor(i/6),cols=Math.min(n-row*6,6),x=(i%6+1)/(cols+1),z=row?.16:.65;
    const clips=[];
    for(let b=0;b<beats;b+=4)clips.push(clip(9,Math.min(4,beats-b),x,z));
    return {name:'Bailarina '+(i+1),color:i%6,tone:i%4,clips,end:{x,z}}
   });
   load({version:1,title:$('#newTitle').value.trim()||'Mi coreografía',beats,bpm:96,audio:null,offset:0,dancers})
 });
 $('#newTitle').onkeydown=e=>{if(e.key==='Enter')$('#createBlank').click()}
}
function examplesDialog(){
 let old;
 try{old=JSON.parse(localStorage.getItem(linkedExample?key:key+'-previous'))}catch{}
 modal('Ejemplos','<button class="choice" id="showDiagonal"><b>En diagonal</b><span>Pasos enlazados, equilibrio y grand jeté</span><span>Alba · 15 s · 24 tiempos</span></button><button class="choice" id="showStudy"><b>Estudio de movimiento</b><span>Passé · Arabesque · Plié · Grand jeté · Pirouette</span><span>Alba · 18 tiempos · Solo 3D</span></button><button class="choice" id="showSwans"><b>El lago de los cisnes</b><span>Danza de los pequeños cisnes · Chaikovski</span><span>4 bailarinas · 24 s · Brazos entrelazados</span></button><button class="choice" id="showRepertoire"><b>Repertorio clásico</b><span>Las 9 figuras de Ballet, con caminata y pausa</span><span>Alba · 20 s · Todos los pasos clásicos</span></button><button class="choice" id="showGarden"><b>Jardín de invierno</b><span>3 bailarinas · 20 s · Piano de ensayo</span></button>'+(valid(old)?'<button id="previous" class="choice"><span>Recuperar proyecto anterior</span><b>'+escapeText(old.title)+'</b></button>':'')+'<p class="hint">Al abrir un ejemplo se conserva una copia del último proyecto en este navegador. Para mantener más copias, usa Guardar.</p>');
 on('showDiagonal',()=>load(diagonal()));
 on('showRepertoire',()=>load(repertoire()));
 on('showStudy',()=>{load(study());view(false,true)});
 on('showSwans',()=>load(Swans.example()));on('showGarden',()=>load(demo()));
 if($('#previous'))on('previous',()=>load(old))
}
on('newProject',newDialog);on('examples',examplesDialog);
on('project',()=>{
 modal('Proyecto','<label>Título<input id="projectName" maxlength="80" value="'+escapeText(P.title)+'"></label><label>Duración en tiempos<input id="length" type="number" min="1" max="'+maxBeats+'" value="'+P.beats+'"></label><p class="hint">Al acortar se recortan las últimas posiciones y pasos. Puedes deshacer los cambios.</p><div class="buttons"><button class="primary" id="rename">Aplicar</button></div><div class="toolbar"><button id="empty">Proyecto nuevo</button><button id="demo">Cargar ejemplo</button></div>');
 on('rename',()=>{let title=$('#projectName').value.trim(),n=+$('#length').value;if(!title||!Number.isInteger(n)||n<1||n>maxBeats){$('.hint').textContent='Escribe un título y una duración de 1 a 4096 tiempos.';return}
  edit(()=>{P.title=title;if(n>P.beats)extend(n-P.beats);else if(n<P.beats){
    for(let d of P.dancers){d.end=position(at(d,n));d.clips.splice(divide(d,n))}
    P.beats=n;beat=Math.min(beat,n)
  }});dlg.close();reveal()
 });
 on('empty',newDialog);on('demo',examplesDialog)
});
function load(p){
 if(!linkedExample)try{localStorage.setItem(key+'-previous',JSON.stringify(P))}catch{toast('No se pudo guardar la copia anterior. Puedes deshacer el cambio.')}
 if(dlg.open)dlg.close();
 view(false);group=false;pressed('group',false);
 edit(()=>{P=p;selected=0;beat=0});library(p.score==='cygnets');reveal();
 if(!musicReady())toast('Vuelve a elegir '+P.audio+' para escuchar la música.')
}
on('save',()=>{
 if(!linkedExample)persist();
 let a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(P)],{type:'application/json'}));
 a.href=url;a.download=P.title.replace(/[^\p{L}\p{N} _-]/gu,'')+'.arabesque.json';
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
 toast(P.audio?'Proyecto descargado. Guarda también el audio original.':'Proyecto descargado')
});
on('open',()=>$('#projectFile').click());
$('#projectFile').onchange=async e=>{
 let f=e.target.files[0];e.target.value='';if(!f)return;
 try{let p=JSON.parse(await f.text());if(!valid(p))throw Error();load(p)}catch{toast('Elige un proyecto .json guardado con Arabesque.')}
};
on('help',()=>modal('Cómo ensayar',
 '<p><b>1. Elige un bloque de color.</b> Cada fila corresponde a una bailarina. Elige «Ballet» o «Cisnes» y toca una figura para cambiar el paso. Las bailarinas próximas con pasos de «Cisnes» se dan la mano. «Todas» lo aplica a la misma franja en todas las pistas.</p>'+
 '<p><b>2. Ajusta los tiempos.</b> Alarga el paso para ocupar parte del siguiente o acórtalo para separar un tramo. Arrastra por los números y pulsa «Dividir» para cortar al inicio del tiempo. «Pausa» usa la posición de descanso si se queda en el sitio.</p>'+
 '<p><b>3. Dibuja el recorrido.</b> En «Cenital», toca «Posición» y arrastra el círculo en el inicio y en el final. El final de un paso es el inicio del siguiente. Marca ✓ para salir. La bailarina camina entre posiciones después de la figura. En los saltos avanza en el aire. Encadena varios bloques de «Caminar» para pasar por los puntos sin detenerte. Para parar, añade una «Pausa» con el inicio y el final en el mismo sitio.</p>'+
 '<p><b>4. Ensaya.</b> Toca «1×» para ir bajando la velocidad hasta «0,25×». En «Solo 3D» arrastra para girar alrededor de la bailarina seleccionada. Pulsa el título de la música para cargar una canción y ajustar su pulso. Si el tempo cambia, abre «Sincronizar tiempos concretos» y asigna segundos de la grabación a tiempos de la coreografía. Usa la barra espaciadora para reproducir o pausar y las flechas para avanzar o retroceder un tiempo.</p>'+
 '<p><b>5. Guarda.</b> Pulsa «Nueva coreografía» para empezar de cero y «Ejemplos» para ensayar el cuarteto de cisnes. Guardamos el último proyecto en este navegador. «Guardar» descarga una copia sin el audio. Para recuperarla, abre la carpeta y vuelve a elegir la canción.</p>'));
document.addEventListener('keydown',e=>{
 if(dlg.open||e.altKey||e.target.id==='angle'&&e.key.startsWith('Arrow'))return;
 if(e.ctrlKey||e.metaKey){
  if(e.key.toLowerCase()==='z'){e.preventDefault();$(e.shiftKey?'#redo':'#undo').click()}
  if(e.key.toLowerCase()==='y'){e.preventDefault();$('#redo').click()}
  if(e.key.toLowerCase()==='s'){e.preventDefault();$('#save').click()}
  return
 }
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)toggle()}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();$(e.key==='ArrowLeft'?'#prev':'#next').click()}
 if(e.key==='Escape'){if(placement)place('');else if(document.body.classList.contains('wide'))$('#full').click()}
});
paintSteps();render();
if(exampleName==='estudio')view(false,true);
new ResizeObserver(resizeStage).observe(scene);
new ResizeObserver(resizeSteps).observe($('.steps'));
new ResizeObserver(()=>{sizeTracks();refresh()}).observe($('#scroller'));
if(!musicReady())toast('Elige de nuevo «'+P.audio+'» para reproducir el audio.');
