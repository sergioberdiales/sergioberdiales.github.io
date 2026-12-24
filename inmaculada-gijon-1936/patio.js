import {viewer} from './motor.js?v=epocas1';
import {epocas} from './epocas.js?v=epocas1';
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const canvas=$('#vista'),stage=$('#scene'),views=all('nav button'),toggle=$('#arch');
const modal=$('#comparison'),notes=$('#notes'),slider=$('#split'),pair=$('#pair');
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),rad=Math.PI/180;
if(new URL(location.href).searchParams.get('desde')==='colegio'){
 const back=$('.bar a');
 back.href='./1936.html?epoca=colegio';
 back.setAttribute('aria-label','Volver al conjunto del colegio antes de 1932');
 back.querySelector('span').textContent='Colegio'
}
const cameras=[
 // ojo xyz, rumbo, inclinación, focal relativa al alto, desplazamiento óptico
 [0,7.3,22.7,0,0,.91,0,.048],
 [0,1.76,28.95,0,11,1.22,0,.06],
 [7.6,13.2,-4.3,31,20,1.17,0,.03],
 [0,51,20,0,-68,.65,0,.0]
];
const postcards=[
 {img:'./assets/postal-patio.png',w:1185,h:749,alt:'Postal del patio con el arco sobre el monumento',cam:[0,7.52,22.9,0,0,1.02,-.029,.045]},
 {img:'./assets/postal-galeria.png',w:1220,h:770,alt:'La torre del reloj vista entre los arcos de la galería',cam:[0,1.65,29.68,0,0,1.48,-.07,.281]}
];
let view=0,card=0,arch=true,paint,raf=0,cam,anim,zoom=1;
const touches=new Map();
function target(i){
 const c=cameras[i].slice(),ratio=stage.clientWidth/stage.clientHeight;
 if(ratio<.87){
  if(i===0){c[5]=.86;c[7]=-.035}
  if(i===1)c[5]=1.06;
  if(i===2)c[5]=.98;
  if(i===3){c[1]=65;c[2]=10;c[4]=-82;c[5]=Math.min(.78,Math.max(.39,ratio*1.31))}
 }else if(i===3)c[5]=Math.min(.65,ratio*.92);
 return c
}
function projection(c,w,h,k){
 const [x,y,z,az,el,f,dx,dy]=c,t=az*rad,p=el*rad;
 const ca=Math.cos(t),sa=Math.sin(t),cp=Math.cos(p),sp=Math.sin(p);
 const right=[ca,0,-sa],up=[sa*sp,cp,ca*sp],forward=[-sa*cp,sp,-ca*cp];
 const m=new Float32Array(16);
 for(let i=0;i<3;i++){
  const j=i*4;
  m[j]=2*f*k*h/w*right[i]+forward[i]*dx*2;
  m[j+1]=2*f*k*up[i]-forward[i]*dy*2;
  m[j+2]=forward[i]*1.0016;
  m[j+3]=forward[i]
 }
 for(let i=0;i<4;i++)m[12+i]=-m[i]*x-m[4+i]*y-m[8+i]*z-(i===2?.24:0);
 // Convertir las cámaras de las postales al sistema de la maqueta completa.
 for(let i=0;i<4;i++){
  m[12+i]+=2*m[i]-.07*m[4+i]+1.5*52/53*m[8+i];
  m[i]*=-1;
  m[8+i]*=-52/53;
 }
 return m
}
function draw(){
 if(!paint)return;
 const w=stage.clientWidth,h=stage.clientHeight;
 paint(projection(cam,w,h,zoom),w,h,!!anim||touches.size>0,arch)
}
function request(){if(!raf)raf=requestAnimationFrame(frame)}
function frame(time){
 raf=0;
 if(anim){
  let t=clamp((time-anim.start)/anim.duration,0,1),v=t*t*(3-2*t);
  cam=anim.from.map((n,k)=>n+(anim.to[k]-n)*v);
  if(t===1)anim=null;else request()
 }
 draw()
}
function setArch(on){
 arch=on;toggle.setAttribute('aria-checked',on);request()
}
function go(i,immediate=false){
 const previous=view;view=i;zoom=1;
 const next=target(i);
 views.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
 // Evitar atravesar los muros al salir de la galería.
 if(!cam||immediate||previous===1||i===1||i===3||previous===3||matchMedia('(prefers-reduced-motion: reduce)').matches){
  anim=null;cam=next
 }else{
  const from=cam.slice();from[3]=next[3]+((from[3]-next[3])%360+540)%360-180;
  anim={from,to:next,start:performance.now(),duration:820}
 }
 request()
}
function turn(dx,dy){
 anim=null;
 if(view===3){
  cam[3]=(cam[3]-dx*.27)%360;
  cam[4]=clamp(cam[4]+dy*.18,-90,-50);
  const a=cam[3]*rad,r=cam[1]/Math.tan(-cam[4]*rad);
  cam[0]=r*Math.sin(a);cam[2]=r*Math.cos(a);
 }else{
  const a=54/(stage.clientHeight*zoom*cam[5]);
  cam[3]=(cam[3]+dx*a)%360;
  cam[4]=clamp(cam[4]+dy*a,-76,78)
 }
 request()
}
function magnify(k){zoom=clamp(zoom*k,.69,4.8);request()}
function fingers(){
 const [a,b]=[...touches.values()];
 return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]:[...a,0]
}
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,[e.clientX,e.clientY]);anim=null
};
canvas.onpointermove=e=>{
 if(!touches.has(e.pointerId))return;
 const [x,y,d]=fingers();touches.set(e.pointerId,[e.clientX,e.clientY]);
 const [X,Y,D]=fingers();
 if(D&&d)magnify(D/d);
 turn(X-x,Y-y)
};
for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>{touches.delete(e.pointerId);request()});
canvas.addEventListener('wheel',e=>{e.preventDefault();magnify(Math.exp(clamp(-e.deltaY*(e.deltaMode?.037:.0014),-.32,.32)))},{passive:false});
canvas.ondblclick=()=>magnify(zoom>1.3?1/zoom:1.75);
views.forEach((b,i)=>b.onclick=()=>{if(i<=1)setArch(i===0);go(i)});
$('#mas').onclick=()=>magnify(1.24);$('#menos').onclick=()=>magnify(1/1.24);
$('#volver').onclick=()=>go(view,true);
toggle.onclick=()=>setArch(!arch);
window.addEventListener('keydown',e=>{
 if(modal.open||notes.open||e.altKey||e.ctrlKey||e.metaKey)return;
 const fn={ArrowLeft:()=>turn(48,0),ArrowRight:()=>turn(-48,0),ArrowUp:()=>turn(0,40),ArrowDown:()=>turn(0,-40),'+':()=>magnify(1.2),'=':()=>magnify(1.2),'-':()=>magnify(1/1.2),Home:()=>go(view,true)}[e.key];
 if(fn){fn();e.preventDefault()}
});
new ResizeObserver(()=>{if(!cam||view===3)go(view,true);else request()}).observe(stage);
function split(){
 pair.style.setProperty('--frac',slider.value+'%');
 $('#old').hidden=slider.value<24;$('#new').hidden=slider.value>76
}
function showCard(i){
 card=i;const p=postcards[i],c=$('#twin');
 all('.choose button').forEach((el,j)=>el.setAttribute('aria-pressed',i===j));
 $('#photo').src=p.img;$('#photo').alt=p.alt;
 pair.style.aspectRatio=p.w+'/'+p.h;slider.value=50;split();
 c.width=p.w;c.height=p.h;
 paint(projection(p.cam,p.w,p.h,1),p.w,p.h,false,i===0);
 c.getContext('2d').drawImage(canvas,0,0,p.w,p.h);draw()
}
slider.oninput=split;
all('.choose button').forEach((b,i)=>b.onclick=()=>showCard(i));
$('#cards').onclick=()=>{if(!paint)return;modal.showModal();showCard(view===1?1:0)};
$('#matchView').onclick=()=>{modal.close();setArch(card===0);go(card,true)};
$('#info').onclick=()=>notes.showModal();
for(const d of [modal,notes]){
 d.querySelector('.circle').onclick=()=>d.close();
 d.onclick=e=>{if(e.target===d&&e.clientX<d.getBoundingClientRect().left)d.close()}
}
go(0,true);
$('#cards').disabled=true;
try{
 paint=await viewer(canvas,'./assets/'+epocas[1].model);
 draw();$('#load').hidden=true;$('#cards').disabled=false
}catch(e){
 console.error(e);$('#load').innerHTML='No se ha podido cargar el jardín. <button class="pill">Reintentar</button>';
 $('#load button').onclick=()=>location.reload()
}
