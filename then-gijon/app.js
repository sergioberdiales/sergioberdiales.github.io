const $=id=>document.getElementById(id),panel=$('panel'),box=$('body');
const svg=p=>'<svg viewBox="0 0 24 24">'+p+'</svg>',playIcon=svg('<path d="M6 3v18l15-9z" fill="currentColor"/>');
const symbols=[
'<path fill="currentColor" stroke="none" d="M1 7Q5 6 11 11Q16 3 24 4Q17 6 14 13Q12 17 6 17L2 20L4 15Q6 13 8 13Q5 9 1 7"/>',
'<rect x="3" y="4" width="17" height="16" rx="1.5"/><path d="M6 8h11M6 16h4m3-4h4m-4 4h4"/><path stroke-width="1" fill="currentColor" d="M5.5 11H10v2.7H5.5z"/>',
'<rect x="1" y="4.3" width="22" height="15.4" rx="5" fill="#fff9ee" stroke="none"/><path fill="#ed4939" stroke="none" d="M10 8v8l6.5-4z"/>',
'<path d="M4 5L18 2l3 15-14 3z" fill="#e47742" stroke="#fff6da"/><path d="M5 4l16 2-2 16L3 20z" fill="#fffae6" stroke="none"/><path d="M7 6.5l12 1.4-1.1 9.5-12-1.5z" fill="#73c5ca" stroke="none"/><circle cx="15.5" cy="10.5" r="1.5" fill="#ffdf84" stroke="none"/><path d="M6 16l5-5 2 3 2-1 3 4.5z" fill="#176078" stroke="none"/>'
];
const labels=['Gorjeo','Prensa','Vídeos','Recuerdos','Cambiar día','Sobre THEN'];
const icon=i=>'<span class="ico c'+i+'">'+svg(symbols[i])+'</span>';
$('dock').innerHTML=labels.slice(0,4).map((l,i)=>'<button data-open="'+i+'">'+icon(i)+l+'</button>').join('');
const parse=s=>Number(s.slice(0,2))*60+Number(s.slice(3)),pad=n=>String(n).padStart(2,'0'),fmt=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60));
const readable=d=>{let s=new Date(d.fecha+'T12:00:00').toLocaleDateString('es-ES',{dateStyle:'full'});return s[0].toUpperCase()+s.slice(1)};
let index=0,day,minute,seconds=0,events,running=false,rate=1,previous,photos={},mode;
const rates=[1,60,300,900];
function select(i){
 index=i;day=dias[i];running=false;rate=1;
 events=[day.posts,day.news,day.videos].flatMap((a,k)=>a.map(r=>({t:parse(r[0]),k,r}))).filter(e=>e.t>0).sort((a,b)=>a.t-b.t);
 $('date').textContent=readable(day);seek(parse(day.inicio));panel.close();
}
function seek(m){
 minute=Math.min(1439,Math.max(0,m));seconds=0;
 if(minute===1439)running=false;
 $('time').value=minute;$('time').style.setProperty('--p',minute/1439*100+'%');$('time').setAttribute('aria-valuetext',fmt(minute));
 $('hour').textContent=fmt(minute);
 let e=events.filter(e=>e.t<=minute).at(-1);
 let k=e?.k??2,r=e?.r;
 $('alert').dataset.open=k;
 $('alert').innerHTML=icon(k)+'<div class="msg"><div class="mid"><b>'+labels[k]+(!k?' · '+vecinos[r[1]][0]:'')+'</b><small>'+(r?r[0]:'00:00')+'</small></div><p>'+(r?(k===2?r[1]:r[2]):'La videoteca de hoy ya está disponible.')+'</p></div>';
 $('prev').disabled=!minute;$('next').disabled=minute===1439;
 const light=Math.min(1,Math.max(0,(minute-360)/160),Math.max(0,((index===1?1210:1350)-minute)/150));
 $('scene').style.filter='brightness('+(0.43+.57*light)+') saturate('+(0.65+.35*light)+') hue-rotate('+((1-light)*29+(index===1?-8:0))+'deg)';
 state();
}
function state(){
 $('play').innerHTML=running?svg('<path d="M5 4h5v16H5zm9 0h5v16h-5z"/>'):playIcon;
 $('play').title=running?'Pausar':minute===1439?'Volver a medianoche':'Reproducir el día';$('play').setAttribute('aria-label',$('play').title);
 $('speed').textContent=rates[rate]+'×';$('speed').setAttribute('aria-label','Cambiar velocidad. Ahora '+rates[rate]+' veces');
}
$('speed').onclick=()=>{rate=(rate+1)%rates.length;state()};
$('play').onclick=()=>{if(minute===1439)seek(0);running=!running;state()};
$('time').oninput=e=>{running=false;seek(+e.target.value)};
$('prev').onclick=()=>seek(events.filter(e=>e.t<minute).at(-1)?.t??0);
$('next').onclick=()=>seek(events.find(e=>e.t>minute)?.t??1439);
previous=performance.now();
setInterval(()=>{let now=performance.now(),delta=(now-previous)/1000;previous=now;
 if(!running||panel.open||document.hidden)return;
 seconds+=Math.min(.5,delta)*rates[rate];if(seconds>=60){let remaining=seconds%60;seek(minute+Math.floor(seconds/60));seconds=remaining}},125);
