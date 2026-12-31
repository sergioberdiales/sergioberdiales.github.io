const visitor=location.hash.slice(1), greeting=/^[A-Za-z]{1,14}$/.test(visitor)?"Hola, "+visitor+".":"¡Hola!"
const $=q=>document.querySelector(q), main=$('main'), dialog=$('dialog'),names=['Inicio','Mi cámara','Aprende a mirar','Experimenta','Misiones']
const lessons=[
['flor','Composición','Elige protagonista','Haz que la mirada vaya justo donde tú quieres.','Busca una flor entre muchas. Haz una foto de todas y otra en la que solo una destaque contra el cielo.','Agáchate y mira detrás de la flor. Si hay una rama que molesta, muévete un palmo.','Enséñale las dos fotos a alguien. ¿En qué se fijó primero? El color y el contraste atraen la mirada.'],
['mar','Encuadre','Juega con el horizonte','¿Cuánto cielo necesita tu foto?','En San Lorenzo, haz una foto con mucho cielo y otra con mucha agua. Mantén recta la línea del mar.','Coloca el horizonte cerca de la línea superior o inferior de una cuadrícula de tres filas.','Si hay reflejos, prueba a centrarlo. La simetría puede ser justo lo que buscas.'],
['japon','Perspectiva','Sigue las líneas','Descubre caminos que guían la mirada.','Busca una calle peatonal. Desde la acera, encuadra dos líneas que parezcan juntarse al fondo.','Mira los bordes de los edificios de la foto. Recorre con el dedo las líneas del suelo. ¿Dónde acabas?','Prueba a bajar la cámara hasta las rodillas. Observa cuánto espacio ocupa ahora el suelo.'],
['luz','Luz','La hora de las sombras','Descubre cómo cambia una escena con la luz.','Pon una taza junto a una ventana. Haz una foto con la luz de frente sobre la taza y otra con la luz de lado.','Muévete alrededor de la taza. Fíjate en el borde que separa la luz de la sombra.','La luz lateral revela el relieve. ¿En cuál parece más redonda la taza?'],
['gato','Punto de vista','A la altura de sus ojos','Cambia de altura sin tocar el zoom.','Hazle una foto de pie a tu gato. Ponte ahora a su altura y repítela.','Inclina la pantalla para ver bien desde abajo. Mira qué aparece detrás de sus orejas.','Desde arriba ves el suelo. Desde abajo entras en su mundo. ¿Qué versión cuenta mejor cómo es?'],
['calle','Color','Una noche de cine','Cuenta algo con dos colores.','Busca un escaparate iluminado al atardecer y encuadra juntos un color cálido y otro frío.','Apoya los codos y espera a que el encuadre esté despejado.','Prueba el blanco y negro en Ayuda creativa. ¿Sigue teniendo el mismo ambiente?']]
const missions=[
['gato','En casa','Un retrato con bigotes','Fotografía a Coco o a Moustache desde su altura.','Pon la RP en A+ y busca luz de ventana. Deja que tu modelo elija dónde ponerse.','Haz una foto desde arriba y otra a su altura. Comprueba que el recuadro de enfoque queda sobre la cara.','Espera a que te mire para hacer una tercera. Amplía los ojos al revisar. ¿Cuál guardarías?'],
['mar','Gijón','Tres formas de ver el mar','Cuenta un paseo por San Lorenzo en tres fotos.','A 24 mm enseña dónde estás.','A 50 mm busca una escena que esté pasando.','A 105 mm aísla un detalle. Ordena las fotos para contar tu paseo.'],
['japon','Japón','Un día en rojo','Busca un hilo de color durante el viaje.','Encuentra un detalle rojo en una calle.','Haz que ese color se repita en una foto de comida y otra de un edificio.','Junta las tres. ¿En qué orden las pondrías en tu álbum?'],
['flor','En casa','Tu habitación en miniatura','Enseña tu habitación sin que se vea entera.','Escoge tres objetos que hablen de ti.','Fotografía una parte de cada uno junto a una ventana.','¿Puede papá reconocerlos solo por tus fotos?'],
['luz','Gijón','Dos miradas','Un paseo, dos cámaras y el mismo lugar.','Elige un rincón de Cimavilla con papá.','Tenéis cinco minutos para hacer una foto cada uno sin mirar la del otro.','Enseñadlas a la vez. ¿Qué vio el otro que se te había escapado?'],
['calle','Japón','Después de la lluvia','Dale la vuelta a la ciudad.','Busca un charco desde un lugar seguro y seco.','Encuadra solo el reflejo. Prueba tres alturas.','Elige la foto que más cueste reconocer como reflejo.']]
let done=[],page=0,slide=0,filter='Todas'
try{done=JSON.parse(localStorage.miradaProgreso1||'[]')}catch{}
const btn=(a,b)=>'<button class="pill" onclick="'+a+'">'+b+'</button>',tag=t=>'<div class="tag">'+t+'</div>',details=(a,b)=>'<details><summary>'+a+'</summary><p>'+b+'</p></details>'
function cards(m=false,n=6){return '<div class="cards">'+(m?missions:lessons).slice(0,n).map(([img,k,t,d],i)=>m&&filter!='Todas'&&filter!=k?'':'<button class="card" onclick="openCard('+i+','+m+')"><img alt="" src="'+img+'.jpg">'+tag(k+(m&&done.includes(i)?' · ✓ Hecha':''))+'<h3>'+t+'</h3><p>'+d+'</p></button>').join('')+'</div>'}
function show(s){$('section').innerHTML=s;if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
function openCard(i,m){let [img,k,t,d,a,b,c]=(m?missions:lessons)[i];show(tag(k)+'<h2>'+t+'</h2><img class="cover" alt="" src="'+img+'.jpg">'+(m?'<ol>'+[a,b,c].map(x=>'<li>'+x+'</li>').join('')+'</ol>'+btn('toggleDone('+i+')',done.includes(i)?'Desmarcar misión':'¡Misión cumplida!'):'<b>Pruébalo</b><p>'+a+'</p>'+details('Una pista',b)+details('Quiero saber más',c)+btn('openCard('+((i+1)%6)+',false)','Otra lección')))}
function toggleDone(i){done=done.includes(i)?done.filter(j=>j!=i):[...done,i];try{localStorage.miradaProgreso1=JSON.stringify(done)}catch{}dialog.close();render()}
function hero(i){slide=i;let [img,k,t,d]=missions[i];$('.hero').innerHTML='<img class="'+(i?'':'cat')+'" alt="" src="'+img+'.jpg">'+(i?'':'<div class="focus"></div>')+tag('Misión · '+k+(done.includes(i)?' · ✓ Hecha':''))+'<h1>'+[''+greeting+'<br><i>¡A por esa foto!</i>','Tres formas de<br><i>ver el mar</i>','Japón en<br><i>rojo</i>'][i]+'</h1><p>'+d+'</p>'+btn('openCard('+i+',true)',done.includes(i)?'Ver misión':'Empezar misión')+'<div class="dots">'+[0,1,2].map(j=>'<button aria-label="'+missions[j][2]+'" class="'+(i==j?'on':'')+'" onclick="hero('+j+')"></button>').join('')+'</div>'}
const camera=[
['Antes de salir','Coloca la correa, comprueba la batería y la tarjeta y quita la tapa. Sujeta el cuerpo con la derecha y apoya el objetivo en la palma izquierda. Mantén los codos cerca del cuerpo.'],
['Pon el dial en A+','Busca el símbolo verde A+ en la rueda superior. Enciende la cámara y acepta el aviso si aparece. La RP se ocupa de la exposición. Tú decides qué entra en la foto.'],
['Gira el zoom','Gira el aro ancho marcado con números. En 24 cabe mucho paisaje. En 105 puedes aislar un detalle. Prueba ambos sin moverte.'],
['Enfoca y dispara','Mira por el visor o en la pantalla. Pulsa el disparador hasta la mitad y mira dónde aparece el recuadro. Si tu protagonista está quieto, busca la confirmación verde. Termina de pulsar suavemente.'],
['Revisa la foto','Pulsa el botón con el triángulo de reproducción. Separa dos dedos sobre la pantalla para ampliar la zona importante. Pulsa el disparador a medias para volver.'],
['Prueba la Ayuda creativa','En A+ pulsa Q y elige Luminosidad. Prueba dos valores y confirma con SET. Para probar el desenfoque, separa al modelo del fondo y usa el extremo largo del zoom. El objetivo limita cuánto puedes abrir el diafragma.']]
function help(){show(tag('Canon EOS RP')+'<h2>¿Qué ha pasado?</h2>'+[
['No se enciende la pantalla','Aparta la mano del sensor junto al visor. Pulsa el disparador a medias. Si sigue apagada, comprueba el interruptor y la batería.'],
['Sale nítido el fondo','Toca tu protagonista en la pantalla con el disparo táctil desactivado. Si estás muy cerca, aléjate un poco y vuelve a enfocar.'],
['Todo sale movido','Busca más luz y apoya los codos. Si solo se mueve el protagonista, prueba SCN · Deportes con buena luz.'],
['La cara sale oscura','Gira a tu modelo hacia la ventana. En A+ también puedes pulsar Q y subir Luminosidad en Ayuda creativa.'],
['No consigo desenfocar el fondo','Usa 105 mm, separa al modelo varios pasos de la pared y acércate hasta encuadrar su cara. Enfoca los ojos.'],
['He tocado algo','Vuelve al símbolo verde A+. Si cambiaste un efecto, entra en Ayuda creativa, pulsa el botón con el asterisco y confirma el restablecimiento.']].map(x=>details(...x)).join(''))}
const gridHelp='Pulsa MENU y ve a la pestaña amarilla de la llave inglesa, página 4. Entra en <b>Vista inf. disparo</b>, abre <b>Mostrar retícula</b> y selecciona <b>3×3</b> con SET. Mira por el visor o en la pantalla. Las líneas te sirven para encuadrar y no se graban en la foto. <a target="_blank" rel="noopener" href="https://gdlp01.c-wss.com/gds/4/0300034174/03/EOS_RP_Advanced_User_Guide_ES.pdf#page=390">Manual de la RP, pág. 390</a>.'
camera.splice(2,0,['Activa las guías de composición',gridHelp])
const scenes=[
['gato','Retrato',1.62,757/1100,'Lleva un ojo del gato a uno de los cruces de arriba. Si alguien mira de lado, deja más espacio hacia donde mira.','¿Prefieres que el gato te mire desde el centro o que se vea más pared a un lado?','Centrado','Ojo en el cruce',[.5,.38,.5,.5],[.43,.38,1/3,1/3]],
['mar','Paisaje',1.1,2247/1500,'Busca la línea donde acaba el mar. Si lo que te gusta es la ola, sube el horizonte. Si lo que te gusta es el cielo, bájalo.','¿Qué cambia en la foto cuando das dos tercios del espacio al agua?','Más mar','Más cielo',[.5,.48,.5,1/3],[.5,.48,.5,2/3]],
['calle','Simetría',1.55,2/3,'Sigue las luces de la calle hasta el fondo. Prueba a colocar ese punto justo en el centro y luego en un cruce.','Al centrar el punto donde se juntan las líneas, los dos lados de la calle pueden equilibrarse. ¿Qué versión te invita más a entrar?','En el centro','En un cruce',[.525,.53,.5,.5],[.525,.53,1/3,2/3]],
['luz','Espacio',1.75,2/3,'Pon la cabaña cerca del cruce inferior derecho. Mira el espacio que queda a su izquierda. Aunque no haya objetos, el agua cuenta algo.','¿En cuál parece más solitaria la cabaña? ¿Qué ganas al dejar más lago a la vista?','En el centro','Con más lago',[.69,.794,.5,.5],[.69,.794,2/3,2/3]]]
let scene=0,x=0,y=0,base,drag
const lab=()=>`<section class="lab"><div class="tag">Aprende a mirar · Taller</div><h2>La regla de los tercios</h2>
<p>Imagina un tablero de tres en raya sobre tu foto. Dos líneas verticales y dos horizontales forman <b>nueve partes iguales</b>. Prueba a colocar lo que más te interesa sobre una línea o en uno de los <b>cuatro cruces</b> amarillos.</p>
<div class="tabs">${scenes.map((s,i)=>'<button onclick="pick('+i+')">'+s[1]+'</button>').join('')}</div>
<div class="bench"><div><div class="frame" tabindex="0" role="group" aria-label="Mueve la foto arrastrando o con las flechas del teclado"><img draggable="false" alt=""><svg viewBox="0 0 300 200" aria-hidden="true"><path d="M100 0V200M200 0V200M0 66.667H300M0 133.333H300" stroke="white" stroke-width=".8"/>${[100,200].map(a=>[66.667,133.333].map(b=>'<circle cx="'+a+'" cy="'+b+'" r="4" fill="#ffdb59" stroke="#573e15" stroke-width=".7"/>').join('')).join('')}</svg></div>
<div class="switch"><label><input type="checkbox" checked onchange="$('.frame svg').style.display=this.checked?'block':'none'"> Ver guías</label><button onclick="preset(0)">Reiniciar</button></div></div>
<div><h3 id="task"></h3><p id="prompt"></p><div class="tabs"><button onclick="preset(0)"></button><button onclick="preset(1)"></button></div>
<div class="actions"><button onclick="saveA()">Guardar A</button><button class="pill" onclick="compareAB()">Comparar A y B</button></div><p class="muted" id="hint" aria-live="polite">A es el encuadre inicial. Arrastra la foto para crear B. Puedes guardar otro punto de partida.</p></div></div>
<div id="pair" hidden></div>
${details('¿Cómo activo la cuadrícula en mi RP?',gridHelp)}
${details('Antes de disparar · Cuatro preguntas','<b>¿Qué quiero enseñar?</b> Elige una cosa que te llame la atención.<br><br><b>¿Dónde la coloco?</b> Prueba el centro y un cruce. Mira hacia dónde va la acción.<br><br><b>¿Qué distrae?</b> Recorre las cuatro esquinas con la mirada. Da un paso para quitar una farola detrás de una cabeza.<br><br><b>¿Y si cambio de altura?</b> Haz otra foto desde abajo y elige cuál te gusta más.')}
</section>`
function pos([a,b,c,d]){let s=scenes[scene];return [c-a*s[2],d-b*s[2]*1.5*s[3]]}
function movePhoto(u,v){
let s=scenes[scene];x=Math.min(0,Math.max(1-s[2],u));y=Math.min(0,Math.max(1-s[2]*s[3]*1.5,v))
$('.frame img').style.cssText='width:'+100*s[2]+'%;left:'+100*x+'%;top:'+100*y+'%'
$('#pair').hidden=true
}
function preset(n){movePhoto(...pos(scenes[scene][8+n]))}
function pick(n){
scene=n;let s=scenes[n];drag=null
document.querySelectorAll('.lab>.tabs button').forEach((b,j)=>{b.classList.toggle('active',j===n);b.setAttribute('aria-pressed',j===n)})
$('.frame img').src=s[0]+'.jpg';$('.frame img').alt=['Gato mirando de frente','Ola junto a la costa','Calle con luces de colores','Cabaña junto al lago'][n]
$('#task').textContent='Prueba a mover la foto';$('#prompt').textContent=s[4]
document.querySelectorAll('.bench .tabs button').forEach((b,j)=>b.textContent=s[6+j])
preset(0);base=[x,y];$('#hint').textContent='A es el encuadre inicial. Arrastra la foto para crear B o pulsa un ejemplo. Puedes guardar otro punto de partida.'
}
function saveA(){base=[x,y];$('#pair').hidden=true;$('#hint').textContent='A guardado para esta prueba. Mueve la foto y compara los dos encuadres.'}
function compareAB(){
if(Math.hypot(base[0]-x,base[1]-y)<.001) preset(Math.hypot(...pos(scenes[scene][8]).map((v,i)=>v-base[i]))<.01?1:0)
let s=scenes[scene],p=$('#pair')
p.innerHTML='<h3>¿Cuál te gusta más?</h3><div class="duo">'+[base,[x,y]].map(([u,v],i)=>'<div><b>'+['A','B'][i]+'</b><div class="crop"><img alt="Encuadre '+['A','B'][i]+'" src="'+s[0]+'.jpg" style="width:'+100*s[2]+'%;left:'+100*u+'%;top:'+100*v+'%"></div></div>').join('')+'</div><p>'+s[5]+'</p>'
p.hidden=false;p.scrollIntoView({block:'nearest'})
}
function initLab(){
pick(0);let f=$('.frame')
f.onpointerdown=e=>{f.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,x,y,e.pointerId]}
f.onpointermove=e=>{if(drag&&e.pointerId===drag[4])movePhoto(drag[2]+(e.clientX-drag[0])/f.clientWidth,drag[3]+(e.clientY-drag[1])/f.clientHeight)}
f.onlostpointercapture=()=>drag=null
f.onkeydown=e=>{let d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];if(d){e.preventDefault();movePhoto(x+d[0]*.02,y+d[1]*.02)}}
}

