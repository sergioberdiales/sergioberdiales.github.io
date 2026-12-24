import {viewer} from './motor.js?v=epocas1';
import {epocas,enlace} from './epocas.js?v=epocas1';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const comparison=$('#comparison');
const canvas=$('#vista'),stage=$('#viewer'),dialog=$('#story'),spin=$('#spin'),labels=$('#labels'),hint=$('#hint');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const rad=Math.PI/180;
const plot=[[-34,-124],[-34,105],[34,42],[84,-17],[84,-124]];
const district=$('#district'),streets=$('#streets');
const outline=[[-61,-138],[-61,118],[-41,133],[-17,133],[100,12],[100,-138]];
const streetNames=[[-35.8,1,14,0,-1],[27,1,52,.695,-.719],[-35,1,99,0,-1]];
let surroundings=false;
function showDistrict(){return surroundings&&(mode===0||mode===4)&&eras[active].paint?.street}
function nameStreets(m){
 streets.hidden=!(showDistrict()&&marks&&mode===4&&cam.e>68&&!tween&&!auto);
 if(streets.hidden)return;
 streetNames.forEach(([x,y,z,dx,dz],i)=>{
  const [u,v]=project([x,y,z],m),[s,t]=project([x+dx,y,z+dz],m);
  const el=streets.children[i];
  let angle=Math.atan2(t-v,s-u)*180/Math.PI;
  if(angle>90)angle-=180;if(angle< -90)angle+=180;
  el.style.transform='translate('+u+'px,'+v+'px) translate(-50%,-50%) rotate('+angle+'deg)';
  el.hidden=(v<H*.19||v>H-85||u<7||u>W-7);
 })
}
const sites=[
 {title:'Conjunto',a:-55,e:33,target:[9,4,-17],size:211},
 {title:'La capilla neogótica',a:-32,e:22,target:[-21,9.6,29],size:60,mark:[-24,20.8,40],text:'La iglesia original tenía una sola nave y seis grandes ventanales en el lateral. Tras la guerra, la fachada cambió por completo.'},
 {title:'El patio y la torre',a:153,e:40,target:[2,9.7,14],size:58,mark:[2,20.7,23],text:'La torre de la escalera sobresalía de las galerías. Sobre los arcos aún se distingue el hueco circular que ocupaba el reloj.'},
 {title:'El frontón',a:-145,e:30,target:[4,3,-78],size:91,mark:[-.9,7.6,-77],text:'El muro dividía el espacio de recreo. Al otro lado de la pista se extendía la galería porticada que aparece en las fotos del colegio.'},
 {title:'Planta',a:0,e:90,target:[25,0,-10],size:245}
];
let W,H,mobile,frame=0,last=0,mode=0,auto=false,marks=true,tween=null,ready=false,drag=false;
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
  m[k+2]=-eye[i]*(f*(c.pers>.6?.44:.955)+1/670);
 }
 for(let i=0;i<4;i++)m[12+i]=[c.cx,c.cy,0,1][i]-m[i]*c.x-m[i+4]*c.y-m[i+8]*c.z;
 return m
}
function preset(i){
 const p=placeAt(i),ratio=W/H,tall=ratio<.87,short=H<570&&ratio>1;
 let a=p.a,e=p.e,[x,y,z]=p.target,cx=0,cy=tall?-.015:.006,pers=.34;
 let s=p.size/Math.min(1.38,ratio*(tall?.96:.92));
 if(i===0||i===4){
  if(i===4){a=tall?0:-90;e=90;pers=0}
  else if(tall){a=-11;e=47;pers=.27}
  else if(short){a=-64;e=26}
  else {a=-56;e=30}
  if(surroundings&&i===0){
   a=tall?-5:short?72:65;e=tall?52:short?33:39;pers=.20;
   x=16;z=-11;
  }
  let c={x,y,z,s:240,a,e,pers,cx:0,cy:0};
  const bounds=surroundings?[...outline.map(([x,z])=>[x,-4,z]),...outline.slice(0,5).map(([x,z])=>[x,21,z]),[-57,22,-124],[1,27,22]]:[...plot.map(([x,z])=>[x,-4,z]),...plot.map(([x,z])=>[x,4,z]),[-24,24,40],[30,15,-40],[-26,15,-40],[2,22,23],[30,15,40]];
  const xfill=surroundings?(tall?.95:i===4?.83:.87):i===4?.74:tall?.94:.85;
  const top=surroundings?(tall?clamp(182/H,.207,.29):short?.16:.172):i===4?(tall?.2:.21):tall?Math.max(.20,Math.min(.265,168/H)):short?.14:.145;
  const bottom=surroundings?(tall?.232:short?.22:.176):i===4?(tall?.19:.16):tall?.21:short?.18:.176;
  for(let n=0;n<4;n++){
   const m=matrix(c),bb=bounds.map(p=>project(p,m)),xs=bb.map(j=>j[0]),ys=bb.map(j=>j[1]);
   let x1=Math.min(...xs),x2=Math.max(...xs),y1=Math.min(...ys),y2=Math.max(...ys);
   c.s*=Math.max((x2-x1)/(W*xfill),(y2-y1)/(H*(1-top-bottom)));
   c.cx+=1-(x1+x2)/W;c.cy+=(y1+y2)/H-(1+top-bottom);
  }
  return c;
 }
 if(active===2&&i===1){
  if(access==='entrada'){
   // Cámara estimada por correspondencias entre la fotografía de 2012,
   // la cornisa, la puerta y los postes de las cadenas.
   const k=Math.min(short?.86:tall?(H<735?.393:.5):.791,ratio*(tall?.835:.702));
   return {a,e,x,y,z,s:39.80/k,pers:.987/k,cx:tall?-.061:.062,cy:.444*k+(tall?(H<735?.353:.298):.07)}
  }
  s=Math.max(p.height,p.size/ratio);
  cx=tall?0:short?.26:.068;cy=tall?.263:.044;
  if(tall){
   const tight=H<750;
   s=Math.max(s,p.height*(tight?1.83:1.67));
   cy=tight?.356:.30;
  }
  return {a,e,x,y,z,cx,cy,s,pers:p.pers}
 }
 if(tall){s=(i===3?(active===2?99:63):44)/ratio;cy=.09}
 if(i===2&&active!==2){e=tall?48:41}
 if(short){s*=.93;cy=0}
 if(active===1&&i===2){
  // Reservar el espacio de la ficha para que no oculte el pedestal ni el reloj.
  if(tall){
   cy=H<750?.326:.286;
   s=Math.max(H<650?110:91,45/ratio);
  }else{
   cx=short?.24:.097;cy=short?.084:.053;
   s=Math.max(short?64:53,68/ratio);
  }
 }
 if(active===2&&i===2){
  if(tall){s=Math.max(97,54/ratio);cy=H<750?.437:.363}
  else {s=short?87:83;cy=-.063;cx=short?.22:.087}
 }
 return {a,e,x,y,z,cx,cy,s,pers}
}
function select(i,now=false,detail='entrada'){
 access=detail;
 mode=i;stage.classList.toggle('plan',mode===4);stopAuto();drag=false;
 const s=placeAt(i),target=preset(i);target.a=cam.a+((target.a-cam.a)%360+540)%360-180;
 $$('#lower button').forEach((el,k)=>el.setAttribute('aria-pressed',k===i));
 $('#details').hidden=!s.text;
 $('#place').innerHTML=s.text?'<strong>'+s.title+'</strong><p>'+s.text+'</p>':'';
 labels.hidden=!!s.text;
 accessButtons();
 {
  const u=new URL(location.href);
  if(i===1&&active===2)u.hash=access;
  else if(i===4)u.hash='planta';
  else if(i===2)u.hash='patio';
  else if(u.hash==='#patio'||u.hash==='#planta')u.hash='';
  else if(Object.hasOwn(views,u.hash.slice(1)))u.hash='';
  if(u.href!==location.href)history.replaceState(history.state,'',u);
 }
 $('#fromPatio').hidden=i!==2;
 $('#palmSource').hidden=i!==2||active!==2;
 hint.style.opacity=i===0?'1':'0';
 if(now||reduced){cam=target;tween=null}else tween={from:{...cam},to:target,time:performance.now(),duration:970};
 request();
}
function redrawShadow(m){
 sc.clearRect(0,0,shadow.width,shadow.height);if(cam.s<65||cam.pers>.6)return;
 sc.save();sc.scale(.55,.55);
 sc.beginPath();
 for(const [x,z] of (showDistrict()?outline:plot)){let [px,py]=project([x,-4.3,z],m);sc.lineTo(px,py)}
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

 const city=showDistrict();
 eras[active].paint(m,W,H,!!tween||auto||pointers.size>0,true,city);
 nameStreets(m);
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
function districtState(){
 district.setAttribute('aria-pressed',String(surroundings));
 district.title=surroundings?'Ocultar el entorno':'Mostrar el entorno';
}
districtState();
district.onclick=()=>{
 if(!ready||loading)return;
 surroundings=!surroundings;districtState();
 select(mode);
};
$('#palmLink').onclick=()=>select(2);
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
const school=$('#school'),period=$('#period'),errorBox=$('#epochError');
const originalMessage=$('#whatsapp').href,originalLabel=canvas.getAttribute('aria-label');
const metaURL=$('link[rel="canonical"]');
const canonical=metaURL.dataset.root||metaURL.href;
const todayURL=new URL('actualidad.html?dia',canonical).href;
const gardenURL=$('#gardenLink').href;
const periodTexts=[
 '',
 'Los seis ventanales apuntados de la capilla se abrían al lateral. La fachada principal miraba a la verja de los jardines.',
 'Desde la galería, la columna de la Inmaculada se alinea con la torre del reloj.',
 'Las galerías cubiertas rodeaban la pista. Más allá de los tejados se distinguen la huerta y la torre metálica.'
];
const eras=epocas.map((e,i)=>({...e,canvas:[canvas,school,$('#today')][i]}));
const ruinNote=$('#modelNote').textContent;
const requested=new URL(location.href).searchParams.get('epoca')??(metaURL.dataset.root?'actualidad':'');
const initial=Math.max(0,eras.findIndex(e=>e.key===requested));
const epochButtons=$$('#epochs button');
const historic=sites.map(s=>({...s}));
const views={
 entrada:{label:'Entrada',title:'La entrada',a:-32.54,e:6.42,target:[-15.06,14.615,51.58],mark:[4.9,5.63,41],text:'Entre las dos escalinatas, la rampa sube desde el aparcamiento hasta las puertas.'},
 iglesia:{label:'Iglesia',title:'La iglesia',a:-22,e:15,target:[-18.7,11,40],size:31,height:35,pers:.32,text:'Tres puertas rojas se abren al descansillo que comunica la iglesia con el colegio.'},
 rampa:{label:'Rampa',title:'La rampa de acceso',a:-19,e:24,target:[-4.68,2.52,44.5],size:28,height:16.5,pers:.34,text:'La rampa sube en dos tramos. El rellano de giro está junto a las escaleras del colegio.'},
 cadenas:{label:'Cadenas',title:'El aparcamiento',a:-18,e:16,target:[-16.5,1.63,66.1],size:21,height:13,pers:.46,text:'Los pilares de piedra y las cadenas delimitan el aparcamiento.'},
 monumento:{label:'Monumento',title:'El monumento',a:-61,e:8,target:[15.18,8.85,45.37],size:19,height:23,pers:.32,text:'El relieve de Manuel Álvarez Laviada mira hacia la calle Cabrales.'}
};
let access='entrada';
function placeAt(i){return active===2&&i===1?views[access]:sites[i]}
function accessButtons(){
 const group=$('#accessViews');
 group.hidden=active!==2||mode!==1;
 if(group.hidden)return;
 const items=Object.keys(views).filter(k=>k!==access);
 group.replaceChildren(...items.map(k=>{
  const button=document.createElement('button');
  button.textContent=views[k].label;
  button.onclick=()=>select(1,false,k);
  return button
 }));
}
const modern=[
 historic[0],views.entrada,
 {title:'La palmera del patio',a:164,e:58,target:[2,7,5],size:73,mark:[1.2,25,23],text:'La palmera de las fotos de despedida sobrevivió a la Guerra Civil. En 2024, tras más de un siglo en el jardín, hubo que talarla por el picudo rojo.'},
 {title:'El campo de fútbol',a:128,e:43,target:[34,2,-69.5],size:136,mark:[34,1,-69.5],text:'El césped ocupa buena parte del antiguo patio de recreo. A un lado quedan las pistas azules y al fondo se ven las cubiertas de los pabellones.'},
 historic[4]
];
let active=0,loading=false;
function updateEpoch(){
 const now=active===2,before=active===1,era=eras[active];
 stage.classList.toggle('restored',before);
 stage.classList.toggle('present',now);
 period.textContent=era.label;
 document.title=now?'La Inmaculada de Gijón hoy · Maqueta 3D':before?'La Inmaculada antes de 1932 · Gijón en 3D':'La Inmaculada de Gijón en 1936 · Maqueta 3D interactiva';
 $('#subtitle').textContent=era.subtitle;
 $('#modelTitle').textContent=era.label+' en Blender';
 $('#modelNote').textContent=before
  ? 'Acércate a la verja del jardín, la capilla neogótica y el reloj del patio. En la vista Jardín puedes comparar el conjunto con dos postales.'
  : now?'Observa las puertas de la iglesia, la escalinata y el jardín interior. Desde arriba se ven las cubiertas y el campo de fútbol.':ruinNote;
 $('#versionLink').href=enlace('comparar',era);
 $('#galleryLink').href=enlace('galeria',era);
 $('#galleryLink').textContent='Ver la galería de '+era.count+' imágenes';
 const download=$('#downloadModel');
 download.href='./assets/'+era.model;
 download.download=era.model.split('-blender')[0]+'.glb';
 download.querySelector('span').textContent='Descargar '+['ruinas de 1936','colegio anterior a 1932','colegio actual'][active]+' · GLB';
 for(const b of epochButtons)b.setAttribute('aria-pressed',String(Number(b.dataset.era)===active));
 $('#gardenLink').setAttribute('aria-label','Ver jardín interior antes de 1932');
 $('#gardenLink').hidden=!before;
 $('#palmLink').hidden=!now;
 $('#palmSource').hidden=!now||mode!==2;
 $('#fromPatio').textContent=before?'Entrar en el jardín':'Ver el jardín antes de 1932';
 const g=new URL(gardenURL);
 if(before)g.searchParams.set('desde','colegio');
 $('#fromPatio').href=$('#gardenLink').href=g.href;
 canvas.setAttribute('aria-label',era.label+'. '+originalLabel);
 for(let i=1;i<=3;i++){
  const s=sites[i]={...(now?modern:historic)[i]};
  if(before)s.text=periodTexts[i];
  const b=hotspot[i-1];
  b.setAttribute('aria-label','Ver '+s.title.toLowerCase());
  b.querySelector('span').textContent=s.title;
 }
 for(const [i,name] of [[1,now?'Entrada':'Capilla'],[3,now?'Campo':'Frontón']]){
  const b=$('[data-view="'+i+'"]');
  b.lastChild.textContent=name;
  if(i===3)b.querySelector('use').setAttribute('href',now?'#field':'#muro');
 }
 accessButtons();
 if(sites[mode].text){
  $('#place strong').textContent=placeAt(mode).title;
  $('#place p').textContent=placeAt(mode).text;
 }
 const link=new URL(location.href),share=new URL(now?todayURL:canonical);
 if(before)share.searchParams.set('epoca','colegio');
 if(link.origin===share.origin){
  link.pathname=share.pathname;
  link.searchParams.delete('epoca');
  if(now)link.searchParams.set('dia','1');
  else link.searchParams.delete('dia');
  if(before)link.searchParams.set('epoca',era.key);
 }else if(active)link.searchParams.set('epoca',era.key);
 else link.searchParams.set('epoca','');
 if(!now&&Object.hasOwn(views,link.hash.slice(1)))link.hash='';
 if(link.href!==location.href)history.replaceState(history.state,'',link);
 const msg=now?'Explora en 3D cómo es hoy el colegio de la Inmaculada de Gijón.':'Explora en 3D el colegio de la Inmaculada de Gijón antes de la guerra.';
 $('#whatsapp').href=active?'https://wa.me/?text='+encodeURIComponent(msg+'\n\n'+share.href):originalMessage;
 const label=now?'Comparar el colegio actual con las dos épocas anteriores':before?'Comparar el colegio con las ruinas de 1936':'Comparar con la foto de la maqueta original';
 $('#compareBtn').setAttribute('aria-label',label);$('#compareBtn').title=label;
}
function busy(value,button){
 loading=value;
 for(const b of [...epochButtons,$('#compareBtn'),$('#changePair')]){
  b.disabled=value;b.setAttribute('aria-busy',String(value&&button===b));
 }
 if(value)errorBox.hidden=true;
}
async function loadModel(i){
 const e=eras[i];
 if(e.paint)return;
 const part=e.street;
 e.paint=await viewer(e.canvas,new URL('assets/'+e.model,import.meta.url).href,
  new URL('assets/entorno-'+part+'.bin?v=calles5',import.meta.url).href);
 if(!e.paint.street){
  errorBox.textContent='No se pudo cargar el entorno. Puedes explorar el colegio.';
  errorBox.hidden=false;setTimeout(()=>errorBox.hidden=true,5000);
 }
}
function failure(e){
 console.error(e);errorBox.textContent='No se ha podido cargar la vista. Pulsa de nuevo para reintentar.';
 errorBox.hidden=false;setTimeout(()=>errorBox.hidden=true,5500)
}
async function switchEpoch(i,button){
 if(loading||i===active)return;
 stopAuto();tween=null;busy(true,button);
 try{
  await loadModel(i);
  eras[active].paint?.release?.();
  active=i;updateEpoch();
  if(!drag&&mode!==0&&mode!==4)select(mode,true,access);
  draw();
 }catch(e){failure(e)}
 finally{busy(false);request()}
}
for(const b of epochButtons)b.onclick=()=>switchEpoch(Number(b.dataset.era),b);

$('#pins').hidden=true;resize();busy(true);
active=initial;updateEpoch();
try{
 try{await loadModel(initial)}
 catch(e){if(!initial)throw e;failure(e);active=0;await loadModel(0);updateEpoch()}
 ready=true;busy(false);$('#pins').hidden=false;$('#load').hidden=true;
 const deepLink=location.hash.slice(1);
 if(deepLink==='patio')select(2,true);
 if(deepLink==='planta')select(4,true);
 if(active===2&&Object.hasOwn(views,deepLink))select(1,true,deepLink);
 window.addEventListener('hashchange',()=>{
  const key=location.hash.slice(1);
  if(key==='patio')select(2);
  if(key==='planta')select(4);
  if(active===2&&Object.hasOwn(views,key))select(1,false,key)
 });
 draw()
}catch(e){console.error(e);$('#load').innerHTML='No se ha podido abrir el modelo. <button class="pill" onclick="location.reload()">Volver a intentar</button>'}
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
const photoFoot=$('.compareFoot p').innerHTML;
let comparingModels=false,reference=1;
async function compare(models=false,left=1){
 if(!ready||loading)return;
 const right=models&&active===2?2:0;
 const toggling=comparison.open;
 busy(true,toggling?$('#changePair'):$('#compareBtn'));
 try{
  if(models)await loadModel(left);
  await loadModel(right);
 }catch(e){if(toggling)comparison.close();failure(e);return}finally{busy(false)}
 if(toggling&&!comparison.open)return;
 reference=left;
 comparingModels=models;
 comparison.classList.toggle('epochs',models);
 $('#comparisonTitle').textContent=right===2?'El colegio antes y ahora':models?'El colegio y las ruinas':'La maqueta original';
 $('.compareHelp').textContent=models?'Desliza la línea para comparar las dos épocas.':'Desliza la línea para comparar la fotografía con la recreación.';
 $('#old').textContent=models?eras[left].label:'Fotografía';
 $('#new').textContent=models?eras[right].label:'Modelo 3D';
 split.setAttribute('aria-label',models?'Porcentaje visible de la vista «'+eras[left].label+'»':'Porcentaje visible de fotografía histórica');
 $('#changePair').hidden=right!==2;
 $('#changePair').textContent=left?'Ver 1936':'Antes de 1932';
 $('.compareFoot p').innerHTML=right===2?'Comparar con otra época':models?'Dos recreaciones en 3D<br><small>Las formas y los colores son aproximados.</small>':photoFoot;
 stopAuto();tween=null;if(dialog.open)dialog.close();
 if(!toggling){comparison.showModal();comparison.scrollTop=0;split.value=48}
 updateSplit();
 const portrait=models&&W/H<.8;
 const aspect=portrait?clamp((W*.94-28)/(H*.94-195),.55,1.3):1403/989;
 const w=portrait?920:1403,h=Math.round(w/aspect),twin=$('#twin');
 $('#pair').style.aspectRatio=w+'/'+h;
 twin.width=w;twin.height=h;
 const ctx=twin.getContext('2d');
 if(models){
  // Conservar exactamente el mismo eje y escala en ambas capturas.
  const m=matrix(cam),ratio=W/H*h/w;
  for(let i=0;i<16;i+=4){
   if(ratio>1)m[i+1]/=ratio;else m[i]*=ratio
  }
  if(!drag&&(mode===0||mode===4)){
   const fill=showDistrict()?1:portrait?Math.min(1.34,.945/Math.min(1,ratio)):1.075;
   for(let i=0;i<16;i+=4){m[i]*=fill;m[i+1]*=fill}
  }
  const other=$('#epochTwin');other.width=w;other.height=h;
  eras[left].paint(m,w,h,false,true,showDistrict());other.getContext('2d').drawImage(eras[left].canvas,0,0,w,h);
  eras[right].paint(m,w,h,false,true,showDistrict())
 }else eras[0].paint(matrixForPhoto(),w,h,false);
 ctx.drawImage(eras[right].canvas,0,0,w,h);
 for(const era of eras)if(era!==eras[active])era.paint?.release?.();
 draw()
}
$('#changePair').onclick=()=>compare(true,1-reference);
function matrixForPhoto(){
 const m=matrix(historicalCamera(1403,989));
 const ratio=W/H*989/1403;
 // La proyección habitual usa la relación del visor. Ajustar solo la escala de la abscisa.
 const cx=2*(621.13-701.5)/1403;
 for(let j=0;j<16;j+=4)m[j]=(m[j]-cx*m[j+3])*ratio+cx*m[j+3];
 return m;
}
$('#compareBtn').onclick=()=>compare(active!==0);
$('#photoOpen').onclick=$('#photoLink').onclick=()=>compare(false);
$('#compareClose').onclick=()=>comparison.close();
comparison.onclick=e=>{if(e.target===comparison&&!(e.clientX>=comparison.offsetLeft&&e.clientX<=comparison.offsetLeft+comparison.offsetWidth&&e.clientY>=comparison.offsetTop&&e.clientY<=comparison.offsetTop+comparison.offsetHeight))comparison.close()};
$('#matchView').onclick=()=>{
 comparison.close();if(comparingModels)return;
 if(active){eras[active].paint?.release?.();active=0;updateEpoch()}
 select(0,true);cam=historicalCamera(W,H);drag=true;hint.style.opacity=0;
 if(marks)labels.click();request();
};
