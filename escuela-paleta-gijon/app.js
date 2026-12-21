import {soundboard} from './audio.js?v=9'
import {opts,resize,render,approachAngle,inspect} from './view.js?v=9'
import {example,markers,bounds,end,hit,clamp,stops,plant,recover,wall,bounce,apex} from './motion.js?v=9'
const $=s=>document.getElementById(s),icons={
 volume:'M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14',
 mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
 quiz:'M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9M8 12l3 3 5-6',
 pin:'M19 10C19 15 12 22 12 22S5 15 5 10a7 7 0 1 1 14 0M14.4 10a2.4 2.4 0 1 1-4.8 0 2.4 2.4 0 1 1 4.8 0',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 16v-5m0-4v.4',
 camera:'M3 6h4l2-3h6l2 3h4q1 0 1 2v10q0 2-2 2H4q-2 0-2-2V8q0-2 1-2M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 full:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',shrink:'M9 4v5H4m11-5v5h5m-5 11v-5h5M9 20v-5H4',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',reset:'M4 10a8.2 8.2 0 1 1 .5 6M4 4v6h6',
 hand:'M6 13V6a1.5 1.5 0 0 1 3 0v5-8a1.5 1.5 0 1 1 3 0v8-7a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v8c0 8-9 9-12 5l-4-6q-1-3 2-2l3 3',
 swap:'M3 8h17l-4-4M21 16H4l4 4',split:'M12 2v20M8 5H3v14h5M16 5h5v14h-5',down:'M6 9l6 6 6-6',
 orbit:'M6 7C-2 10 1 17 12 17s14-7 6-10M9 14l3 3-3 3M14 4h-4v8h4z',
 repeat:'M3 11V9q0-4 4-4h13l-3-3m3 3-3 3m4 5v2q0 4-4 4H4l3 3m-3-3 3-3',
 play:'M7 4L20 12 7 20Z',pause:'M6 4h4v16H6zM14 4h4v16h-4z',
 next:'M5 5l10 7-10 7zM18 5h1v14h-1z',back:'M19 5 9 12l10 7zM5 5h1v14H5z',close:'M5 5l14 14M19 5 5 19',check:'M4 12l5 5L20 6'
}
function svg(i){return '<svg viewBox="0 0 24 24" fill="'+(['back','next','play','pause'].includes(i)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[i]+'"/></svg>'}
document.querySelectorAll('i').forEach(i=>i.innerHTML=svg(i.dataset.i))
const sounds=$('sound')?soundboard($('sound'),svg):{unlock(){},cross(){}}
let guided=false,goal=end,t=0,rate=.5,playing=false,initial=true,loop=0,phase=0,dirty=true,last=0,trial=false;
const phases=[
 ['Posición y empuñadura','Flexiona las rodillas. Sujeta el mango con la derecha y la pelota con la izquierda, con las manos separadas. Mira al frontis.'],
 ['Aproximación','Empieza con pasos cortos y gana ritmo. Llega al apoyo derecho con espacio para botar detrás de la raya.'],
 ['Suelta y armado','Mientras giras los hombros y llevas la paleta atrás, suelta la pelota delante de ti, hacia el lado de la paleta.'],
 ['Bote y apoyo','Haz que bote detrás de la raya de 33 m, sin tocarla. Adelanta el pie izquierdo durante la subida y espera a que la pelota alcance su punto más alto.'],
 ['Giro e impacto','Gira desde la cadera y pasa el peso al pie izquierdo. Golpea por delante y a tu derecha justo cuando la pelota empieza a bajar.'],
 ['Final y recuperación','Deja que la paleta suba y cruce el cuerpo. Da un paso con el pie derecho y vuelve a equilibrarte para la devolución.'],
 ['Trayectoria','Si nadie resta de aire, busca el primer bote entre las rayas. Hasta 14 m es falta. Desde 24,5 m es pasa. Solo puedes repetir una vez.']
]
let titles=phases.map(x=>x[0]);
function explain(i){
 const s=phases[i][1];
 return opts.hand===1?s:s.replace(/derech[oa]|izquierd[oa]/g,w=>(w.startsWith('d')?'izquierd':'derech')+w.at(-1))
}
const moments={
 3:[['Bote',bounce],['Apoyo',plant]],
 4:[['Cima',apex],['Impacto',hit]],
 5:[['Final',markers[5]],['Equilibrio',recover]],
 6:[['Frontis',wall],['Bote',end]]
}
function showMoments(parent,i){
 parent.querySelector('.moments')?.remove();
 if(!moments[i]&&i!==0&&i!==4)return;
 const group=document.createElement('div');group.className='moments';
 if(i===0){
  let b=document.createElement('button');b.innerHTML=svg('orbit')+'Ver paleta y agarre';
  b.setAttribute('aria-haspopup','dialog');b.onclick=openDetail;group.append(b)
 }
 if(i===4){
  const b=document.createElement('button');b.innerHTML=svg('volume')+'Sonido del golpe';
  b.setAttribute('aria-haspopup','dialog');b.onclick=()=>{stop();$('sample').showModal()};
  group.append(b)
 }
 for(const [name,time] of moments[i]||[]){
  let b=document.createElement('button');b.textContent=name+' · '+fmt(time)+' s';
  b.dataset.time=time;
  b.onclick=()=>{if(i===6||opts.view==='all')setCam(0);seek(time)};
  group.append(b)
 }
 parent.append(group)
}
const rows=phases.map(([title],i)=>{
 let r=document.createElement('div');r.className='phase';r.innerHTML='<button aria-label="'+(i+1)+'. '+title+'"><span class="num">0'+(i+1)+'</span><span>'+title+'</span></button><p></p>';
 r.querySelector('button').onclick=()=>select(i);$('phases').append(r);
 if(i){let tick=document.createElement('div');tick.className='tick';tick.style.left=(100*markers[i]/end)+'%';$('track').append(tick)}
 return r
})
function updatePhase(){
 rows.forEach((r,i)=>{
 r.classList.toggle('active',i===phase);r.querySelector('button').setAttribute('aria-pressed',i===phase);
 let p=r.querySelector('p');p.hidden=i!==phase;p.textContent=explain(i);showMoments(r,i===phase?i:-1)
 })
 const sidePane=document.querySelector('aside');
 if(!opts.example&&!opts.compare&&sidePane.scrollHeight>sidePane.clientHeight){
  const cur=rows[phase].getBoundingClientRect(),box=sidePane.getBoundingClientRect();
  if(cur.bottom>box.bottom||cur.top<box.top)sidePane.scrollTop+=cur.top-box.top-10
 }
 $('count').textContent='0'+(phase+1)+' / 07';$('mobileText').innerHTML='<h3>'+titles[phase]+'</h3><p>'+explain(phase)+'</p>';showMoments($('mobileText'),phase)
}
function select(i){
 stop();if(opts.compare)compare('');initial=false;t=markers[i];if(i===6||opts.view==='all')setCam(0);
 update()
}
function fmt(v){return v.toFixed(2).replace('.',',')}
function update(){
 dirty=true;
 let j=bounds.slice(1).findIndex(b=>t<b-.000001);if(j<0)j=6;
 if(j!==phase){phase=j;updatePhase()}
 $('time').firstElementChild.textContent=fmt(t);
 const duration=' / '+fmt(opts.compare?hit:end);
 for(const b of document.querySelectorAll('.moments button[data-time]')){
  const on=Math.abs(+b.dataset.time-t)<.005;
  if(b.getAttribute('aria-pressed')!==String(on)) b.setAttribute('aria-pressed',String(on))
 }
 if($('time').lastElementChild.textContent!==duration)$('time').lastElementChild.textContent=duration;
 $('seek').value=Math.round(t*100);$('line').style.width=(opts.compare?(t-1.26)/.74:t/end)*100+'%';
 $('seek').setAttribute('aria-valuetext',fmt(t)+' segundos. '+titles[phase]);
}
function icon(){let msg=playing?'Pausar':'Reproducir';$('play').title=msg;$('play').setAttribute('aria-label',msg);$('play').innerHTML=svg(playing?'pause':'play')}
function stop(){playing=false;trial=false;dirty=true;icon()}
function start(){
 if(playing){stop();return}
 sounds.unlock();
 if(opts.orbit&&t>=end)setCam(0);
 if(opts.compare){if(t>=hit||t<1.26)t=1.26;trial=true}
 else if(loop===2)t=bounds[phase];
 else if(initial||t>=end)t=0;
 goal=guided&&!trial?(stops.find(m=>m>t+.0001)??end):end;
 initial=false;playing=true;last=performance.now();icon();update()
}
function seek(n){stop();initial=false;t=opts.compare?Math.max(1.26,Math.min(hit,n)):clamp(n/end)*end;update()}
function frame(now){
 if(playing){
 const before=t;
 let to=trial?hit:loop===2?bounds[phase+1]:goal;
 t+=Math.max(0,Math.min(.24,(now-last)/1000))*(rate);
 sounds.cross(before,t>=to-.000001?to:t);
 if(t>=to-.000001){if(trial||!loop){t=to;stop()}else t=loop===2?bounds[phase]:0}
 update()
 }
 last=now;if(dirty){opts.playing=playing;render(t);dirty=false}requestAnimationFrame(frame)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)stop()});