function render(){
$('nav').innerHTML=names.map((x,i)=>'<button class="'+(page==i?'active':'')+'" onclick="go('+i+')">'+x+'</button>').join('')
let title=t=>'<div class="row"><h2>'+t+'</h2></div>'
main.innerHTML=[
'<div class="hero"></div><div class="row"><h2>Aprende a mirar</h2><button class="muted" onclick="go(2)">Ver todo</button></div><button class="guide" onclick="go(2)"><svg viewBox="0 0 60 42" fill="none" stroke="#235148"><rect x="1" y="1" width="58" height="40" rx="4"/><path d="M20 1V41M40 1V41M1 14H59M1 28H59"/><circle cx="40" cy="14" r="5" fill="#ffbe56"/></svg><span><span class="tag">Taller interactivo</span><strong>La regla de los tercios</strong></span></button><br>'+cards(false,3),
'<div class="poster">'+tag('Mi cámara · RF 24–105 mm')+title('Tu Canon EOS RP')+'<p>Ten la cámara a mano. Abre cada paso y pruébalo con algo que tengas cerca.</p>'+camera.map(a=>details(...a)).join('')+btn('openCard(0,true)','Probar con un retrato')+'<p><a href="https://gdlp01.c-wss.com/gds/4/0300034174/03/EOS_RP_Advanced_User_Guide_ES.pdf#page=34" target="_blank" rel="noopener">Ver los botones en el manual de Canon (PDF)</a></p></div>',
lab()+title('Seis ideas para practicar')+cards(),
'<div class="poster">'+title('Juega con el encuadre')+'<p>Desde el mismo sitio, ¿qué dejarías fuera de la foto?</p><div class="pic"><img src="luz.jpg" alt="Cabaña junto a un lago entre montañas" style="transform-origin:64% 77%"></div><label for="zoom">Zoom · <b id="mm">24 mm</b></label><input id="zoom" type="range" min="24" max="105" value="24" oninput="zoomPic(this.value)"><label><input type="checkbox" onchange="this.closest(\'main\').querySelector(\'.pic\').classList.toggle(\'grid\',this.checked)"> Mostrar cuadrícula de tercios</label><p class="muted">Simulación por recorte de una foto de referencia. El zoom cambia cuánto ves. Para cambiar la perspectiva, mueve los pies.</p>'+btn('openCard(1,true)','Probar con la cámara')+'</div>',
'<div class="row"><h2>Misiones</h2><span>'+done.length+' de 6 completadas</span></div><div class="tabs">'+['Todas','En casa','Gijón','Japón'].map((x,i)=>'<button class="'+(filter==x?'active':'')+'" onclick="choose('+i+')">'+x+'</button>').join('')+'</div>'+cards(true)+'<p class="muted">Tu progreso se guarda en este navegador si permite almacenamiento local.</p>'
][page]+'<footer>Canon EOS RP · RF 24–105 mm &nbsp; / &nbsp; Fotos de ejemplo de Unsplash</footer>'
if(page===2)initLab();if(!page)hero(slide)}
function choose(i){filter=['Todas','En casa','Gijón','Japón'][i];render()}
function zoomPic(v){$('#mm').textContent=v+' mm';$('.pic img').style.transform='scale('+v/24+')'}
function go(p){page=p;filter='Todas';render();scrollTo(0,0);let u=new URL(location.href);if(p===2)u.searchParams.set('taller','tercios');else u.searchParams.delete('taller');history.replaceState(null,'',u)}
if(new URLSearchParams(location.search).get('taller')==='tercios')page=2
render()
