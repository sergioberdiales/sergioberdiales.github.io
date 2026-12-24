import {viewer} from './motor.js?v=epocas1';
import {epoca,enlace} from './epocas.js?v=epocas1';
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
const view=$('#view'),wrap=$('main'),range=$('#range');
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let W,H,cam,pose,paint,tween,request,mode=false,portion=.5,compare=false,single=0;

const rad=Math.PI/180;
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

const project=(p,m)=>{
 const x=p[0],y=p[1],z=p[2];
 const d=1/(m[3]*x+m[7]*y+m[11]*z+m[15]);
 return [(1+(x*m[0]+y*m[4]+z*m[8]+m[12])*d)*W/2,(1-(x*m[1]+y*m[5]+z*m[9]+m[13])*d)*H/2,d]
};
const plot=[[-34,-124],[-34,105],[34,42],[84,-17],[84,-124]]
const cityLimits=[[-61,-138],[-61,118],[-41,133],[-17,133],[100,12],[100,-138]]
let district=false
function streets(on){
 district=on;const button=$('#district')
 button.setAttribute('aria-pressed',String(on))
 button.title=on?'Ocultar el entorno':'Mostrar el entorno'
 button.setAttribute('aria-label',button.title)
}
$('#district').onclick=()=>{streets(!district);choose(pose===9?9:0)}
const shadow=$('#shadow'),sc=shadow.getContext('2d')
let manual=false,spin=false,prevTime=0
const today=epoca.key==='actualidad',before=epoca.key==='colegio'
document.title='La Inmaculada · '+epoca.label
$('#era').textContent=epoca.label
$('#eraSubtitle').textContent=epoca.subtitle
$('#back').href=today?'./actualidad.html?dia':before?'./1936.html?epoca=colegio':'./1936.html'
const gallery=$('.source a')
gallery.href=enlace('galeria')
gallery.textContent='Galería de '+epoca.count+' imágenes'
view.setAttribute('aria-label',epoca.title+'. Usa las flechas para girar, más y menos para ampliar e Inicio para volver al conjunto.')
if(before||today)$('#method').textContent='El botón de edificios muestra el entorno urbano en las vistas de conjunto y planta. '+(before?'La maqueta combina fotografías y postales de distintas fechas. Las cubiertas, los materiales y la vegetación son interpretaciones.':'Los relieves, la vegetación y los acabados de los edificios son aproximaciones visuales sobre la planta digital anterior.')
const views=before?[
 ["Conjunto","cube",9,4,-17,-56,31,210,210,"El jardín de la entrada, los patios de recreo y la huerta ocupan la misma parcela que puedes recorrer en las otras dos épocas."],
 ["Fachada","fa",0,10.8,40,-14,8,71,35,"Desde el jardín se ven las tres plantas del colegio y el hastial de la capilla. El verde de los parterres y el color del revoco son aproximaciones."],
 ["Capilla","ch",-24,11.8,35,-29,12,38,33,"La portada neogótica da al jardín. En el lateral, los contrafuertes separan seis grandes ventanales apuntados."],
 ["Verja","pu",-27.7,2.52,93.31,-12,9,13,9,"Los dos machones de la entrada enmarcan una cancela. La forja interpreta la silueta que se distingue en las fotos del jardín."],
 ["Patio","court",2,9.8,2,162,43,69,55,"La torre, la imagen y el arco se alinean en una postal de la Colección Vinck. Puedes comparar ambas postales en la vista Jardín."],
 ["Reloj","tower",2,18.3,21,173,21,19,19,"El reloj mira al patio de la Virgen. Sobre la esfera se distingue el pequeño campanil."],
 ["Frontón","ball",-0.2,4.7,-77,-141,32,83,56,"El muro y sus contrafuertes dividen el espacio de recreo."],
 ["Galerías","gallery",10,4.6,-103,-40,17,36,23,"Las galerías porticadas daban refugio en los días de lluvia."],
 ["Huerta","field",47,5,-80,137,37,96,62,"Los caminos de la huerta rodean la torre metálica. Las hileras de árboles y los cultivos son una interpretación."],
 ["Planta","map",25,2,-10,-90,90,241,140,"La vista cenital permite seguir las cubiertas, el jardín de la entrada y el trazado de los dos patios."]
]:today?[
 ["Conjunto","cube",9,4,-17,-56,31,210,210,"Compara las dos versiones desde el mismo punto. La fachada mira hacia la explanada y el campo de fútbol ocupa el extremo opuesto del recinto."],
 ["Entrada","fa",-4.9,10,42,-23,11,54,30,"La entrada reúne las tres puertas rojas de la iglesia, el acceso al colegio y el muro curvo que da a Cabrales."],
 ["Iglesia","ch",-18.7,11,40,-22,15,31,31,"Fíjate en las ménsulas bajo los ventanales, el medallón sobre la puerta central y los pequeños salientes del friso."],
 ["Rampa","ramp",-4.68,2.52,44.5,-19,24,28,16.5,"El recorrido cambia de sentido junto a la escalinata y desemboca en el rellano que comunica el colegio con la iglesia."],
 ["Cadenas","chain",-16.5,1.63,66.1,-18,16,21,13,"La alineación de postes de piedra y cadenas rodea el damero del aparcamiento."],
 ["Monumento","monument",15.18,8.85,45.37,-61,8,21,23,"La escalinata gira bajo el muro curvo del monumento del Simancas. La cruz y el relieve miran hacia la calle Cabrales."],
 ["Jardín","court",2,7,3,164,58,50,44,"El camino central atraviesa los parterres hasta la imagen de la Inmaculada. La palmera histórica se taló en 2024."],
 ["Torre","tower",1.22,15.2,20,157,24,36,30,"La galería acristalada se levanta sobre el cuerpo octogonal. Desde aquí se aprecia el encuentro de las cubiertas del claustro."],
 ["Campo","field",34,2,-69.5,128,43,131,84,"Las pistas azules quedan junto a las aulas. Al otro lado del campo se distinguen los lucernarios y los paneles solares de los pabellones."],
 ["Planta","map",25,2,-10,-90,90,241,140,"En planta se aprecia la relación entre el chaflán de la entrada, las cuatro alas del colegio y las instalaciones deportivas."]
]:[
 ['Conjunto','cube',9,4,-17,-56,31,210,210,'El conjunto reúne la iglesia y las cuatro crujías del colegio, el patio, el frontón y las galerías que cierran el campo.'],
 ['Fachada','fa',-2,10.6,40,-15,13,69,32,'El frente del jardín une la portada de la capilla y el ala de trece ejes. Gira a la derecha para seguir la rotura de la cornisa.'],
 ['Capilla','ch',-18,10,26,-43,23,62,38,'Las seis ventanas apuntadas del muro lateral se abren entre los contrafuertes. La fachada del jardín mantiene el perfil a dos aguas.'],
 ['Nave','pu',-23.6,9,20,-133,48,50,45,'El derrumbe de la cubierta permite ver la nave desde arriba y seguir las dos filas de ventanales.'],
 ['Patio','court',2,9.3,12.5,151,38,53,39,'La palmera ocupa el patio entre las galerías de ladrillo. Acércate a la base para ver las arcadas y las vigas caídas detrás.'],
 ['Torre','tower',2.2,12.1,21,201,23,26,26,'En el cuerpo octogonal de la torre de la escalera se conserva el hueco circular del reloj.'],
 ['Frontón','ball',-.2,4.7,-77,-141,32,83,56,'El paño del frontón mantiene los impactos y el coronamiento irregular de la referencia. Los contrafuertes se ven mejor desde el pabellón derruido.'],
 ['Galerías','gallery',10,4.6,-103,-40,17,36,23,'Las dos series de arcos se encuentran en el fondo del recreo. Se distinguen las tejas de los faldones, las cornisas y las basas de los pilares.'],
 ['Campo','field',47,3,-73,63,37,116,79,'Al otro lado del frontón, la galería larga y el pabellón del campo cierran el solar.'],
 ['Planta','map',25,2,-10,-90,90,241,140,'La vista cenital permite comparar la huella de todos los edificios y la relación de las zonas abiertas con el perímetro.']
]
$('.presets').innerHTML=views.map(([name,icon],i)=>'<button data-go="'+i+'" aria-pressed="false"><svg aria-hidden="true"><use href="#'+icon+'"/></svg>'+name+'</button>').join('')
function overview(c){
 c.s=220;c.cx=c.cy=0
 const outline=district?cityLimits:plot
 const bounds=[...outline.map(([x,z])=>[x,-4.1,z]),...outline.map(([x,z])=>[x,district?13:4,z]),[-24,24,40],[30,15,-40],[-26,15,-40],[2,22,23],[30,15,40],[-28,6,-119],[80,6.6,-119],[80,6.6,-18]]
 for(let j=0;j<5;j++){
   const m=matrix(c),bb=bounds.map(p=>project(p,m)),xs=bb.map(j=>j[0]),ys=bb.map(j=>j[1])
   const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys)
   const f=Math.max((right-left)/(W*(H<340?.86:.932)),(bottom-top)/(H*.934))
   c.s*=f
   c.cx+=(1-(left+right)/W)/f;c.cy+=((top+bottom)/H-1)/f
 }
 return c
}
function preset(i){
 const tall=W/H<.94||innerWidth<470&&innerHeight>innerWidth
 let [name,icon,x,y,z,a,e,width,height]=views[i],pers=i===9?0:i===0?.19:i===1?.099:.175
 if(i===0&&district){a=65;e=38;x=17;z=-11}
 if(i===9&&W/H<1.02)a=0
 if(i===0&&W/H<1.17){a=-13;e=48}
 if(tall){
   const mob=today?[null,[-5,10,42,-29,13,48,37],[-19,11,40,-19,12,22,32],[-4.7,2.6,44.5,-13,36,24.5,17],[-16.5,1.63,66.1,-18,18,19.5,15],[15.18,8.85,45.37,-63,9,16,24],[3,7,1,166,63,38,53],[1.22,15.1,20,165,23,21,31],[34,2,-69.5,94,58,80,113]]:before?[null,[-3,9,39.6,-40,21,54,60],[-23,11,34,-26,14,24,34],[-27.7,2.45,93.3,-13,9,7.5,8],[2,9,5,171,45,38,54],[2,18.7,21,171,19,14,20],[-1,4.2,-79,-160,40,44,55],[12.5,2.1,-104,-28,25,22,25],[47,4,-80,166,54,54,76]]:[null,[-3,8.8,39.6,-40,24,53,60],[-22,10,31,-31,21,29,39],[-24,10.25,22,-163,54,25,51],[2,8.35,12.5,168,34,32,39],[2,12.2,21,192,18,17.4,27],[-1,4.2,-79,-160,40,44,55],[12.5,2.1,-104,-28,25,22,25],[45,3,-68,12,44,71,104]]
   if(mob[i])[x,y,z,a,e,width,height]=mob[i]
 }
 let s=Math.max(height,width*H/W)
 if(tall&&i===1){pers=.055}
 if(i===8&&!tall&&!epoca.key){z=-64;s=Math.max(84,133*H/W)}
 const c={x,y,z,a,e,s,pers,cx:0,cy:0}
 return i===0||i===9?overview(c):c
}
function limits(){
 cam.e=clamp(cam.e,3,90)
 cam.s=clamp(cam.s,Math.max(4.5,5*H/W),Math.max(420,285*H/W))
 cam.x=clamp(cam.x,-57,110);cam.y=clamp(cam.y,-28,48);cam.z=clamp(cam.z,-151,129)
}
function choose(i,animate=true){
 pause();if(i!==0&&i!==9)streets(false);pose=i;manual=false;const goal=preset(i)
 $$('.presets button').forEach((el,k)=>el.setAttribute('aria-pressed',String(i===k)))
 const title=views[i][0]
 const el=$('[data-go="'+i+'"]');if(el&&el.parentElement.scrollWidth>el.parentElement.clientWidth)el.scrollIntoView({block:'nearest',inline:'nearest'})
 $('#name').textContent=title;$('#no').textContent=String(i+1).padStart(2,'0')+' / 10'
 $('#tit').textContent=i===0?epoca.title:title;$('#note').textContent=views[i][9]
 if(!cam||!animate||reduce.matches){cam=goal;tween=null}
 else{goal.a=cam.a+((goal.a-cam.a)%360+540)%360-180;tween={from:{...cam},goal,start:performance.now()}}
 draw()
}
function draw(){if(!request&&paint)request=requestAnimationFrame(render)}
function pause(){
 if(!spin)return
 spin=false;$('#solo').setAttribute('aria-pressed','false')
}
$('#solo').onclick=()=>{
 if(spin){pause();draw();return}
 tween=null;spin=true;prevTime=performance.now();$('#solo').setAttribute('aria-pressed','true');draw()
}
function underlay(m){
 sc.clearRect(0,0,shadow.width,shadow.height)
 if(cam.s<60)return
 sc.save();sc.scale(.55,.55);sc.globalAlpha=clamp((cam.s-60)/25,0,1)
 sc.beginPath()
 for(const [x,z]of (district?cityLimits:plot)){let [px,py]=project([x,-4.18,z],m);sc.lineTo(px,py)}
 sc.closePath()
 sc.shadowColor='rgba(53,38,27,.45)';sc.shadowBlur=H/cam.s*2.7;sc.shadowOffsetY=H/cam.s*1.1;sc.shadowOffsetX=H/cam.s
 sc.fillStyle='#594737';sc.fill();sc.shadowBlur=H/cam.s*.63;sc.shadowOffsetY=.6;sc.fill();sc.restore()
}
function render(now){
 request=0
 if(tween){
  const u=clamp((now-tween.start)/790,0,1),k=u*u*(3-2*u)
  for(const key in cam)cam[key]=tween.from[key]+(tween.goal[key]-tween.from[key])*k
  cam.s+=Math.sin(Math.PI*u)*.168*Math.min(tween.goal.s,tween.from.s)
  if(u>=1)tween=null;else draw()
 }else if(spin){cam.a+=Math.min(60,now-prevTime)*.011;prevTime=now;draw()}
 if((pose===0||pose===9)&&!tween&&!manual)overview(cam)
 limits()
 const m=matrix(cam)
 underlay(m)
 paint(m,W,H,!!tween||down.size>0||spin,true,district,compare?portion:single)
}
function resize(){
 if(W===wrap.clientWidth&&H===wrap.clientHeight)return
 const prevW=W,prevH=H
 W=wrap.clientWidth;H=wrap.clientHeight
 if(!(W&&H))return
 shadow.width=Math.ceil(.55*W);shadow.height=Math.ceil(.55*H)
 if(!cam)choose(0,false)
 else if(!manual||tween)choose(pose,false)
 else {cam.s*=Math.max(1,H/W)/Math.max(1,prevH/prevW);draw()}
}
function pan(dx,dy){
 manual=true
 const {right,up}=basis(cam)
 ;['x','y','z'].forEach((k,i)=>cam[k]+=cam.s/H*(up[i]*dy-right[i]*dx))
}
function zoom(f,x=W/2,y=H/2){
 pause();tween=null;let old=cam.s
 cam.s*=f;limits()
 const d=1-old/cam.s
 pan((x-W*(1+cam.cx)*.5)*d,(y-H*(1-cam.cy)*.5)*d)
 draw()
}
function moveMode(on){mode=on;view.classList.toggle('pan',on);$('#pan').setAttribute('aria-pressed',on)}
const down=new Map()
view.onpointerdown=e=>{
 if(e.button!==0&&e.button!==1)return;
 pause();tween=null;view.setPointerCapture(e.pointerId)
 down.set(e.pointerId,{x:e.clientX,y:e.clientY})
}
const pair=()=>{
 const [a,b]=Array.from(down.values())
 return {x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,d:Math.max(12,Math.hypot(a.x-b.x,a.y-b.y))}
}
view.onpointermove=e=>{
 const last=down.get(e.pointerId);if(!last)return
 tween=null
 const both=down.size>1?pair():null
 const dx=e.clientX-last.x,dy=e.clientY-last.y
 last.x=e.clientX;last.y=e.clientY
 if(both){
  const next=pair(),r=view.getBoundingClientRect()
  pan(next.x-both.x,next.y-both.y)
  zoom(both.d/next.d,next.x-r.left,next.y-r.top)
 }else if(mode||e.shiftKey||e.buttons&4)pan(dx,dy)
 else{cam.a-=dx*.255;cam.e+=dy*.16}
 draw()
}
view.onlostpointercapture=view.onpointercancel=view.onpointerup=e=>{down.delete(e.pointerId);draw()}
view.onwheel=e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY*.0015,-.4,.4)),e.offsetX,e.offsetY)}
view.ondblclick=e=>zoom(.55,e.offsetX,e.offsetY)
for(const el of $$('button[data-go]'))el.onclick=()=>choose(+el.dataset.go)
view.oncontextmenu=e=>e.preventDefault()
window.addEventListener('blur',()=>{down.clear();pause();draw()})
$('#pan').onclick=()=>moveMode(!mode)
$('#plus').onclick=()=>zoom(.76)
$('#minus').onclick=()=>zoom(1/.76)
$('#reset').onclick=()=>{moveMode(false);choose(pose)}
$('#about').onclick=()=>{pause();$('#info').showModal()}
$('.close').onclick=()=>$('#info').close()
$('#info').onclick=e=>{const box=$('#info').getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)$('#info').close()}
function split(q){
 portion=clamp(q,0,1)
 range.setAttribute('aria-valuenow',Math.round(portion*100))
 $('#split').style.setProperty('--p',portion*100+'%')
 $('#old').hidden=portion*W<Math.min(145,108+W*.033)
 $('#new').hidden=(1-portion)*W<Math.min(123,80+W*.033)
 draw()
}
function selectVersion(v){
 compare=v===0;single=v===1?1:0
 $('#split').hidden=!compare
 for(const el of $$('[data-version]'))el.setAttribute('aria-pressed',String(+el.dataset.version===v))
 if(compare)split(.5);else draw()
}
for(const el of $$('[data-version]'))el.onclick=()=>selectVersion(+el.dataset.version)
range.onpointerdown=e=>{range.setPointerCapture(e.pointerId);range.focus({preventScroll:true})}
range.onpointermove=e=>{if(range.hasPointerCapture(e.pointerId))split((e.clientX-wrap.getBoundingClientRect().left)/W)}
range.onkeydown=e=>{
 let v={ArrowLeft:portion-.025,ArrowRight:portion+.025,Home:0,End:1}[e.key]
 if(v!==undefined){e.preventDefault();e.stopPropagation();split(v)}
}
window.addEventListener('keydown',e=>{
 if($('#info').open)return
 if(e.key==='Escape'&&compare){selectVersion(2);$('#blender').focus();return}
 if(e.key==='+'||e.key==='=')zoom(.8)
 else if(e.key==='-')zoom(1.25)
 else if(e.key==='Home')choose(0)
 else if(/^Arrow/.test(e.key)){
    pause();tween=null
    if(e.key==='ArrowRight')cam.a+=4
    if(e.key==='ArrowLeft')cam.a-=4
    if(e.key==='ArrowUp')cam.e+=3
    if(e.key==='ArrowDown')cam.e-=3
    draw()
 }else return
 e.preventDefault()
})
resize()
new ResizeObserver(()=>{resize();split(portion)}).observe(wrap)

try{
 paint=await viewer(view,'./assets/'+epoca.model,'./assets/entorno-'+epoca.street+'.bin?v=calles5','./assets/'+epoca.original)
 if(!paint.street)$('#district').hidden=true
 $('#load').hidden=true
 draw()
}catch(err){
 console.error(err)
 $('#load').classList.add('fail')
 $('#load').textContent='No se ha podido abrir la maqueta. Recarga la página para volver a intentarlo.'
}
