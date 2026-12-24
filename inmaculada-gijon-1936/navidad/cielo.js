// Estrellas fijas, halo lunar y dos planos de copos con distinta velocidad.
export function invierno(stars,snow){
  const sky=stars.getContext('2d'),ctx=snow.getContext('2d');
  let w,h,flakes=[],seed;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function size(width,height){
    seed=622;w=width;h=height;
    for(const c of [ctx,sky]){
      const r=c===sky?2:Math.min(devicePixelRatio,1.5);
      c.canvas.width=w*r;c.canvas.height=h*r;c.scale(r,r);
    }
    const a=sky;
    for(let i=0;i<Math.floor(w*h/1500);i++){
      const x=rand()*w,y=rand()*h*.7,s=.26+rand()**5*1.12;
      a.fillStyle='rgba(233,244,255,'+(.35+rand()*.65)+')';
      a.beginPath();a.arc(x,y,s,0,Math.PI*2);a.fill();
      if(s>1.17){
        a.fillStyle='#fffa';a.beginPath();
        a.moveTo(x-3*s,y);a.lineTo(x-.57,y-.52);a.lineTo(x,y-4*s);a.lineTo(x+.57,y-.52);
        a.lineTo(x+3*s,y);a.lineTo(x+.57,y+.52);a.lineTo(x,y+4*s);a.lineTo(x-.57,y+.52);a.fill();
      }
    }
    const x=w*(w/h<1.38?.917:.849),y=h*(w/h<1.24?.322:.267),r=Math.min(w*.031,h*.033);
    const moon=a.createRadialGradient(x,y,0,x,y,6*r);
    for(const [p,c] of [[0,'#fff7d9de'],[.18,'#ffecbb5e'],[.42,'#e1deee26'],[1,'#93b7f600']])moon.addColorStop(p,c);
    a.fillStyle=moon;a.fillRect(x-6*r,y-6*r,r*12,r*12);
    a.fillStyle='#fff9e2';a.beginPath();a.arc(x,y,r,0,Math.PI*2);a.fill();
    a.save();a.clip();a.fillStyle='#c0997320';
    for(let i=0;i<125;i++){
      a.beginPath();a.arc(x+2*r*(rand()-.5),y+2*r*(rand()-.5),r*.16*rand(),0,Math.PI*2);a.fill();
    }
    a.restore();
    // Nubes altas, difuminadas cerca del horizonte.
    for(let i=0;i<80;i++){
      const x=rand()*w,y=(.29+rand()*.43)*h;
      const grad=a.createRadialGradient(0,0,0,0,0,1);
      grad.addColorStop(0,i%3?'#ffc9ac12':'#00114422');grad.addColorStop(1,'#ffffff00');
      a.save();a.translate(x,y);a.scale(w*(.12+rand()*.3),h*(.01+.038*rand()));
      a.fillStyle=grad;a.fillRect(-1,-1,2,2);a.restore();
    }
    flakes=Array.from({length:Math.min(550,95+w*h/3400)},()=>({
      x:rand()*w,y:rand()*h,r:(.55+rand()**4*1.78)*Math.min(1,w/650+.38),
      drift:rand()*6.28,alpha:.31+rand()*.65,v:.45+.75*rand()
    }));
  }
  function destello(x,y,r,alpha){
    ctx.save();ctx.translate(x,y);
    ctx.globalAlpha=alpha;
    const aura=ctx.createRadialGradient(0,0,0,0,0,r*2);
    aura.addColorStop(0,'#fffada');aura.addColorStop(.24,'#ffc45066');aura.addColorStop(1,'#ffb22b00');
    ctx.fillStyle=aura;ctx.fillRect(-2*r,-2*r,4*r,4*r);
    ctx.fillStyle='#fffee8';ctx.beginPath();
    for(let i=0;i<4;i++){
      ctx.lineTo(0,-r*(i%2?.72:1.26));ctx.quadraticCurveTo(.039*r,-r*.055,.72*r,0);ctx.rotate(Math.PI/2);
    }
    ctx.fill();ctx.restore();
  }
  function estela(t,area,level){
    const d=area.w,c=area.x,m=area.y,progress=Math.min(1,(level-.62)/.33);
    ctx.save();ctx.globalCompositeOperation='lighter';
    const u=d/710;
    // Un cometa recorre las letras. Al acabar quedan reflejos en el oro del rótulo.
    if(progress<1){
      for(let j=0;j<90;j++){
        const a=progress-j*.0023;
        if(a<=0)break;
        const x=c+(.94*a-.47)*d,y=m+Math.sin(a*7)*d*.032;
        const fade=(1-j/90)*Math.min(1,progress*8,(1-progress)*8);
        if(!j)destello(x,y,31*u,fade);
        const b=Math.sin(j*34.8)*j*u*.31;
        ctx.globalAlpha=fade;ctx.fillStyle=j%4?'#ffe899':'#fff';ctx.beginPath();
        ctx.arc(x,y+b,Math.max(.41,2*(1-j/91)*u),0,6.284);ctx.fill();
      }
    }
    const chispas=[[-.39,-.031],[-.21,-.032],[-.1,.028],[.008,-.041],[.151,.019],[.337,-.044],[.432,.006]];
    chispas.forEach(([a,b],i)=>{
      if(progress<a+.5)return;
      const f=Math.pow(.5+.5*Math.sin(t*2.15+i*4.54),7);
      if(f>.015)destello(c+d*a,m+d*b,(10+14*f)*u,.88*f);
    });
    ctx.restore();
  }
  function draw(t,active,area,level){
    ctx.clearRect(0,0,w,h);
    if(area)estela(t,area,level);
    if(!active)return;
    ctx.fillStyle='#fff';
    for(const f of flakes){
      const x=((f.x+t*8+16*Math.sin(.82*t+f.drift))+w)%(w+12)-6;
      const y=(f.y+t*(18+22*f.r)*f.v)%(h+8)-4;
      ctx.globalAlpha=f.alpha*(.76+.18*Math.sin(t*.58+f.x));
      ctx.beginPath();ctx.arc(x,y,f.r,0,6.284);ctx.fill();
    }
  }
  // Silueta de fondo para las cámaras a ras de calle. Las vistas aéreas
  // conservan la base de la maqueta y el cielo libre a su alrededor.
  const hzn=document.querySelector('#horizon'),back=document.createElement('canvas');
  const paint=hzn.getContext('2d'),b=back.getContext('2d');
  back.width=3072;back.height=1024;
  seed=253;
  const grad=b.createLinearGradient(0,245,0,835);
  for(const [u,c] of [[0,'#556885'],[.21,'#344e76'],[.44,'#1d3557'],[.78,'#142d52'],[1,'#0b1930']])grad.addColorStop(u,c);
  b.fillStyle=grad;b.fillRect(0,245,3072,780);
  for(let j=0;j<3;j++){
    const c=['#475e8abb','#233962e6','#162d51'][j];
    let x=0;
    while(x<3072){
      const width=15+rand()*43,height=14+rand()**2*(79-j*14),y=222+j*17-height;
      b.fillStyle=c;b.fillRect(x,y,width+1,height+32);
      if(rand()<.5)b.fillRect(x+4,y-8,6+rand()*5,10);
      if(rand()<.5){
        b.beginPath();b.moveTo(x,y);b.lineTo(x+width/2,y-9);b.lineTo(x+width,y);b.fill();
      }
      for(let xx=4;xx<width-3;xx+=7)for(let yy=5;yy<height-2;yy+=9)if(rand()<.29){
        b.fillStyle=rand()<.74?'#ffd4949e':'#f1dbc866';b.fillRect(x+xx,y+yy,2+rand(),3.4);
      }
      x+=width;
    }
  }
  for(let i=0;i<160;i++){
    const x=rand()*3072,y=252+rand()*53;
    const g=b.createRadialGradient(x,y,0,x,y,14);
    g.addColorStop(0,'#ffecbcfc');g.addColorStop(.21,'#ffbc6255');g.addColorStop(1,'#ff974700');
    b.fillStyle=g;b.fillRect(x-14,y-14,28,28);
  }
  for(let i=0;i<4500;i++){
    b.fillStyle=rand()<.5?'#b4d7ff0c':'#08214213';b.fillRect(rand()*3072,275+rand()*520,15+rand()*84,rand()*3);
  }
  function horizonte(cam,level){
    const alpha=Math.min(1,Math.max(0,(22-cam.e)/11))*Math.min(1,Math.max(0,(157-cam.s)/50));
    if(!alpha){hzn.hidden=true;return}
    hzn.hidden=false;
    if(hzn.width!==w||hzn.height!==h){hzn.width=w;hzn.height=h}
    hzn.style.opacity=alpha*(1-.18*level);
    const scale=Math.max(.56,h/825),dx=((cam.a+135)*8%3072+3072)%3072;
    paint.clearRect(0,0,w,h);
    const y=h*(.581-cam.cy*.5-(cam.e-4)*.009);
    paint.save();paint.scale(scale,scale);
    for(let i=-1;i<w/(3072*scale)+1;i++)paint.drawImage(back,Math.floor(dx+i*3072),Math.floor(y/scale-244));
    paint.restore();
  }
  return {size,draw,horizonte};
}
