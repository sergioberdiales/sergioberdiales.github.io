import {preparar} from './luz.js?v=1';
import {invierno} from './cielo.js?v=1';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const view=$('#view'),wrap=$('main'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const clima=invierno($('#stars'),$('#snow')),lights=$('#lights'),greeting=$('#greeting');
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
let W,H,cam,pose=0,paint,tween,request,manual=false,spin=false,prevTime=0;
let estreno=true,on=false,level=0,last=0,elapsed=0,snow=!reduced.matches,dirty=true;
const down=new Map();
const rad=Math.PI/180;
function basis(c){
 const t=c.a*rad,e=c.e*rad,ca=Math.cos(t),sa=Math.sin(t),ce=Math.cos(e),se=Math.sin(e);
 return {right:[ca,0,-sa],up:[-sa*se,ce,-ca*se],eye:[sa*ce,se,ca*ce]};
}
function matrix(c){
 const {right,up,eye}=basis(c),f=c.pers/c.s,m=new Float32Array(16);
 for(let i=0;i<3;i++){
  const k=i*4;
  m[k+3]=-eye[i]*f;
  m[k]=right[i]*2*H/(c.s*W)+m[k+3]*c.cx;
  m[k+1]=up[i]*2/c.s+m[k+3]*c.cy;
  m[k+2]=-eye[i]*(f*(c.pers>.6?.44:.955)+1/670);
 }
 for(let i=0;i<4;i++)m[12+i]=[c.cx,c.cy,0,1][i]-m[i]*c.x-m[i+4]*c.y-m[i+8]*c.z;
 return m;
}
function preset(i){
 const tall=W/H<.93,ratio=W/H;
 const list=tall?[
   [-5.7,10.7,43,-20,5,43,59,.013,-.012],
   [.8,9.85,54.1,-13,4,20,36,.024,0],
   [-19,12,40,-14,7,23,42,.014,-.02],
   [2,13.2,1,166,55,34,72,.005,.014],
   [10,2,-11,-12,48,154,347,.00072,.08]
 ]:[
   [-2.8,12.25,42,-14,3.8,60,54,.009,-.028],
   [.8,9.8,54.1,-18,6,28,41,.024,.052],
   [-19,12,40,-19,8,31,42,.018,-.015],
   [2,12.3,3,158,42,49,63,.004,.014],
   [6,4,-33,-56,31,243,193,.00085,-.01]
 ];
 let [x,y,z,a,e,width,height,f,cy]=list[i];
 let s=Math.max(height,width/ratio);
 if(i===0&&!tall&&ratio>1.17){
   s=H<750&&H>600?59:55;
   if(H>=750)cy=-.025;else cy=.003;
   a=-18;x=-3.9;e=3.56;f=.011;
 }
 if(i===0&&H<=600&&ratio>1)cy=-.105;
 if(!tall&&i===1&&ratio>1.3){a=-11.4;e=6.9}
 if(!tall&&i===1&&ratio<=1.3)s=Math.max(42,s);
 if(i===0&&tall&&H<735){cy=.015;s=Math.max(s,81)}
 if(i===0&&tall&&ratio>.60){
    cy=W<=770?.025:-.03;
    if(W<=770)s=Math.max(s,74);
 }
 if(i===1&&tall&&W<=770){cy=.09;s=Math.max(s,45)}
 if(i===2&&tall&&W<=770){cy=.086;s=Math.max(s,55)}
 return {x,y,z,a,e,s,pers:f*s,cx:0,cy};
}
function limits(){
 cam.e=clamp(cam.e,1,90);
 cam.s=clamp(cam.s,Math.max(7,6*H/W),Math.max(455,285*H/W));
 cam.x=clamp(cam.x,-57,110);cam.y=clamp(cam.y,-28,48);cam.z=clamp(cam.z,-151,129);
}
function pause(){
 spin=false;$('#spin').setAttribute('aria-pressed','false');
}
function choose(i,animate=true){
 pause();pose=i;manual=false;
 const goal=preset(i);
 $$('nav button').forEach((el,k)=>el.setAttribute('aria-pressed',String(i===k)));
 if(!cam||!animate||reduced.matches){cam=goal;tween=null}
 else{goal.a=cam.a+((goal.a-cam.a)%360+540)%360-180;tween={from:{...cam},goal,start:performance.now()}}
 draw();
}
// Reservar cielo entre el selector de época y las dos estrellas, también tras girar el móvil.
let leyenda;
function encuadrarRotulo(){
 const c=preset(0),m=matrix(c);
 const y=(x,h,z)=>(1-(m[1]*x+m[5]*h+m[9]*z+m[13])/(m[3]*x+m[7]*h+m[11]*z+m[15]))*H/2;
 const top=Math.max($('#epochs').getBoundingClientRect().bottom,$('.brand').getBoundingClientRect().bottom)+5;
 const end=Math.min(y(-19,26.26,41.12),y(1.22,28.46,23))-7;
 const w=Math.min(W*.97,H*.88,Math.max(145,(end-top)*6.44));
 leyenda={x:W*.5,y:(end+top)/2,w};
 greeting.style.top=leyenda.y+'px';
 greeting.style.width=w+'px';
}
function resize(){
 const w=wrap.clientWidth,h=wrap.clientHeight;
 if(!(w&&h)||W===w&&H===h)return;
 const old=W/H;W=w;H=h;
 clima.size(w,h);encuadrarRotulo();
 if(!manual||tween)choose(pose,false);
 else{cam.s*=Math.max(1,H/W)/Math.max(1,1/old);draw()}
}
function schedule(){
 if(!request&&!document.hidden)request=requestAnimationFrame(render);
}
function draw(){dirty=true;schedule()}
function render(now){
 request=0;
 const dt=Math.max(0,Math.min(185,now-last));
 const changing=level!==(on?1:0),moving=!!tween||down.size>0||spin;
 const animate=!reduced.matches&&(snow||on);
 if(!dirty&&!moving&&!changing&&animate&&dt<40){schedule();return}
 last=now;elapsed+=dt*.001;
 if(tween){
   const u=clamp((now-tween.start)/1100,0,1),k=u*u*(3-2*u);
   for(const key in cam)cam[key]=tween.from[key]+(tween.goal[key]-tween.from[key])*k;
   cam.s+=Math.sin(Math.PI*u)*.27*Math.min(tween.goal.s,tween.from.s);
   if(u>=1)tween=null;
 }else if(spin){cam.a+=Math.min(60,now-prevTime)*.011;prevTime=now}
 if(changing){
   level=reduced.matches?Number(on):clamp(level+(on?dt/1890:-dt/550),0,1);
 }
 limits();
 if(dirty||moving||changing)clima.horizonte(cam,level);
 if(paint&&(dirty||moving||changing||on)){
   paint(matrix(cam),W,H,cam,basis(cam).eye,level,reduced.matches?1:elapsed,moving);
 }
 const show=pose===0&&!manual&&!tween&&level>.62;
 greeting.hidden=!show;
 if(show){
    const t=clamp((level-.62)/.33,0,1);
    greeting.style.opacity=String(t);
    greeting.style.clipPath=t===1?'none':'inset(0 '+(100-100*t)+'% 0 0)';
 }
 clima.draw(reduced.matches?0:elapsed,snow,show?leyenda:null,level);
 dirty=moving&&!tween&&!spin&&!down.size;
 if(dirty||tween||spin||level!==Number(on)||animate)schedule();
}
lights.onclick=()=>{
 on=!on;
 // Sólo el primer encendido recupera la postal si ya se había movido la cámara.
 if(estreno&&(pose!==0||manual||spin))choose(0);
 estreno=false;
 document.body.classList.toggle('on',on);
 lights.setAttribute('aria-checked',String(on));
 lights.querySelector('span').textContent=on?'Apagar luces':'Encender luces';
 $('#status').textContent=on?'Luces encendidas. ¡Feliz Navidad!':'Luces apagadas';
 draw();
};
function setSnow(active){
 snow=active;$('#snowBtn').setAttribute('aria-pressed',String(snow));
 $('#snowBtn').title=snow?'Quitar nieve':'Añadir nieve';draw();
}
setSnow(snow);
$('#snowBtn').onclick=()=>setSnow(!snow);
reduced.onchange=()=>{pause();setSnow(!reduced.matches)};
$('#spin').onclick=()=>{
 if(spin){pause();draw();return}
 tween=null;spin=true;manual=true;prevTime=performance.now();
 $('#spin').setAttribute('aria-pressed','true');draw();
};
function pan(dx,dy){
 manual=true;
 const {right,up}=basis(cam);
 ['x','y','z'].forEach((k,i)=>cam[k]+=cam.s/H*(up[i]*dy-right[i]*dx));
}
function zoom(f,x=W/2,y=H/2){
 pause();tween=null;const old=cam.s;
 cam.s*=f;limits();
 const d=1-old/cam.s;
 pan((x-W*(1+cam.cx)*.5)*d,(y-H*(1-cam.cy)*.5)*d);
 draw();
}
const pair=()=>{
 const [a,b]=Array.from(down.values());
 return {x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,d:Math.max(12,Math.hypot(a.x-b.x,a.y-b.y))};
};
view.onpointerdown=e=>{
 pause();tween=null;view.setPointerCapture(e.pointerId);
 down.set(e.pointerId,{x:e.clientX,y:e.clientY});
};
view.onpointermove=e=>{
 const last=down.get(e.pointerId);if(!last)return;
 tween=null;
 const both=down.size>1?pair():null;
 const dx=e.clientX-last.x,dy=e.clientY-last.y;
 if(!dx&&!dy)return;
 manual=true;last.x=e.clientX;last.y=e.clientY;
 if(both){
  const next=pair();pan(next.x-both.x,next.y-both.y);
  zoom(both.d/next.d,next.x,next.y);
 }else if(e.shiftKey||e.buttons&6)pan(dx,dy);
 else{cam.a-=dx*.255;cam.e+=dy*.16}
 draw();
};
view.onlostpointercapture=view.onpointercancel=view.onpointerup=e=>{down.delete(e.pointerId);draw()};
view.onwheel=e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY*.0015,-.4,.4)),e.offsetX,e.offsetY)};
view.ondblclick=e=>zoom(.68,e.offsetX,e.offsetY);
for(const el of $$('button[data-go]'))el.onclick=()=>choose(+el.dataset.go);
view.oncontextmenu=e=>e.preventDefault();
document.onvisibilitychange=()=>{down.clear();pause();draw()};
$('#near').onclick=()=>zoom(.79);
$('#far').onclick=()=>zoom(1/.79);
$('#reset').onclick=()=>choose(pose);
$('#about').onclick=()=>{pause();$('#info').showModal()};
$('#close').onclick=()=>$('#info').close();
$('#info').onclick=e=>{
 const b=$('#info').getBoundingClientRect();
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)$('#info').close();
};
const full=$('#expand');
if(!document.fullscreenEnabled)full.hidden=true;
full.onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{full.hidden=true}
};
document.onfullscreenchange=()=>{
 const on=!!document.fullscreenElement;
 full.title=on?'Salir de pantalla completa':'Pantalla completa';full.setAttribute('aria-label',full.title);
 full.querySelector('use').setAttribute('href',on?'#restore':'#full');
};
window.addEventListener('keydown',e=>{
 if(!paint||$('#info').open||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='+'||e.key==='=')zoom(.8);
 else if(e.key==='-')zoom(1.25);
 else if(e.key==='Home')choose(0);
 else if(/^Arrow/.test(e.key)){
    manual=true;pause();tween=null;
    if(e.key==='ArrowRight')cam.a+=4;
    if(e.key==='ArrowLeft')cam.a-=4;
    if(e.key==='ArrowUp')cam.e+=3;
    if(e.key==='ArrowDown')cam.e-=3;
    draw();
 }else return;
 e.preventDefault();
});
resize();
new ResizeObserver(resize).observe(wrap);
function postal(){
  paint=null;
  wrap.classList.remove('pending');
  wrap.classList.add('static');
  down.clear();
  view.hidden=true;
  choose(0,false);
  $('#status').textContent='Modo postal. Usa el interruptor para encender y apagar las luces.';
}
async function start(){
 try{
   paint=await preparar(view);
   view.hidden=false;
   wrap.classList.remove('static','pending');
   draw();
 }catch(err){
   console.warn('Modo postal',err);
   postal();
 }finally{$('#load').hidden=true}
}
window.addEventListener('blur',()=>{down.clear();pause();draw()});
view.addEventListener('webglcontextlost',event=>{event.preventDefault();postal()});
view.addEventListener('webglcontextrestored',start);
start();
