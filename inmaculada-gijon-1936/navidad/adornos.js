// Coordenadas en metros de la maqueta de Blender (X, altura, fondo).
// Las instalaciones comparten la cámara y el búfer de profundidad del edificio.
const {sin,cos,hypot,PI}=Math, tau=2*PI;
export const arbol=[.8,.11,54.1];
export function decorar(){
  let seed=127;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const solidos=[],puntos=[],regalos=[];
  const oro=[1,.72,.31],ambar=[1,.49,.11],hielo=[.64,.85,1],blanco=[1,.93,.72],rojo=[1,.095,.028];
  const bronce=[.62,.39,.13],rubí=[.83,.038,.06],pino=[.035,.25,.19],seda=[.99,.73,.32];
  const variar=(c,n)=>c.map(x=>n*x);
  const en=(a,b,t)=>a.map((x,i)=>x+t*(b[i]-x));
  const color=()=>random()<.58?oro:random()<.45?ambar:blanco;
  function luz(p,c=color(),r=.062,fase=.2,brillo=0){
    puntos.push(...p,...c,r,fase,random(),brillo);
  }
  function cara(a,b,c,col,tipo=0){
    for(const p of [a,b,c])solidos.push(...p,...col,tipo);
  }
  function quad(a,b,c,d,col,tipo=0){
    cara(a,b,c,col,tipo);cara(a,c,d,col,tipo);
  }
  function bloque(x,y,z,w,h,d,col,tipo=0){
    const pts=k=>[x+(k&1?w:-w)/2,y+(k&2?h:-h)/2,z+(k&4?d:-d)/2];
    for(const f of [[0,2,3,1],[4,5,7,6],[1,3,7,5],[0,4,6,2],[2,6,7,3],[0,1,5,4]])quad(...f.map(pts),col,tipo);
  }
  function bola(x,y,z,r,col,tipo=1,n=7){
    const p=(a,b)=>[x+r*cos(a)*sin(b),y+r*cos(b),z+r*sin(a)*sin(b)];
    const rings=Math.ceil(n*.57);
    for(let i=0;i<n;i++)for(let j=0;j<rings;j++){
      const a=i*tau/n,b=j*PI/rings,c=(i+1)*tau/n,d=(j+1)*PI/rings;
      if(j>0)cara(p(a,b),p(c,b),p(a,d),col,tipo);
      if(j<rings-1)cara(p(a,d),p(c,b),p(c,d),col,tipo);
    }
  }
  // Soportes, cables y cordones.
  function cable(a,b,r=.014,col=[.21,.17,.1],tipo=0){
    const [x,y,z]=b.map((v,i)=>v-a[i]),l=hypot(x,y,z);
    if(!l)return;
    const k=hypot(x,z),dx=k?z*r/k:r,dz=k?-x*r/k:0;
    const u=[dx,0,dz],v=[y*dz/l,(z*dx-x*dz)/l,-y*dx/l];
    const off=(p,i,j)=>p.map((q,d)=>q+u[d]*i+v[d]*j);
    quad(off(a,-1,0),off(b,-1,0),off(b,1,0),off(a,1,0),col,tipo);
    quad(off(a,0,-1),off(b,0,-1),off(b,0,1),off(a,0,1),col,tipo);
  }
  function hilo(a,b,{flecha=0,r=.065,sep=.28,fase=.2,c,verde=false,gota=0}={}){
    const n=Math.max(2,Math.round(hypot(...a.map((x,i)=>x-b[i]))/sep));
    let prev=a;
    for(let i=1;i<=n;i++){
      const t=i/n,p=en(a,b,t);
      p[1]-=4*flecha*t*(1-t);
      if(flecha||verde)cable(prev,p,verde?.066:.018,verde?pino:bronce);
      const q=verde?[p[0],p[1]-.056,p[2]+.086]:p;
      luz(q,c||color(),r,fase+.055*t,i%17===2?1:0);
      if(gota&&i<n&&i%2===1){
        const m=1+Math.round(random()*gota);
        cable(p,[p[0],p[1]-m*.18,p[2]],.009,bronce);
        for(let j=1;j<=m;j++)luz([p[0],p[1]-j*.18,p[2]],j===m?blanco:oro,r*(j===m?.9:.57),fase+.1*j/m);
      }
      prev=p;
    }
    if(!flecha&&!verde)cable(a,b);
  }
  function estrella(x,y,z,r,fase=.5,giro=0,rayos=5){
    const p=(a,d,t=0)=>[x+sin(a)*d*cos(giro)+sin(giro)*t,y+cos(a)*d,z-sin(a)*d*sin(giro)+cos(giro)*t];
    for(let i=0;i<rayos*2;i++){
      const a=i*PI/rayos,b=(i+1)*PI/rayos,d=r*(i%2?.42:1),e=r*(i%2?1:.42);
      const v=p(a,d),w=p(b,e);
      for(const sign of [-1,1])cara(v,w,p(0,0,r*.18*sign),i%2?bronce:seda,2);
      cable(v,w,.024,seda,3);
      if(r>.5)for(let k=0;k<6;k++)luz(en(v,w,k/6),oro,r*.043,fase);
    }
    for(const side of [1,-1])luz(p(0,0,side*r*.21),blanco,.32*r,fase,2);
  }

  // Abeto de la explanada. Ramas en pisos solapados, con nieve en las puntas.
  const [X,Y,Z]=arbol,H=17.6;
  const ancho=t=>4.64*(1-t)**.81+.045;
  const rama=(t,a,f,dy=0)=>[X+sin(a)*ancho(t)*f,Y+1.15+t*H+dy,Z+cos(a)*ancho(t)*f];
  bloque(X,1.3,Z,.84,2.4,.84,[.22,.13,.06]);
  bloque(X,.42,Z,2.2,.64,2.2,rubí);
  for(let j=0;j<30;j++){
    const t=j/30,n=Math.ceil(33-22*t);
    const v=j*2.39;
    for(let i=0;i<n;i++){
      const a=v+i*tau/n,b=v+(i+1)*tau/n,h=.7+.3*(1-t);
      const end=rama(t,(a+b)*.5,.9+.14*random(),(-.22+random()*.46)*h);
      const l=rama(t,a,.74,.51*h),r=rama(t,b,.74,.51*h),top=rama(t,a,.28,Math.min(3.1*h,H*(1-t)));
      const leaf=variar(pino,.52+random()*.67);
      cara(l,end,top,leaf,4);cara(end,r,top,leaf,4);
      for(let k=-2;k<=2;k++){
        const s=(a+b)*.5+k*.19*(b-a);
        const tip=rama(t,s,.83+random()*.18,h*(.42-random()*.8));
        const l1=en(l,top,random()*.31),l2=en(r,top,random()*.37);
        const c=variar(pino,.65+.82*random());
        cara(l1,tip,l2,c,4);
        cara(rama(t,s,.65,.23*h),tip,top,c,4);
        if(random()<.41)cara(en(l1,tip,.45),tip,en(l2,tip,.69),[.55,.7,.77],4);
      }
    }
  }
  for(let i=0;i<152;i++){
    const t=(i+random())/157,a=i*2.4,r=(.135+random()*.097)*(1-.36*t);
    const p=rama(t,a,.995);
    bola(...p,r,i%4===0?seda:i%4===1?[.95,.87,.7]:rubí,1,8);
    if(i%3===0)luz([p[0]+sin(a)*r,p[1],p[2]+cos(a)*r],i%4>1?rojo:oro,.127,.39,1);
  }
  // Dos espirales sobre el abeto. El encendido sube desde la base.
  for(let k=0;k<2;k++){
    let last;
    for(let j=0;j<=640;j++){
      const t=j/648,a=t*tau*5.7+k*PI,p=rama(t,a,1.02);
      if(last)cable(last,p,k?.018:.047,k?bronce:seda,k?0:1);
      if(j%2===0)luz(p,k?oro:blanco,.069,.31+.29*t,j%36===0?1:0);
      last=p;
    }
  }
  for(let i=0;i<1270;i++){
    const t=1-(random()**.59);
    luz(rama(t,i*2.4,.91+.11*random()),i%7===0?rojo:i%14===3?hielo:color(),.044+random()*.043,.32+.29*t,i%51===0?1:0);
  }
  cable([X,Y+H,Z],[X,19.7,Z],.075,bronce);
  estrella(X,19.95,Z,1.36,.63,-.26);
  for(let j=0;j<23;j++){
    const a=2.4*j,d=2.45+random()*2.9,w=.6+random()*.96,h=.49+random()*.93;
    const x=X+sin(a)*d,z=Z+cos(a)*d,y=Y+h/2;
    const c=j%3===0?seda:j%3===1?rubí:[.06,.36,.32],r=j%3?seda:rubí;
    regalos.push(x,z,w);
    bloque(x,y,z,w,h,w*.85,c);
    bloque(x,y+h*.42,z,w+.055,h*.16,w*.85+.055,variar(c,1.16));
    bloque(x,y,z,w*.14,h+.024,w*.85+.072,r,1);
    bloque(x,y,z,w+.072,h+.022,w*.14,r,1);
    for(const s of [-1,1])bola(x+s*.11,y+h/2+.088,z,.132,r,1,5);
  }
  // Coronas de acebo con lazos de terciopelo.
  function corona(x,y,z,r){
    for(let i=0;i<60;i++){
      const a=i*tau/60,u=x+r*sin(a),v=y+r*cos(a);
      bola(u,v,z,r*(.2+.102*random()),variar(pino,.7+random()*.8),4,5);
      if(i%3===0)bola(u,v,z+r*.235,r*.084,i%2?rubí:seda,1,6);
      if(i%2)luz([u,v,z+r*.26],color(),r*.061,.27,i%13===0?1:0);
    }
    for(const s of [-1,1]){
      const p=(a,b,d)=>[x+s*a*r,y+(-.92+b)*r,z+(.3+d)*r];
      quad(p(0,.01,0),p(.54,.27,.12),p(.51,-.25,.1),p(0,-.07,0),rubí);
      quad(p(0,0,0),p(.23,-.03,.02),p(.57,-.82,.15),p(.29,-.68,.17),rubí);
    }
    bola(x,y-r*.94,z+r*.42,.16*r,rubí);
  }
  corona(-19,9.52,41.28,1.37);
  // Portada de la iglesia y remate de estrella de Belén.
  for(const s of [-1,1]){
    hilo([-19+7.4*s,20.18,41.21],[-19,22.69,41.21],{r:.081,c:blanco,sep:.215,fase:.16});
    hilo([-19+7.37*s,20.15,41.1],[-19+7.37*s,20.15,-.32],{gota:3,sep:.34});
  }
  hilo([-26.34,19.94,41.22],[-11.66,19.94,41.22],{r:.062,gota:3,sep:.22});
  hilo([-26.34,8.52,41.29],[-11.66,8.52,41.29],{r:.062,verde:true,sep:.215});
  cable([-19,22.5,41],[-19,24.46,41],.055,bronce);
  estrella(-19,24.72,41.12,1.54,.22,0,8);
  const cols=[-25.21,-21.08,-16.92,-12.79];
  for(const [j,x] of cols.entries()){
    let last;
    for(let i=0;i<=104;i++){
      const a=i/104*4*tau,p=[x+.45*sin(a),2.93+i*.04,40.57+.45*cos(a)];
      if(last)cable(last,p,.046,pino);
      if(i%2===0)luz(p,color(),.06,.06+.1*i/104);
      last=p;
    }
    for(const s of [-1,1])hilo([x+s*.345,8.94,40.99],[x+s*.345,18.86,40.99],{sep:.26,c:oro,r:.052,fase:.13});
    if(j!==1&&j<3)hilo([x,8.39,41.28],[cols[j+1],8.39,41.28],{verde:true,flecha:.88,sep:.19});
  }
  for(let i=0;i<6;i++)hilo([-26.54,8.15,6.6*i],[-26.54,8.15,6.6*(i+1)],{flecha:1.04,c:oro,verde:true});
  // Paños de luz en la fachada principal. Los festones respetan el ritmo de los huecos.
  hilo([-11.85,17.74,40.49],[12.97,17.74,40.49],{r:.071,gota:6,sep:.2,fase:.18});
  for(let j=0;j<4;j++){
    const x=-12+6.25*j;
    for(const h of [6.82,14.18]){
      hilo([x,h,40.64],[x+6.25,h,40.64],{flecha:h>10?1.32:.92,sep:.204,r:.061,verde:h<10,fase:.16+.03*j});
      hilo([x,h,40.63],[x+6.25,h,40.63],{flecha:.45,sep:.2,c:blanco,r:.046,fase:.21+.03*j});
    }
    cable([x+3.125,12.86,40.64],[x+3.125,12.14,40.64]);
    estrella(x+3.125,11.8,40.68,.57,.24+.025*j);
  }
  for(let i=0;i<=8;i++){
    const x=-12+3.125*i;
    if(i%2===0)hilo([x,17.64,40.55],[x,6.84,40.55],{sep:.226,r:.053,c:oro,fase:.24});
  }
  const curva=t=>[12.86+6.76*t-1.91*t*t,17.78,40.38+9.22*t+.87*t*t];
  for(let i=0;i<12;i++)hilo(curva(i/12),curva((i+1)/12),{c:oro,sep:.23});
  for(const [a,b] of [
    [curva(1),[30.47,17.78,39.86]],[[30.47,17.78,39.86],[30.47,17.78,-40.42]],
    [[30.47,17.78,-40.42],[-26.35,17.78,-40.42]],[[-26.35,17.78,-40.42],[-26.35,17.78,0]],
    [[-26.35,12.22,-58.34],[-9.72,12.22,-58.34]],[[-9.72,12.22,-58.34],[-9.72,12.22,-40]],
    [[-26.35,12.22,-58.34],[-26.35,12.22,-40]],
  ])hilo(a,b,{r:.09,sep:.36,gota:3,fase:.3});
  // Barandilla, faroles y pilares de las cadenas.
  for(const [a,b] of [
    [[-14.62,3.28,42.36],[4.33,3.28,42.36]],
    [[-12.58,2.19,44.61],[2.38,3.28,44.61]],
    [[-12.58,2.19,46.94],[2.38,1.11,46.94]]
  ])hilo(a,b,{r:.063,sep:.185,verde:true,fase:0});
  function farol(x,y,z){
    bloque(x,y+.045,z,.41,.09,.41,bronce);
    bloque(x,y+.35,z,.267,.53,.267,seda,2);
    for(const dx of [-.15,.15])for(const dz of [-.15,.15])bloque(x+dx,y+.35,z+dz,.032,.53,.032,bronce);
    bloque(x,y+.64,z,.43,.075,.43,bronce);
    bola(x,y+.73,z,.087,seda);
    luz([x,y+.38,z+.15],oro,.23,.055,2);
    luz([x,y+.38,z-.15],ambar,.25,.06);
  }
  const postes=[...Array.from({length:6},(_,i)=>[-25.65,46.84+3.056*i]),[-24.68,66.09],
    ...Array.from({length:5},(_,i)=>[-21.11+3.376*i,69.01]),
    ...Array.from({length:8},(_,i)=>[-4.23+2.46285*i,69.01-2.0457*i])];
  for(let j=0;j<postes.length;j++){
    const [x,z]=postes[j];
    farol(x,1.4,z);
    if(j&&j!==7)hilo([x,1.12,z],[postes[j-1][0],1.12,postes[j-1][1]],{flecha:.36,r:.051,sep:.21,fase:.065});
  }
  // Linterna octogonal y patio. Los hilos de la bóveda se anclan en las cornisas.
  for(let i=0;i<8;i++){
    const p=(j,r,y)=>[1.22+r*sin((j+.5)*PI/4),y,23+r*cos((j+.5)*PI/4)];
    for(const [d,h] of [[4.22,23.84],[5.41,17.92]])hilo(p(i,d,h),p(i+1,d,h),{r:.072,sep:.215,c:blanco});
    hilo(p(i,4.22,23.84),p(i,0,26.06),{r:.075,sep:.195,c:oro});
  }
  estrella(1.22,27.28,23,1.15,.42,PI,8);
  const corners=[[-9.65,17.76,-25.5],[16.9,17.76,-25.5],[16.9,17.76,24.5],[-9.65,17.76,24.5]];
  corners.forEach((v,j)=>hilo(v,corners[(j+1)%4],{gota:3,sep:.34,r:.078}));
  for(let j=0;j<7;j++){
    const z=-22+5.9*j;
    hilo([-9.91,13.95,z],[17.31,13.95,z],{flecha:3.37,sep:.36,r:.081,c:j%2?oro:blanco,fase:.16+j*.05});
    for(const x of [-3.11,3.7,10.505]){
      const h=x===3.7?10.58:11.42;
      cable([x,h,z],[x,h-1,z]);estrella(x,h-1.26,z,.47,.12+j*.053);
    }
  }
  for(const x of [-6.1,10.1])for(const z of [-12.64,-3.36])farol(x,.21,z);
  for(const [x,z,h] of [[-6,-18,7.88],[-5,5,7.2],[11,-16,10.73],[11,6,9.08],[-4,14,5.2],
    ...[4.7,4.51,3.99,4.14,4.17,4.2,4.87,4.81,4.85,4.49,4.53].map((h,i)=>[-27.14,i===10?63.4:2.3+6.2*i,h])]){
    for(let i=0;i<55;i++){
      const a=i/54*tau*5;
      luz([x+.149*cos(a),.18+i*.395*h/54,z+.149*sin(a)],oro,.051,.23);
    }
    for(let i=0;i<88;i++){
      const a=i*2.4,t=random(),d=h*(.177+.059*random())*sin(PI*(.1+.77*t));
      luz([x+d*sin(a),h*(.425+t*.49),z+d*cos(a)],color(),.068,.3,i%18===0?1:0);
    }
  }
  for(const [a,b] of [
    [[-26.07,10.50,-58],[-26.07,10.50,-123.33]],
    [[-6.94,10.50,-58],[-6.94,10.50,-103.23]],
    [[-6.96,8.04,-103.43],[40,8.04,-103.43]],
    [[-6.96,8.04,-123.06],[40,8.04,-123.06]],
    [[40,7.24,-109],[75.98,7.24,-109]],[[40,7.24,-123.08],[83.25,7.24,-123.08]],
    [[75.86,4.61,-109],[75.86,4.61,-16]]
  ])hilo(a,b,{sep:.49,c:blanco,r:.12,fase:.35});
  return {regalos,solidos:new Float32Array(solidos),puntos:new Float32Array(puntos)};
}