const visible=r=>parse(r[0])<=minute;
const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let cache={};function get(k){try{return localStorage.getItem('then.'+k)??cache[k]??''}catch{return cache[k]??''}}
function put(k,v){cache[k]=v;try{localStorage.setItem('then.'+k,v);return true}catch{return false}}
const heart=svg('<path d="M12 21L3 12C-2 5 7 0 12 6C17 0 26 5 21 12Z"/>');
const external=(u,t)=>'<a href="'+u+'" target="_blank" rel="noopener noreferrer">'+t+'</a>';
const empty='<p>Aún es de madrugada. Avanza hasta el siguiente aviso con el botón que hay a la derecha de reproducir.</p>';
function social(){
 return '<p class="note">Gijón · Personajes y mensajes ficticios creados con IA. Tus respuestas son privadas.</p>'+ (day.posts.filter(visible).reverse().map(([h,id,t])=>{
 const [name,nick,color]=vecinos[id],key=index+'-'+h,like=!!get('like'+key),replies=JSON.parse(get('reply'+key)||'[]');
 return '<article class="post"><div class="avatar" style="background:'+color+'">'+name.split(' ').map(s=>s[0]).slice(0,2).join('')+'</div><div style="flex:1;min-width:0"><b>'+name+'</b> <small>· '+h+'<br>@'+nick+'</small><p>'+t+'</p><button class="react '+(like?'on':'')+'" data-like="'+key+'" aria-pressed="'+like+'" aria-label="Me gusta">'+heart+'<span>'+(id*3+parse(h)%19+1+Number(like))+'</span></button><button class="react" data-reply="'+key+'">'+svg('<path d="M4 17a9 9 0 1 1 5 3l-6 2z"/>')+' Responder</button><div id="thread'+key+'">'+replies.filter(a=>a.m<=minute).map(a=>'<div class="comment"><small>Tú · '+fmt(a.m)+'</small><br>'+safe(a.t)+'</div>').join('')+'</div><form hidden id="form'+key+'"><textarea required maxlength="280" placeholder="Tu respuesta…" aria-label="Tu respuesta"></textarea><button class="primary">Guardar respuesta</button></form></div></article>'}).join('')||empty)
}
function show(m){
 mode=m;$('heading').textContent=labels[m];$('sub').textContent=m===4?'Gijón · Tres días para explorar':m===5?'Una máquina del tiempo de bolsillo':readable(day).split(', ')[1]+' · '+fmt(minute);
 if(m===4)box.innerHTML=dias.map((d,i)=>'<button class="day '+(i===index?'active':'')+'" data-day="'+i+'"><b>'+readable(d)+'</b><span>'+d.nota+' · '+d.inicio+'</span><span>'+d.titulo+'</span></button>').join('')+'<p class="note">Cada día empieza en una hora sugerida. Desliza la barra del reloj para visitar cualquier otro momento.</p>';
 if(m===0)box.innerHTML=social();
 if(m===1)box.innerHTML='<p class="note">Resúmenes basados en la prensa de la fecha. Horas de reparto simuladas. Los enlaces abren la hemeroteca externa.</p>'+(day.news.filter(visible).reverse().map(([h,cat,t,p,u,source])=>'<article class="story"><small>'+cat+' · '+h+'</small><h2>'+t+'</h2><p>'+p+'</p>'+external(u,source||'El País · Leer original')+'</article>').join('')||empty)+'<p>'+external(pais+'hemeroteca/portadas-papel/el-pais/'+day.fecha+'/','Portada impresa de El País')+'</p>';
 if(m===2)box.innerHTML='<p class="note">'+(index===2?'YouTube · Selección de vídeos publicados hasta hoy.':'RTVE · Cintas de archivo. El horario de aparición en THEN es orientativo.')+' Los vídeos se abren fuera de THEN y pueden incluir recomendaciones actuales.</p><input type="search" id="search" placeholder="Buscar en estos vídeos" aria-label="Buscar en estos vídeos">'+day.videos.filter(visible).reverse().map(([h,t,p,u])=>'<a class="video" target="_blank" rel="noopener noreferrer" href="'+u+'"><span class="screen">'+playIcon+'</span><span><b>'+t+'</b>'+p+'</span></a>').join('')+'<p id="none" hidden>No hay coincidencias en esta selección.</p>';
 if(m===3){let key='note'+index;
 box.innerHTML='<h3>¿Dónde estabas ese día?</h3><p class="note">Escribe lo que recuerdes de la fecha o añade una foto de tu archivo personal.</p><textarea maxlength="4000" aria-label="Mi recuerdo" id="memory" placeholder="Por aquel entonces…">'+safe(get(key))+'</textarea><button class="primary" id="save">Guardar recuerdo</button> <small role="status" id="result"></small><p class="note" style="margin-top:12px">El texto queda en este navegador. Para borrarlo, guarda la nota en blanco.</p><label>Foto del día<input type="file" id="file" accept="image/*"></label><p class="note">Elige tú una foto de esta fecha. Solo se muestra durante la sesión y no se sube a ningún servidor.</p><div id="photo"></div>';
 $('save').onclick=()=>{$('result').textContent=put(key,$('memory').value)?'Guardado en este dispositivo':'Solo en esta sesión'};
 $('file').onchange=()=>{const f=$('file').files[0];if(!f)return;if(photos[index])URL.revokeObjectURL(photos[index]);photos[index]=URL.createObjectURL(f);photo()};photo()
 }
 if(m===5)box.innerHTML='<h3>Recorre las 24 horas</h3><p>Arrastra la barra o salta entre avisos con los botones a ambos lados de reproducir. Pulsa la velocidad para cambiarla. A 60×, cada segundo equivale a un minuto. A 900× recorres el día en 96 segundos.</p><p>Abre el aviso o toca un icono. El tiempo se detiene mientras lees. Prueba a volver atrás y verás desaparecer los mensajes que todavía no se han escrito.</p><h3>Qué es real y qué es ficción</h3><p>Prensa y Vídeos son selecciones documentadas, con enlaces a páginas externas de hoy. Las horas de entrega son una recreación. Gorjeo es una red social imaginaria, incluso en los años ochenta. Sus vecinos, sus mensajes y las reacciones iniciales son ficticios, preparados con IA para estos tres días.</p><p>La vista de San Lorenzo es una ilustración creada con IA. La luz es ambiental y no reproduce la meteorología real.</p><h3>Privacidad</h3><p>Las notas, respuestas y favoritos se guardan en este navegador. Las fotos desaparecen al recargar la página. THEN no consulta tus cuentas personales.</p>';
 if(!panel.open)panel.showModal();panel.scrollTop=0;
}
function photo(){$('photo').innerHTML=photos[index]?'<img alt="Mi foto" src="'+photos[index]+'"><button class="link" id="remove">Quitar foto</button>':'';if($('remove'))$('remove').onclick=()=>{URL.revokeObjectURL(photos[index]);delete photos[index];$('file').value='';photo()}}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const {open,day:d,like,reply}=b.dataset;
 if(open!==undefined)show(+open);
 if(d!==undefined)select(+d);
 if(like){let val=!get('like'+like);put('like'+like,val?'1':'');b.classList.toggle('on',val);b.setAttribute('aria-pressed',val);let s=b.querySelector('span');s.textContent=Number(s.textContent)+(val?1:-1)}
 if(reply){let f=$('form'+reply);f.hidden=!f.hidden;if(!f.hidden)f.elements[0].focus();f.onsubmit=ev=>{ev.preventDefault();let t=f.elements[0].value.trim();if(!t)return;let arr=JSON.parse(get('reply'+reply)||'[]');arr.push({m:minute,t});put('reply'+reply,JSON.stringify(arr));$('thread'+reply).insertAdjacentHTML('beforeend','<div class="comment"><small>Tú · '+fmt(minute)+'</small><br>'+safe(t)+'</div>');f.reset();f.hidden=true}}
});
box.addEventListener('input',e=>{if(e.target.id!=='search')return;const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');let count=0;document.querySelectorAll('.video').forEach(v=>{let found=norm(v.innerText||v.textContent).includes(norm(e.target.value.trim()));v.style.display=found?'flex':'none';if(found)count++});$('none').hidden=!!count});
panel.addEventListener('click',e=>{if(e.target!==panel)return;let r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()});
select(0);