function setGuided(on){
 guided=on;$('guided').setAttribute('aria-pressed',String(on));goal=end;
 if(on){stop();loop=0;$('repeat').classList.remove('on');$('repeat').querySelector('small').textContent='';if(initial||t>=end)select(0)}
}
$('guided').onclick=()=>setGuided(!guided);
$('play').onclick=start;$('prior').onclick=()=>seek(t-.01);$('after').onclick=()=>seek(t+.01);$('seek').oninput=e=>seek(+e.target.value/100);
function chooseHand(){opts.hand*=-1;$('hand').querySelector('span').textContent=opts.hand===1?'Diestro':'Zurdo';opts.az*=-1;updatePhase();update()}
$('hand').onclick=chooseHand;
function setCam(i){
 let [name,az,el,view]=cameras[i];Object.assign(opts,{az:az*opts.hand,el,zoom:1,view,orbit:false});$('angle').textContent=name;dirty=true;camIndex=i
}
let cameras=[['Cámara 3D',66,12,'auto'],['Lateral',90,9,'free'],['Frontal',180,8,'free'],['Desde atrás',0,10,'free'],['Cenital',0,89,'free'],['Pista completa',67,42,'all']],camIndex=0;
let menu;
function closeMenu(){if(menu){$(menu[0]).setAttribute('aria-expanded',false);$(menu[1]).hidden=true;menu=null}}
function dropdown(id,list,labels,on,fn,stay=false){
 let el=$(list),btn=$(id);
 function build(){el.innerHTML='';labels.forEach((s,i)=>{let b=document.createElement('button');b.textContent=s;
 if(on(i)){b.className='on';b.innerHTML+=svg('check')}b.setAttribute('aria-pressed',on(i));
 b.onclick=e=>{e.stopPropagation();fn(i);if(stay)build();else closeMenu();dirty=true};el.append(b)
 })}
 btn.onclick=e=>{e.stopPropagation();let old=menu?.[0];closeMenu();if(old===id)return;build();el.hidden=false;btn.setAttribute('aria-expanded','true');menu=[id,list]}
}
document.addEventListener('click',closeMenu)
dropdown('camera','cameras',[...cameras.map(x=>x[0]),'Paleta y agarre'],i=>i===camIndex,i=>{
 if(i===cameras.length){$('camera').focus({preventScroll:true});openDetail()}else setCam(i)
});
let keys=['ball','racket','steps','turn','labels'];
dropdown('layers','guides',['Pelota','Estela de la paleta','Huellas','Giros','Etiquetas'],i=>opts[keys[i]],i=>opts[keys[i]]=!opts[keys[i]],true);
let rates=[.25,.5,.75,1];
dropdown('speed','speeds',['0,25×','0,5×','0,75×','1×'],i=>rates[i]===rate,i=>{rate=rates[i];$('speed').querySelector('span').textContent=String(rate).replace('.',',')+'×'});
dropdown('repeat','loops',['Sin repetición','Saque completo','Fase actual'],i=>loop===i,i=>{setGuided(false);loop=i;$('repeat').classList.toggle('on',i>0);$('repeat').querySelector('small').textContent=i===2?'1':'';if(opts.compare)compare('')})
let saved;
function remember(){
 saved={opts:{...opts},t,camIndex,label:$('angle').textContent,initial,rate,loop,guided}
}
function restore(){
 const hand=opts.hand;Object.assign(opts,saved.opts);
 if(opts.hand!==hand){opts.hand=hand;opts.az*=-1}
 t=saved.t;rate=saved.rate;initial=saved.initial;loop=saved.loop;guided=saved.guided;
 camIndex=saved.camIndex;$('angle').textContent=saved.label;
 $('guided').setAttribute('aria-pressed',String(guided));
 $('speed').querySelector('span').textContent=String(rate).replace('.',',')+'×';
 $('repeat').classList.toggle('on',loop>0);$('repeat').querySelector('small').textContent=loop===2?'1':'';
 updatePhase();update()
}
function compare(mode){
 if(mode&&!opts.compare)remember();
 stop();setGuided(false);opts.compare=mode;$('errors').hidden=!mode;$('compare').classList.toggle('on',!!mode);$('compare').setAttribute('aria-expanded',!!mode);
 if(mode){
 rate=.25;$('speed').querySelector('span').textContent='0,25×';
 $('seek').min=126;$('seek').max=200;
 initial=false;setCam(mode==='cerca'?3:1);t=hit;opts.ball=true;loop=0;$('repeat').classList.remove('on');$('repeat').querySelector('small').textContent='';
 $('near').classList.toggle('on',mode==='cerca');$('late').classList.toggle('on',mode==='tarde');
 $('errors').querySelector('p').textContent=mode==='cerca'?'La pelota naranja bota demasiado cerca del cuerpo. Compara el espacio que queda para pasar la paleta con el de la pelota amarilla.':'En naranja, la paleta aún está atrás cuando la pelota llega al punto de impacto. Observa cuándo empieza a bajar el brazo.';
 document.body.classList.add('comparing');document.querySelector('aside').scrollTop=0;window.scrollTo(0,0);
 }else {document.body.classList.remove('comparing');$('seek').min=0;$('seek').max=Math.round(end*100);restore()}update()
}
$('compare').onclick=()=>compare(opts.compare?'':'cerca');$('near').onclick=()=>compare('cerca');$('late').onclick=()=>compare('tarde');$('again').onclick=()=>{stop();t=1.26;rate=.25;$('speed').querySelector('span').textContent='0,25×';start()};
function expand(){let expanded=document.body.classList.toggle('expanded');$('full').innerHTML=svg(expanded?'shrink':'full');$('full').title=expanded?'Reducir visor':'Ampliar visor';$('full').setAttribute('aria-label',$('full').title)}
$('full').onclick=expand;$('help').onclick=()=>{stop();$('about').showModal()};$('close').onclick=()=>$('about').close();
document.onkeydown=e=>{
 if($('sample').open||$('about').open||$('detail').open)return;
 if(opts.example){if(e.key==='Escape')exitExam();return}
 if(e.key==='Escape'){if(menu)closeMenu();else if(document.body.classList.contains('expanded'))expand();return}
 if(e.key===' '&&(!e.target.matches('button')||e.target.matches('.phase>button'))){e.preventDefault();start()}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();seek(t+(e.key==='ArrowLeft'?-.01:.01))}
};
const canvas=document.querySelector('canvas'),pointers=new Map();
function manual(){
 if(opts.view==='all'||(opts.view==='auto'&&t>2.81)){
  if(!opts.orbit){const narrow=canvas.clientWidth/canvas.clientHeight<1.04;opts.az=narrow?10:67;opts.el=narrow?62:42;opts.zoom=1}
  opts.orbit=true;opts.view='all'
 }else {
 if(opts.view==='auto'){opts.az+=opts.hand*approachAngle(t);opts.el+=approachAngle(t)*.55}
 opts.view='free'
 }camIndex=-1;$('angle').textContent='Libre';$('hint').classList.add('gone');dirty=true}
