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
function render(){
$('nav').innerHTML=names.map((x,i)=>'<button class="'+(page==i?'active':'')+'" onclick="go('+i+')">'+x+'</button>').join('')
let title=t=>'<div class="row"><h2>'+t+'</h2></div>'
main.innerHTML=[
'<div class="hero"></div><div class="row"><h2>Aprende a mirar</h2><button class="muted" onclick="go(2)">Ver las 6 lecciones</button></div>'+cards(false,3),
'<div class="poster">'+tag('Mi cámara · RF 24–105 mm')+title('Tu Canon EOS RP')+'<p>Ten la cámara a mano. Abre cada paso y pruébalo con algo que tengas cerca.</p>'+camera.map(a=>details(...a)).join('')+btn('openCard(0,true)','Probar con un retrato')+'<p><a href="https://gdlp01.c-wss.com/gds/4/0300034174/03/EOS_RP_Advanced_User_Guide_ES.pdf#page=34" target="_blank" rel="noopener">Ver los botones en el manual de Canon (PDF)</a></p></div>',
title('Aprende a mirar')+cards(),
'<div class="poster">'+title('Juega con el encuadre')+'<p>Desde el mismo sitio, ¿qué dejarías fuera de la foto?</p><div class="pic"><img src="luz.jpg" alt="Cabaña junto a un lago entre montañas" style="transform-origin:64% 77%"></div><label for="zoom">Zoom · <b id="mm">24 mm</b></label><input id="zoom" type="range" min="24" max="105" value="24" oninput="zoomPic(this.value)"><label><input type="checkbox" onchange="this.closest(\'main\').querySelector(\'.pic\').classList.toggle(\'grid\',this.checked)"> Mostrar cuadrícula de tercios</label><p class="muted">Simulación por recorte de una foto de referencia. El zoom cambia cuánto ves. Para cambiar la perspectiva, mueve los pies.</p>'+btn('openCard(1,true)','Probar con la cámara')+'</div>',
'<div class="row"><h2>Misiones</h2><span>'+done.length+' de 6 completadas</span></div><div class="tabs">'+['Todas','En casa','Gijón','Japón'].map((x,i)=>'<button class="'+(filter==x?'active':'')+'" onclick="choose('+i+')">'+x+'</button>').join('')+'</div>'+cards(true)+'<p class="muted">Tu progreso se guarda en este navegador si permite almacenamiento local.</p>'
][page]+'<footer>Canon EOS RP · RF 24–105 mm &nbsp; / &nbsp; Fotos de ejemplo de Unsplash</footer>'
if(!page)hero(slide)}
function choose(i){filter=['Todas','En casa','Gijón','Japón'][i];render()}
function zoomPic(v){$('#mm').textContent=v+' mm';$('.pic img').style.transform='scale('+v/24+')'}
function go(p){page=p;filter='Todas';render();scrollTo(0,0)}render()
