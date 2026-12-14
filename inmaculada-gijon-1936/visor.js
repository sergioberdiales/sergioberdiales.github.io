import {viewer} from './motor.js';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const comparison=$('#comparison');
const canvas=$('#vista'),stage=$('#viewer'),dialog=$('#story'),spin=$('#spin'),labels=$('#labels'),hint=$('#hint');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const rad=Math.PI/180;
const plot=[[-34,-124],[-34,105],[34,42],[84,-17],[84,-124]];
const sites=[
 {title:'Conjunto',a:-55,e:33,target:[9,4,-17],size:211},
 {title:'La capilla neogótica',a:-32,e:22,target:[-21,9.6,29],size:60,mark:[-24,20.8,40],text:'La iglesia original tenía una sola nave y seis grandes ventanales en el lateral. Tras la guerra, la fachada cambió por completo.'},
 {title:'El patio y la torre',a:153,e:40,target:[2,9.7,14],size:58,mark:[2,20.7,23],text:'La torre de la escalera sobresalía de las galerías. Sobre los arcos aún se distingue el hueco circular que ocupaba el reloj.'},
 {title:'El frontón',a:-145,e:30,target:[4,3,-78],size:91,mark:[-.9,7.6,-77],text:'El muro dividía el espacio de recreo. Al otro lado de la pista se extendía la galería porticada que aparece en las fotos del colegio.'},
 {title:'Planta',a:0,e:90,target:[25,0,-10],size:245}
];
let W,H,mobile,render,frame=0,last=0,mode=0,auto=false,marks=true,tween=null,ready=false,drag=false;
let cam={};
const hotspot=sites.slice(1,4).map((s,i)=>{
 const b=document.createElement('button');b.className='pin';b.setAttribute('aria-label','Ver '+s.title.toLowerCase());
 b.innerHTML='<svg><use href="#plus"/></svg><span>'+s.title+'</span>';
 b.addEventListener('click',()=>select(i+1));
 $('#pins').append(b);return b;
});
const shadow=document.createElement('canvas');canvas.before(shadow);
Object.assign(shadow.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none'});
const sc=shadow.getContext('2d');
const project=(p,m)=>{
 const x=p[0],y=p[1],z=p[2];
 const d=1/(m[3]*x+m[7]*y+m[11]*z+m[15]);
 return [(1+(x*m[0]+y*m[4]+z*m[8]+m[12])*d)*W/2,(1-(x*m[1]+y*m[5]+z*m[9]+m[13])*d)*H/2,d]
};
function resize(){
 W=stage.clientWidth;H=stage.clientHeight;mobile=W<796||W/H<.8;
 shadow.width=Math.ceil(W*.55);shadow.height=Math.ceil(H*.55);
 if(!cam.s||!drag){tween=null;cam=preset(mode)}
 draw();
}
function basis(c){
 const t=c.a*rad,e=c.e*rad,ca=Math.cos(t),sa=Math.sin(t),ce=Math.cos(e),se=Math.sin(e);
 return {right:[ca,0,-sa],up:[-sa*se,ce,-ca*se],eye:[sa*ce,se,ca*ce]}
}
function matrix(c){
 const {right,up,eye}=basis(c),f=c.pers/c.s,m=new Float32Array(16);
 for(let i=0;i<3;i++){
  const k=i*4;
  m[k+3]=-eye[i]*f;
  m[k]=right[i]*2*H/(c.s*W)+m[k+3]*c.cx;
  m[k+1]=up[i]*2/c.s+m[k+3]*c.cy;
  m[k+2]=-eye[i]*(f*.955+1/670);
 }
 for(let i=0;i<4;i++)m[12+i]=[c.cx,c.cy,0,1][i]-m[i]*c.x-m[i+4]*c.y-m[i+8]*c.z;
 return m
}
function preset(i){
 const p=sites[i],ratio=W/H,tall=ratio<.87,short=H<570&&ratio>1;
 let a=p.a,e=p.e,[x,y,z]=p.target,cx=0,cy=tall?-.015:.006,pers=.34;
 let s=p.size/Math.min(1.38,ratio*(tall?.96:.92));
 if(i===0||i===4){
  if(i===4){a=tall?0:-90;e=90;pers=0}
  else if(tall){a=-11;e=47;pers=.27}
  else if(short){a=-64;e=26}
  else {a=-56;e=30}
  let c={x,y,z,s:240,a,e,pers,cx:0,cy:0};
  const bounds=[...plot.map(([x,z])=>[x,-4,z]),...plot.map(([x,z])=>[x,4,z]),[-24,24,40],[30,15,-40],[-26,15,-40],[2,22,23],[30,15,40]];
  const xfill=i===4?.74:tall?.94:.85;
  const top=i===4?(tall?.2:.21):tall?.20:short?.14:.145;
  const bottom=i===4?(tall?.19:.16):tall?.21:short?.18:.176;
  for(let n=0;n<4;n++){
   const m=matrix(c),bb=bounds.map(p=>project(p,m)),xs=bb.map(j=>j[0]),ys=bb.map(j=>j[1]);
   let x1=Math.min(...xs),x2=Math.max(...xs),y1=Math.min(...ys),y2=Math.max(...ys);
   c.s*=Math.max((x2-x1)/(W*xfill),(y2-y1)/(H*(1-top-bottom)));
   c.cx+=1-(x1+x2)/W;c.cy+=(y1+y2)/H-(1+top-bottom);
  }
  return c;
 }
 if(tall){s=(i===3?63:44)/ratio;cy=.09}
 if(i===2){e=tall?48:41}
 if(short){s*=.93;cy=0}
 return {a,e,x,y,z,cx,cy,s,pers}
}
function select(i,now=false){
 mode=i;stopAuto();drag=false;
 const s=sites[i],target=preset(i);target.a=cam.a+((target.a-cam.a)%360+540)%360-180;
 $$('#lower button').forEach((el,k)=>el.setAttribute('aria-pressed',k===i));
 $('#details').hidden=!s.text;
 $('#place').innerHTML=s.text?'<strong>'+s.title+'</strong><p>'+s.text+'</p>':'';
 labels.hidden=!!s.text;
 $('#fromPatio').hidden=i!==2;
 hint.style.opacity=i===0?'1':'0';
 if(now||reduced){cam=target;tween=null}else tween={from:{...cam},to:target,time:performance.now(),duration:970};
 request();
}
function redrawShadow(m){
 sc.clearRect(0,0,shadow.width,shadow.height);if(cam.s<65)return;
 sc.save();sc.scale(.55,.55);
 sc.beginPath();
 for(const [x,z] of plot){let [px,py]=project([x,-4.3,z],m);sc.lineTo(px,py)}
 sc.closePath();
 sc.shadowColor='rgba(53,38,27,.42)';sc.shadowBlur=H/cam.s*2.7;sc.shadowOffsetY=H/cam.s*1.1;sc.shadowOffsetX=H/cam.s;
 sc.fillStyle='#594737';sc.fill();sc.shadowBlur=H/cam.s*.63;sc.shadowOffsetY=.6;sc.fill();sc.restore()
}
function draw(){
 if(!ready)return;
 const m=matrix(cam);redrawShadow(m);
 const overview=mode===0||mode===4;
 const busy=!overview||auto||!!tween||drag;
 $('header').classList.toggle('compact',busy);
 if(auto||drag||!overview)hint.style.opacity=0;

 render(m,W,H,!!tween||auto||pointers.size>0);
 const show=(mode===0||mode===4)&&marks&&!tween&&!auto;
 const collisions=[];
 hotspot.forEach((b,j)=>{
  let [x,y,d]=project(sites[j+1].mark,m);
  const hidden=!show||d<0||x<20||x>W-20||y<75||y>H-42||collisions.some(p=>Math.hypot(p[0]-x,p[1]-y)<46)
          ||(y<150&&x<Math.min(W*.6,340))||(y<125&&x>W-160);
  b.hidden=hidden;
  if(!hidden){collisions.push([x,y]);b.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)'}
 });
}
function request(){if(!frame)frame=requestAnimationFrame(tick)}
function tick(t){
 frame=0;let dt=Math.max(0,Math.min(55,t-last));last=t;
 if(tween){
  const u=clamp((t-tween.time)/tween.duration,0,1),v=u*u*(3-2*u);
  for(const key in tween.to)cam[key]=tween.from[key]+v*(tween.to[key]-tween.from[key]);
  cam.s+=Math.sin(Math.PI*u)*Math.min(tween.from.s,tween.to.s)*.16;
  if(u===1)tween=null;
 }else if(auto)cam.a=(cam.a+dt*.009)%360;
 draw();if(tween||auto)request();
}
function stopAuto(){
 auto=false;spin.setAttribute('aria-pressed',false);$('#spin use').setAttribute('href','#orbit');$('#spin span').textContent='Giro 360°';spin.setAttribute('aria-label','Giro automático')
}
function interact(){
 tween=null;drag=true;stopAuto();hint.style.opacity=0
}
function pan(dx,dy){
 const {right,up}=basis(cam);
 ['x','y','z'].forEach((k,i)=>cam[k]=clamp(cam[k]+cam.s/H*(up[i]*dy-right[i]*dx),[-58,-25,-148][i],[110,42,128][i]))
}
function zoom(f,px=W/2,py=H/2){
 interact();const s0=cam.s;
 cam.s=clamp(s0*f,Math.max(14,12*H/W),Math.max(385,300*H/W));
 const k=1-s0/cam.s;pan((px-W*(1+cam.cx)*.5)*k,(py-H*(1-cam.cy)*.5)*k);request()
}
function rotate(dx,dy){cam.a=(cam.a-dx*.29)%360;cam.e=clamp(cam.e+dy*.24,3.8,90);request()}
const pointers=new Map();
const pair=()=>{const [a,b]=[...pointers.values()];return b?[(a.x+b.x)*.5,(a.y+b.y)*.5,Math.hypot(a.x-b.x,a.y-b.y)]:[a.x,a.y,0]};
let tap=null,pressed=null;
canvas.addEventListener('pointerdown',e=>{
 canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 pressed=pointers.size===1?[e.clientX,e.clientY,performance.now()]:null;
 interact();request();
});
canvas.addEventListener('pointermove',e=>{
 if(!pointers.has(e.pointerId))return;
 const [x,y,d]=pair();pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 const [x1,y1,d1]=pair(),dx=x1-x,dy=y1-y;
 if(d1>0&&d>0){pan(dx,dy);zoom(d/d1,x1,y1)}
 else if(e.buttons===2||e.shiftKey||e.buttons===4){pan(dx,dy);request()}
 else rotate(dx,dy);
});
function end(e){
 pointers.delete(e.pointerId);
 if(e.type==='pointerup'&&pressed&&Math.hypot(e.clientX-pressed[0],e.clientY-pressed[1])<6&&performance.now()-pressed[2]<320){
  if(tap&&performance.now()-tap[2]<355&&Math.hypot(tap[0]-e.clientX,tap[1]-e.clientY)<25){zoom(.56,e.clientX,e.clientY);tap=null}
  else tap=pressed;
 }
 pressed=null;request()
}
for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,end);
canvas.oncontextmenu=e=>e.preventDefault();
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY*(e.deltaMode?.028:.00125),-.36,.36)),e.clientX,e.clientY)},{passive:false});
window.addEventListener('keydown',e=>{
 if(dialog.open||comparison.open||e.metaKey||e.ctrlKey||e.altKey)return;
 const f={'ArrowLeft':()=>rotate(24,0),'ArrowRight':()=>rotate(-24,0),'ArrowUp':()=>rotate(0,24),'ArrowDown':()=>rotate(0,-24),'+':()=>zoom(.8),'=':()=>zoom(.8),'-':()=>zoom(1.25),'Home':()=>select(0),'Escape':()=>select(0)}[e.key];
 if(f){interact();e.preventDefault();f()}
});
$$('nav button').forEach((b,i)=>b.onclick=()=>select(i));
$('#near').onclick=()=>zoom(.76);$('#far').onclick=()=>zoom(1/.76);
$('#clear').onclick=$('#reset').onclick=()=>select(0);
labels.onclick=()=>{
 marks=!marks;labels.setAttribute('aria-pressed',marks);labels.title=marks?'Ocultar puntos de interés':'Mostrar puntos de interés';labels.setAttribute('aria-label',labels.title);stopAuto();request();
};
spin.onclick=()=>{
 if(auto){stopAuto();request();return}
 tween=null;auto=true;hint.style.opacity=0;spin.setAttribute('aria-pressed',true);
 if(cam.e>80)cam.e=52; if(mode===0||mode===4){cam.cx=0;cam.cy=0;cam.s=Math.max(cam.s,Math.min(242,243*H/W));}
 $('#spin use').setAttribute('href','#pause');$('#spin span').textContent='Pausa';spin.setAttribute('aria-label','Pausar giro');request()
};
$('#about').onclick=()=>{stopAuto();request();dialog.showModal();dialog.scrollTop=0};
$('#close').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left)dialog.close()});
if(!document.fullscreenEnabled)$('#expand').hidden=true;
$('#expand').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('#expand').hidden=true}};
document.onfullscreenchange=()=>{let b=$('#expand'),on=!!document.fullscreenElement;b.title=on?'Salir de pantalla completa':'Pantalla completa';b.setAttribute('aria-label',b.title);b.querySelector('use').setAttribute('href',on?'#restore':'#full')};
window.addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAuto();request()});
$('#pins').hidden=true;resize();$('#compareBtn').disabled=true;
try{
 render=await viewer(canvas,'./assets/Inmaculada-1936.glb');
 ready=true;$('#compareBtn').disabled=false;$('#pins').hidden=false;draw();$('#load').hidden=true;
 if(location.hash==='#patio')select(2,true);
}catch(e){console.error(e);$('#load').innerHTML='No se ha podido abrir el modelo. <button class="pill" onclick="location.reload()">Volver a intentar</button><a href="./assets/Inmaculada-1936.glb" download>Descargar el archivo 3D</a>'}
// Cámara ajustada con correspondencias entre esquinas del edificio y la foto 13244.
function historicalCamera(w,h){
 const scale=Math.min(w/1403,h/989),s=h/(10.0675*scale);
 return {a:-29.414,e:24.859,x:0,y:8,z:0,s,pers:s/127.189,cx:(621.13-701.5)*2*scale/w,cy:(494.5-466.22)*2*scale/h}
}
const split=$('#split');
function updateSplit(){
 $('#pair').style.setProperty('--frac',split.value+'%');
 $('#old').hidden=+split.value<22;$('#new').hidden=+split.value>78
}
split.oninput=updateSplit;
function compare(){
 if(!ready)return;
 stopAuto();tween=null;if(dialog.open)dialog.close();
 comparison.showModal();comparison.scrollTop=0;split.value=48;updateSplit();
 const w=1403,h=989,twin=$('#twin');twin.width=w;twin.height=h;
 const ctx=twin.getContext('2d');
 render(matrixForPhoto(),w,h,false);
 ctx.drawImage(canvas,0,0,w,h);draw()
}
function matrixForPhoto(){
 const m=matrix(historicalCamera(1403,989));
 const ratio=W/H*989/1403;
 // La proyección habitual usa la relación del visor. Ajustar solo la escala de la abscisa.
 const cx=2*(621.13-701.5)/1403;
 for(let j=0;j<16;j+=4)m[j]=(m[j]-cx*m[j+3])*ratio+cx*m[j+3];
 return m;
}
$('#compareBtn').onclick=$('#photoOpen').onclick=$('#photoLink').onclick=compare;
$('#compareClose').onclick=()=>comparison.close();
comparison.onclick=e=>{if(e.target===comparison&&!(e.clientX>=comparison.offsetLeft&&e.clientX<=comparison.offsetLeft+comparison.offsetWidth&&e.clientY>=comparison.offsetTop&&e.clientY<=comparison.offsetTop+comparison.offsetHeight))comparison.close()};
$('#matchView').onclick=()=>{
 comparison.close();select(0,true);cam=historicalCamera(W,H);drag=true;hint.style.opacity=0;
 if(marks)labels.click();request();
};