function zoom(d){manual();opts.zoom=Math.max(.31,Math.min(2.42,opts.zoom*d))}
const xy=e=>[e.clientX,e.clientY],distance=()=>{let [a,b]=[...pointers.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
canvas.onpointerdown=e=>{closeMenu();canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,xy(e))};
canvas.onpointermove=e=>{let old=pointers.get(e.pointerId);if(!old)return;
 let prev=pointers.size===2?distance():0;pointers.set(e.pointerId,xy(e));if(prev){zoom(distance()/prev);return}
 manual();opts.az-=(e.clientX-old[0])*.43;opts.el=Math.max(1,Math.min(89,opts.el+(e.clientY-old[1])*.35))};
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>pointers.delete(e.pointerId);
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0012))};
$('plus').onclick=()=>zoom(1.19);$('minus').onclick=()=>zoom(1/1.19);$('reset').onclick=()=>setCam(0);
new ResizeObserver(()=>{resize();dirty=true}).observe(canvas);
resize();updatePhase();update();icon();requestAnimationFrame(frame)

// Five first serves. The near and far lines both occur, in a random order.
let cases,round,correct;
const choices=[...$('choices').children];
function newExam(){
 const pick=list=>list[Math.floor(Math.random()*list.length)];
 cases=[pick([10,11.5,12,13]),14,pick([15,17,18.5,21,23]),24.5,pick([26,27.5,29])];
 for(let i=4;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cases[i],cases[j]]=[cases[j],cases[i]]}
 round=0;correct=0;showCase()
}
function showCase(){
 opts.example=example(cases[round]);t=end;dirty=true;
 $('round').textContent=(round+1)+' / 5';
 $('question').textContent='Primer saque. La pelota bota a '+String(cases[round]).replace('.',',')+' m del frontis. ¿Qué decides?';
 $('feedback').textContent='Fíjate en las dos rayas que delimitan la zona verde.';
 choices.forEach(btn=>{btn.disabled=false;btn.className=''});
 $('nextQ').hidden=true
}
choices.forEach((btn,i)=>btn.onclick=()=>{
 const {decision,depth}=opts.example;
 if(btn.disabled)return;
 const ok=decision===i;if(ok)correct++;
 choices.forEach((b,j)=>{b.disabled=true;b.className=j===decision?'correct':i===j?'wrong':''});
 let reason=decision===1?'El bote queda entre las dos rayas, sin tocarlas.':
 decision===0?(depth===14?'La raya de falta cuenta como falta.':'La pelota se queda corta.')+' El sacador pierde el tanto.':
 (depth===24.5?'La raya de pasa cuenta como pasa.':'La pelota ha superado la raya de pasa.')+' El sacador puede repetir una vez.';
 $('feedback').textContent=(ok?'¡Bien! ':'Es '+choices[decision].textContent.toLowerCase()+'. ')+reason+(round===4?' Has acertado '+correct+' de 5.':'');
 $('nextQ').hidden=false;$('nextQ').textContent=round===4?'Otra ronda':'Siguiente saque';
 $('nextQ').focus({preventScroll:true})
});
$('nextQ').onclick=()=>{if(++round===5)newExam();else showCase();choices[0].focus({preventScroll:true})};
$('quiz').onclick=()=>{
 stop();remember();setCam(5);opts.labels=opts.ball=true;
 document.body.classList.add('exam');$('challenge').hidden=false;
 document.querySelector('aside').scrollTop=0;window.scrollTo(0,0);newExam()
};
function exitExam(){
 opts.example=null;document.body.classList.remove('exam');$('challenge').hidden=true;
 restore();window.scrollTo(0,0)
}
$('leave').onclick=exitExam;


