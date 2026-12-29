'use strict';
const $=id=>document.getElementById(id),fmt=n=>n.toLocaleString('es-ES',{minimumFractionDigits:1,maximumFractionDigits:1}),pct=n=>fmt(n*100)+' %';
const big=n=>['Real Madrid','Barcelona'].includes(CLUBS[n]);
function tally(goals,minute=90){
  let l=0,v=0;
  for(const g of goals){if(Math.abs(g)>minute)break;if(g>0)l++;else v++}
  return [l,v];
}
function measure(goals){
  let t=0,d=0,ie=0,open=0;
  for(const g of [...goals,90]){
    const b=Math.abs(g);
    ie+=100*([1,.75,.1][Math.abs(d)]||0)*((b/90)**3-(t/90)**3);
    if(Math.abs(d)<2)open+=b-t;
    t=b;d+=Math.sign(g)
  }
  return {ie,open};
}
const all=LIGA.map(([id,y,date,l,v,g])=>{
 const [h,a]=tally(g);
 return {id,y,date,l,v,g,h,a,...measure(g)}
});
const eras=['1980–89','1990–99','2000–09','2010–19','2020–25'];
const seasons=['1980-81 a 1989-90','1990-91 a 1999-00','2000-01 a 2009-10','2010-11 a 2019-20','2020-21 a 2025-26'];
let cut=80,series;
function calculate(m){
 const rows=Array.from({length:5},()=>[{w:0,n:0},{w:0,n:0}]);
 for(const r of all){
   if(big(r.l))continue;
   const [l,v]=tally(r.g,m);if(l!==v)continue;
   const c=rows[Math.floor((r.y-1980)/10)][big(r.v)?0:1];
   c.n++;c.w+=Number(r.a>r.h);
 }
 rows.flat().forEach(c=>c.p=c.w/c.n);
 return rows;
}
function draw(){
 const w=Math.max(280,$('chart').clientWidth),narrow=w<470,h=narrow?228:267,x=i=>27+i*(w-57)/4,y=p=>h-34-(h-62)*p/.7;
 let svg='<svg role="img" aria-label="Victorias de los visitantes tras empate en el '+cut+'. Valores completos en la tabla de recuentos." viewBox="0 0 '+w+' '+h+'">';
 for(let k=0;k<=60;k+=20)svg+='<path d="M12 '+y(k/100)+' H'+(w-12)+'" stroke="#d4d7d4" stroke-width="1" stroke-dasharray="'+(k?'4 5':'none')+'"/>';
 series.forEach((s,i)=>svg+='<text x="'+x(i)+'" y="'+(h-7)+'" text-anchor="middle" fill="#4a5961" font-size="'+(narrow?11:13)+'">'+(narrow?['80–89','90–99','00–09','10–19','20–25'][i]:eras[i])+'</text>');
 for(let j=1;j>=0;j--){
  const color=j?'#425667':'#cf202c';
  svg+='<polyline stroke="'+color+'" stroke-width="'+(j?2.5:3.5)+'" points="'+series.map((s,i)=>x(i)+','+y(s[j].p)).join(' ')+'"/>';
  series.forEach((s,i)=>{
    const a=s[j],cx=x(i),cy=y(a.p);
    svg+='<g fill="'+color+'"><title>'+a.w+' de '+a.n+'</title>'+(j?'<rect x="'+(cx-4)+'" y="'+(cy-4)+'" width="8" height="8"/>':'<circle cx="'+cx+'" cy="'+cy+'" r="5.5"/>')+'<text font-weight="800" text-anchor="middle" font-size="'+(narrow?12:15)+'" x="'+cx+'" y="'+(cy+(j?19:-13))+'">'+fmt(a.p*100)+'%</text></g>';
  })
 }
 $('chart').innerHTML=svg+'</svg>';
}
function setCut(m){
 cut=m;series=calculate(m);
 $('minute').textContent=m;
 for(const b of $('cuts').children)b.setAttribute('aria-pressed',parseInt(b.textContent)===m);
 const a=series[0][0],b=series[4][0];
 $('prompt').textContent='De los partidos que estaban empatados al terminar el minuto '+m+', ¿cuántos acabó ganando el visitante?';
 $('callout').innerHTML='<h3>Victorias del Madrid o el Barça</h3><div class="nums">'+fmt(a.p*100)+'% <svg><use href="#arrow"/></svg> <span class="red">'+fmt(b.p*100)+'%</span></div><p>En los 80 ganaron <b>'+a.w+' de '+a.n+'</b> visitas que llegaron empatadas al '+m+'′. En las seis últimas temporadas ganaron <b>'+b.w+' de '+b.n+'</b>.</p>';
 $('counts').innerHTML='<table><thead><tr><th>Temporadas</th><th>Madrid o Barça</th><th>Otros visitantes</th></tr></thead><tbody>'+series.map((s,i)=>'<tr><td>'+seasons[i]+'</td>'+s.map(c=>'<td>'+c.w+' de '+c.n+' ('+pct(c.p)+')</td>').join('')+'</tr>').join('')+'</tbody></table><p class="fine">Victorias visitantes sobre partidos empatados en el minuto elegido. En el gráfico, los años indican el inicio de cada temporada.</p>';
 draw()
}
$('cuts').onclick=e=>{if(e.target.tagName==='BUTTON')setCut(parseInt(e.target.textContent))};
window.addEventListener('resize',()=>{if(!$('inicio').hidden)draw()});
const pair=[['Liga · 2 de enero',[34,75],['Abelardo','Míner']],['Copa · 4 de enero',[-3,-9,-28],['Amor','Sergi','Julio Salinas']]];
let timer;
function stop(){clearInterval(timer);timer=null;$('play').textContent='▶︎';$('play').setAttribute('aria-label','Reproducir ambos partidos')}
function twin(){
 const t=+$('reloj').value;
 $('tiempo').textContent=t===90?'Fin':t+'′';
 $('doble').innerHTML=pair.map(([title,g,n])=>'<div class="side"><div class="eyebrow">'+title+'</div><div class="score">Sporting <b>'+tally(g,t).join(' - ')+'</b> Barça</div><small>'+g.map((v,i)=>Math.abs(v)<=t?'<strong>'+n[i]+' '+Math.abs(v)+'′</strong>':'').filter(Boolean).join(' · ').replace(/^$/,'Sin goles')+'</small></div>').join('');
 $('relato').textContent=t<3?'Dos inicios a cero.':t<9?'Amor adelanta al Barcelona en Copa.':t<28?'Sergi marca el segundo. En Liga sigue el empate.':t<34?'En Liga aún no ha marcado nadie. En Copa, Julio Salinas ya ha hecho el tercero.':t<75?'Abelardo adelanta al Sporting en Liga. En Copa se mantiene el 0-3.':'El gol de Míner deja el 2-0 de Liga. Dos días después, el Barça gana 0-3 en Copa.';
 if(t>=90)stop()
}
$('reloj').oninput=()=>{stop();twin()};
$('play').onclick=()=>{
 if(timer){stop();return}
 if(+$('reloj').value>=90)$('reloj').value=0;
 twin();$('play').textContent='Ⅱ';$('play').setAttribute('aria-label','Pausar');
 timer=setInterval(()=>{$('reloj').value=+$('reloj').value+1;twin()},240)
};
const names=CLUBS.map((n,i)=>i).sort((a,b)=>CLUBS[a].localeCompare(CLUBS[b],'es'));
const shortDate=d=>String(d).replace(/(....)(..)(..)/,'$3/$2/$1');
function options(id,choices,sel){
 const el=$(id);el.replaceChildren();choices.forEach(([n,t])=>el.add(new Option(t,n)));
 if(choices.some(([v])=>String(v)===String(sel)))el.value=sel;
}
options('home',names.map(n=>[n,CLUBS[n]]),CLUBS.indexOf('Sporting de Gijón'));
let list=[],selected=null,page=0;
const size=5;
function filter(wanted){
 const local=+$('home').value;
 const pool=all.filter(r=>r.l===local);
 const vis=new Set(pool.map(r=>r.v));
 options('away',[[-1,'Todos los rivales'],...(!big(local)?[[-2,'Madrid y Barça']]:[]),...names.filter(n=>vis.has(n)).map(n=>[n,CLUBS[n]])],$('away').value||CLUBS.indexOf('Barcelona'));
 const v=+$('away').value;
 const sub=pool.filter(r=>v===-1||(v===-2?big(r.v):r.v===v));
 const available=new Set(sub.map(r=>Math.floor((r.y-1980)/10)));
 options('era',[[-1,'Todas las temporadas'],...seasons.map((s,i)=>[i,s]).filter(([i])=>available.has(i))],$('era').value||-1);
 const era=+$('era').value;
 list=sub.filter(r=>era<0||Math.floor((r.y-1980)/10)===era);
 const typ=$('order').value;
 list.sort((a,b)=>(typ==='recent'?b.date-a.date:typ==='old'?a.date-b.date:typ==='close'?b.ie-a.ie:a.ie-b.ie)||b.date-a.date);
 const n=list.length,tied=list.filter(r=>{const [h,a]=tally(r.g,80);return h===a});
 $('ntotal').textContent=n+(n===1?' partido':' partidos');
 $('summary').innerHTML='<div><b>'+list.filter(r=>r.h>=r.a).length+' de '+n+'</b><span>El local puntuó</span></div><div><b>'+fmt(list.reduce((t,r)=>t+r.ie,0)/n)+'</b><span>Índice medio sobre 100</span></div><div><b>'+tied.length+'</b><span>Empates al 80′</span></div>';
 const pos=Math.max(0,list.findIndex(r=>r.id===wanted));
 page=Math.floor(pos/size);
 pick(list[pos])
}
function renderList(){
 $('games').replaceChildren();
 list.slice(page*size,(page+1)*size).forEach(r=>{
   const b=document.createElement('button');b.className='choice';b.setAttribute('aria-pressed',r.id===selected.id);
   b.innerHTML='<span>'+shortDate(r.date)+'</span><span>'+CLUBS[r.v]+'</span><b>'+r.h+' - '+r.a+'</b>';
   b.onclick=()=>{pick(r);$('games').querySelector('[aria-pressed=true]').focus({preventScroll:true});if(window.innerWidth<=820)$('match').scrollIntoView({block:'nearest'})};$('games').append(b)
 });
 $('pg').textContent=(page+1)+' / '+Math.ceil(list.length/size);
 $('prev').disabled=page===0;$('next').disabled=(page+1)*size>=list.length
}
function pick(r){
 selected=r;renderList();
 $('match').innerHTML='<div class="matchHead"><a href="https://www.bdfutbol.com/es/p/p.php?id='+r.id+'" target="_blank" rel="noopener">'+shortDate(r.date)+' ↗</a><button id="gameShare"><svg><use href="#share"/></svg>Compartir partido</button></div><div class="score"><span>'+CLUBS[r.l]+'</span><b id="score"></b><span>'+CLUBS[r.v]+'</span></div><div class="clock"><output id="out" for="slider"></output><input id="slider" aria-label="Minuto del partido" type="range" min="0" max="90" value="90"></div><div class="events">'+(r.g.length?'Goles '+r.g.map((m,i)=>'<button data-m="'+Math.abs(m)+'" title="'+(m>0?CLUBS[r.l]:CLUBS[r.v])+'">'+Math.abs(m)+'′ · '+tally(r.g.slice(0,i+1)).join('-')+'</button>').join(''):'Sin goles')+'</div><div class="total"><span>Índice de Emoción</span><b>'+fmt(r.ie)+'<small> / 100</small></b></div><div class="fine">'+r.open+' de 90 minutos con empate o ventaja mínima. El índice corresponde al partido completo.</div>';
 function update(){
   const t=+$('slider').value;
   $('score').textContent=tally(r.g,t).join(' - ');$('out').textContent=t===90?'Fin':t+'′';
   for(const b of document.querySelectorAll('.events button'))b.classList.toggle('on',+b.dataset.m<=t)
 }
 $('slider').oninput=update;update();
 document.querySelector('.events').onclick=e=>{if(e.target.dataset.m){$('slider').value=e.target.dataset.m;update()}};
 $('gameShare').onclick=()=>share(r)
}
$('prev').onclick=()=>{page--;pick(list[page*size])};$('next').onclick=()=>{page++;pick(list[page*size])};
for(const id of ['home','away','era','order'])$(id).onchange=()=>{
 if(id==='home'||id==='away')$('era').value=-1;
 filter();
 if(location.hash.startsWith('#partido-'))history.replaceState(null,'','#archivo');
};
function loadGame(id){
 const r=all.find(g=>g.id===id);if(!r)return;
 $('home').value=r.l;$('away').add(new Option(CLUBS[r.v],r.v));$('away').value=r.v;$('era').value=-1;filter(id)
}
function share(r){
 const local=location.protocol==='file:';
 const url=new URL(location.href);url.search='';url.hash=r?'partido-'+r.id:location.hash==='#articulo'?'articulo':'';
 const msg=r?CLUBS[r.l]+' '+r.h+'–'+r.a+' '+CLUBS[r.v]+' · '+shortDate(r.date)+' · Índice de Emoción '+fmt(r.ie)+'/100':'Minuto 80 · ¿Cuándo dejamos de creer que podíamos ganar?';
 $('status').textContent='';$('desc').textContent=local?'Vista local. Puedes copiar el texto. En la web publicada se compartirá el enlace.':msg;
 $('link').value=local?msg:url.href;
 $('copy').textContent=local?'Copiar texto':'Copiar enlace';
 $('dialog').showModal();$('link').select()
}
$('shareBtn').onclick=()=>share(null);
$('copy').onclick=async()=>{
 $('link').select();
 try{await navigator.clipboard.writeText($('link').value);$('status').textContent='Copiado'}
 catch{try{if(!document.execCommand('copy'))throw Error();$('status').textContent='Copiado'}catch{$('status').textContent='Selecciona y copia el texto'}}
};
function menu(open){$('menu').classList.toggle('show',open);$('menuBtn').setAttribute('aria-expanded',open)}
$('menuBtn').onclick=()=>menu(!$('menu').classList.contains('show'));
$('menu').onclick=()=>menu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
function route(){
 menu(false);stop();
 const post=location.hash==='#articulo';
 $('inicio').hidden=post;$('articulo').hidden=!post;
 document.title=post?'El empate que ya no sabe igual · Minuto 80':'Minuto 80 · ¿Cuándo dejamos de creer que podíamos ganar?';
 if(!post)draw();
 const deep=location.hash.match(/^#partido-(\d+)$/);
 if(deep)loadGame(+deep[1]);
 const target=$(deep?'archivo':location.hash.slice(1));
 if(target)requestAnimationFrame(()=>target.scrollIntoView({behavior:'instant'}))
}
setCut(80);twin();$('order').value='old';filter(15520);route();window.addEventListener('hashchange',route)