// Detail is an independent viewport. Leave time, court framing and handedness intact.
const detail=$('detail'),piece=$('piece');
let grasp=true,spin=0,tilt=0,drag=null,queued=false;
function refreshPiece(){
 if(queued)return;
 queued=true;requestAnimationFrame(()=>{
  queued=false;
  if(detail.open)inspect(piece,grasp,spin,tilt)
 })
}
function showPiece(showHand){
 grasp=showHand;spin=tilt=0;drag=null;
 $('graspView').setAttribute('aria-pressed',grasp);
 $('batView').setAttribute('aria-pressed',!grasp);
 const hand=opts.hand===1?'derecha':'izquierda';
 piece.setAttribute('aria-label',grasp?'Agarre con la mano '+hand:'Paleta de madera en 3D');
 $('pieceNote').textContent=grasp?
  'El meñique queda junto al tope y el pulgar se cruza sobre los dedos. La posición de la mano es orientativa.':
  'El mango se ensancha poco a poco hasta la cabeza. Gira la paleta para ver el canto y el tope asimétrico.';
 refreshPiece()
}
function openDetail(){
 stop();detail.showModal();showPiece(true)
}
$('closeDetail').onclick=()=>detail.close();
$('batView').onclick=()=>showPiece(false);
$('graspView').onclick=()=>showPiece(true);
$('homePiece').onclick=()=>showPiece(grasp);
detail.onclick=e=>{
 if(e.target!==detail)return;
 const b=detail.getBoundingClientRect();
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)detail.close()
};
function turnPiece(x,y){
 spin=(spin+(grasp?-x:y))%360;
 tilt=grasp?Math.max(-36,Math.min(36,tilt+y)):(tilt-x)%360;
 refreshPiece()
}
detail.onkeydown=e=>{
 const delta={ArrowLeft:[-15,0],ArrowRight:[15,0],ArrowUp:[0,-15],ArrowDown:[0,15]}[e.key];
 if(delta){e.preventDefault();turnPiece(...delta)}
 if(e.key==='Home'){e.preventDefault();showPiece(grasp)}
};
piece.onpointerdown=e=>{
 if(!e.isPrimary)return;
 piece.setPointerCapture(e.pointerId);drag=xy(e)
};
piece.onpointermove=e=>{
 if(!drag||!piece.hasPointerCapture(e.pointerId))return;
 turnPiece((e.clientX-drag[0])*(grasp?.86:.72),(e.clientY-drag[1])*(grasp?.33:.92));drag=xy(e)
};
piece.onlostpointercapture=()=>drag=null;
new ResizeObserver(refreshPiece).observe(piece);

// Direct links to the two views. The lesson starts before the approach.
function openLinkedView(){
 if(location.hash!=='#agarre'&&location.hash!=='#paleta')return;
 stop();if(!detail.open)detail.showModal();showPiece(location.hash==='#agarre')
}
window.addEventListener('hashchange',openLinkedView);
openLinkedView()

const note=$('clipStatus'),file=$('clip');
function sampleState(msg){
 note.textContent=msg||(sounds.custom()?'Grabación guardada en este navegador.':'Se usa el sonido recreado.');
 $('originalClip').disabled=!sounds.custom()
}
sampleState();
$('sampleClose').onclick=()=>$('sample').close();
$('pickClip').onclick=()=>file.click();
$('listenClip').onclick=()=>sounds.preview();
$('originalClip').onclick=()=>{sounds.reset();sampleState()};
file.onchange=async()=>{
 const selected=file.files[0];if(!selected)return;
 file.value='';
 if(selected.size>12*1024*1024){sampleState('Elige un audio de menos de 12 MB.');return}
 const buttons=$('sample').querySelectorAll('button:not(#sampleClose)');
 buttons.forEach(b=>b.disabled=true);
 note.textContent='Buscando el impacto…';
 let msg;
 try{
  const saved=await sounds.load(selected);
  if(!saved)msg='Grabación activa solo durante esta sesión.'
 }catch{msg='No se detectó un golpe claro. Prueba con un MP3 o WAV corto.'}
 buttons.forEach(b=>b.disabled=false);sampleState(msg)
};
