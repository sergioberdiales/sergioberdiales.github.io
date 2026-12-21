import {grain,grainWidth,grainHeight,grainDensity} from './equipment.js?v=7'
import {pose,ballAt,steps,radius,batLength,heel,recover,plant,bounce,apex,release,hit,wall,end,rad,up,unit,add,sub,cross,dot,mul,len,cos,sin,right,forward,lerp,clamp,ease,mix,PI,min,max,abs} from './motion.js?v=9'
import {athlete} from './player.js?v=7'
const canvas=document.querySelector('canvas'),g=canvas.getContext('2d',{alpha:false}),model=document.createElement('canvas'),ctx=model.getContext('2d');
const light=unit([.65,1.4,-.54]),origin=[0,0,0],left=-4.4,cream='#fff0c8',gold='#ffd158',ink='#143a3b';
let W,H,dpr,F,eye,R,U,D,M,ymid,points=[],cache,zbuf,rgba,aw,ah;
export const opts={az:66,el:12,zoom:1,view:'auto',hand:1,ball:true,racket:true,steps:true,turn:false,labels:true,compare:''};
export function resize(){
 let rect=canvas.getBoundingClientRect();W=rect.width;H=rect.height;dpr=min(devicePixelRatio,2,2050/max(W,H));
 canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);g.setTransform(dpr,0,0,dpr,0,0)
}
const mir=p=>[p[0]*opts.hand,p[1],p[2]];
const smoothAngle=t=>ease((t-.35)/1.16);
export const approachAngle=t=>19*(1-ease((t-1.11)/.66));
function camera(t,p){
 const angle=opts.view==='auto'?approachAngle(t):0;
 let az=(opts.az+angle*opts.hand)*rad,e=(opts.el+angle*.55)*rad;
 let travel=opts.view==='auto'?ease((t-2.61)/.42):opts.view==='all'?1:0;
 if(opts.compare&&opts.view!=='all')travel=0;
 let narrow=W/H<1.04,dist=max(H<525?4.43:4.04,3.85*H/W)/opts.zoom;
 const whole=opts.view==='all',quiz=opts.example;
 if(whole&&opts.orbit){az=opts.az*rad;e=opts.el*rad}
 let a=mix(az,(narrow?10:67)*rad,travel),b=mix(e,(narrow?62:42)*rad,travel);
 if(whole&&opts.orbit){a=az;b=e}
 let ctr=lerp([opts.hand*(opts.view==='auto'?.14*smoothAngle(t):.14),.84,p.pelvis[2]-.16],[.35,.2,18],travel);
 dist=mix(dist,(narrow?max(quiz?60:77,35*H/W):max(43,61*H/W))/(whole?opts.zoom:1),travel);
 D=[-sin(a)*cos(b),-sin(b),-cos(a)*cos(b)];R=right(-a);U=cross(R,D);
 eye=add(ctr,D,-dist);F=H*1.22;ymid=H*mix(H<525?.423:.455,quiz?.52:narrow?.465:.495,travel);
 M=travel;
}
function proj(p){let x=p[0]-eye[0],y=p[1]-eye[1],b=p[2]-eye[2],z=x*D[0]+y*D[1]+b*D[2],k=F/max(z,.018);return [W/2+(x*R[0]+b*R[2])*k,ymid-(x*U[0]+y*U[1]+b*U[2])*k,z,k]}
const P=p=>opts.hand===1?proj(p):proj(mir(p));
function polygon(col,pts,stroke=0){
 if(!pts.length)return;
 g.beginPath();for(let j=0;j<pts.length;j++){let [x,y]=pts[j];if(j)g.lineTo(x,y);else g.moveTo(x,y)}
 if(stroke){g.strokeStyle=col;g.lineWidth=stroke;g.stroke()}else{g.fillStyle=col;g.closePath();g.fill()}
}
function poly(c,...ps){
 let pts=[],prev=ps.at(-1),d=dot(sub(prev,eye),D)-.04;
 for(let p of ps){let f=dot(sub(p,eye),D)-.04;if(f*d<0)pts.push(proj(lerp(prev,p,d/(d-f))));if(f>=0)pts.push(proj(p));prev=p;d=f}
 polygon(c,pts)
}
function line(col,w,pts,fn=proj){
 let q=pts.map(fn);if(q.every(k=>k[2]>.05))polygon(col,q,w)
}
function grad(x,y,u,v,...cols){let a=g.createLinearGradient(x,y,u,v);cols.forEach((s,i)=>a.addColorStop(i/(cols.length-1),s));return a}
function oval(x,y,r,h,c,angle=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,h,angle,0,2*PI);g.fill()}
function planeText(text,o,x,y,size,color,weight='bold'){
 let a=proj(o),b=proj(add(o,x,size)),c=proj(add(o,y,size));if(a[2]<.34||b[2]<.34||c[2]<.34)return;
 if(max(Math.hypot(b[0]-a[0],b[1]-a[1]),Math.hypot(c[0]-a[0],c[1]-a[1]))>max(96,H*.22))return;
 g.save();g.transform((b[0]-a[0])/100,(b[1]-a[1])/100,(a[0]-c[0])/100,(a[1]-c[1])/100,...a.slice(0,2));g.font=weight+' 100px Arial';g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.fillText(text,0,0);g.restore()
}
const east=[1,0,0],north=[0,0,-1];
function arena(){
 let x0=left,x1=7.4,sky=grad(0,0,0,H,'#0e3331','#577e73');
 g.fillStyle=sky;g.fillRect(0,0,W,H);
 const floor=(c,x,z,r,b,y=.001)=>poly(c,[x,y,z],[r,y,z],[r,y,b],[x,y,b]);
 let ground=grad(.07*W,.13*H,.77*W,H,'#3c5950','#6c8b7b','#78998a','#526d64');
 floor(ground,x0,0,x1,36);
 floor('#4b736850',x0,0,x0+1.4,36);
 floor('#9c7156',5.6,0,x1,36);
 for(let z=0;z<36;z+=3){
 floor('#1c473633',x0,z,x1,z+.012);
 let start=max(0,z-4.1);
 if(z>3&&z<34)poly('#fffbc614',[x0,0,z],[x1,0,start],[x1,0,start+1.76],[x0,0,z+1.76])
 }
 for(let x=x0;x<7;x+=2)floor('#1c473633',x,0,x+.012,36);
 floor('#efedce',5.54,0,5.6,36);
 for(let z of [14,24.5,33]){
 floor(z===33?'#fff5cf':gold,x0,z-.032,5.6,z+.032);
 }
 if(M>.15)floor('#c9ff505c',x0,14,5.6,24.5);
 planeText('SAQUE   33 m',[-1.53,.008,33.29],east,north,.263,'#fff6daa8');
 const side=(col,z,y,zz,yy,x=x0)=>poly(col,[x,y,z],[x,y,zz],[x,yy,zz],[x,yy,z]);
 const front=(col,x,y,xx,yy,z)=>poly(col,[x,y,z],[xx,y,z],[xx,yy,z],[x,yy,z]);
 if(eye[0]<x1&&M<.75){
 side('#234943',0,0,36,13,x1);
 side(grad(0,0,0,H*.52,'#a8cdc4','#f3e7ad'),0,4,36,10,x1);
 for(let z=0;z<36;z++)side(ink,z,4,z+.08,11,x1);
 for(let y=4;y<10;y++)side(ink,0,y,36,y+.06,x1);
 for(let row=4;row>=0;row--){
 let x=7+row*.07,y=1.6+row*.46;
 side('#0b3441',0,y,36,y+.5,x);
 for(let z=0;z<36;z+=.55)if(z%8>1)side((Math.floor(z*3)+row)%3?'#1e6688':'#367a93',z,y+.06,z+.46,y+.42,x-.02);
 }
 side('#ab7955',0,0,36,1.65,7);
 for(let z=0;z<36;z+=1.2)side(ink,z,1.65,z+.045,2.52,6.99);
 for(let y of [1.65,2.1,2.5])side(ink,0,y,36,y+.045,6.99);
 }
 if(eye[2]>0){
 front('#ca5b32',x0,0,x1,12,0);
 front(grad(0,0,0,H*.6,'#06463a','#138057'),x0,1,5.6,10,0);
 for(let y of [1,10])front(gold,x0,y,5.6,y+.083,0);
 front(gold,5.53,1,5.6,10,0);
 }
 if(eye[2]<36&&M<.85){
 front(grad(0,0,0,H*.7,'#06312b','#167359'),x0,0,x1,10,36);
 for(let y of [.05,9.95])front(gold,x0,y,x1,y+.05,36);
 for(let x=x0;x<x1;x+=1.6)front('#002d282d',x,0,x+.012,10,36);
 }
 if(eye[0]>x0&&!(M>.9&&eye[2]<0)){
 let shade=grad(W*.06,-H*.02,W*.98,H*.64,'#174637','#28735d','#1b5747','#163e36');
 side(shade,0,0,36,12);
 for(let j=0;j<36;j++){
 side('#012e2419',j,0,j+.016,10);
 if(j%3===0)poly('#eaffec08',[x0,0,j],[x0,0,j+1.9],[x0,10,j+5.9],[x0,10,j+4])
 }
 side('#002b2999',0,0,36,.068);side('#cce2b645',0,.068,36,.083);side(gold,0,10,36,10.07);
 for(let i=1;i<=10;i++){
 let z=i*3.5;side(gold,z-.034,0,z+.034,1.22);
 planeText(''+i,[x0,1.59,z],north,up,.53,cream);
 if(i===4||i===7)planeText(i===4?'FALTA':'PASA',[x0,2.07,z],north,up,.28,gold);
 }
 side('#fff4ce',32.97,0,33.03,1.05);
 planeText('SAQUE',[x0,1.37,33],north,up,.195,cream);
 const pennantCenter=(0+36)/2;
 poly('#ee4433',[x0,8.65,pennantCenter+2],[x0,7.88,pennantCenter-2],[x0,7.05,pennantCenter+2]);
 poly(cream,[x0,8.4,pennantCenter+1.77],[x0,7.88,pennantCenter-1.14],[x0,7.31,pennantCenter+1.77]);
 }
 if(M<.1&&eye[1]<11){
 for(let z=0;z<=36;z+=3){
 front(ink,x0,11.58,x1,11.8,z);front('#fffbcd',-3,11.48,5,11.55,z)
 }}
}
// Depth-buffered scan conversion for the articulated figure. No GPU requirement.
function raster(p,ghost=false,detail=null){
 const {span=W,height=H,paint=g,sun=light,observer=eye,project=P,ratio=dpr,side=opts.hand}=detail||{};
 const fast=!detail&&(opts.playing||M>.7);
 let faces=[],lo=span,hi=0,top=height,bot=0;
 function vertex(o){
  if(o.projection)return o.projection;
  let pt=project(o);
  if(o.u!==undefined){pt[4]=o.u*grainDensity;pt[5]=o.v*grainDensity+grainHeight/2}
  lo=min(pt[0],lo);hi=max(pt[0],hi);top=min(pt[1],top);bot=max(pt[1],bot);
  o.projection=pt;return pt
 }
 // The original meshes are kept. Average normals on connected surfaces,
 // but do not round creases or mix the independent rings of the equipment.
 function mesh(a,b,c,d,col){
  const pa=vertex(a),pb=vertex(b),pc=vertex(c),pd=vertex(d);
  if(pa[2]<.08||pb[2]<.08||pc[2]<.08||pd[2]<.08)return;
  const bx=c[0]-a[0],by=c[1]-a[1],bz=c[2]-a[2],dx=d[0]-b[0],dy=d[1]-b[1],dz=d[2]-b[2];
  let nx=(by*dz-bz*dy)*side,ny=bz*dx-bx*dz,nz=bx*dy-by*dx;
  const mag=nx*nx+ny*ny+nz*nz;
  if(mag<1e-22)return;
  const scale=1/Math.sqrt(mag);nx*=scale;ny*=scale;nz*=scale;
  const verts=[pa,pb,pc,pd];
  if(!ghost)for(const pt of verts){
   if(pt[6]===undefined){pt[6]=nx;pt[7]=ny;pt[8]=nz}
   else{pt[6]+=nx;pt[7]+=ny;pt[8]+=nz}
  }
  faces.push({verts,world:[a,b,c,d],nx,ny,nz,col});
 }
 function vertexTone(pt,o,nx,ny,nz,col,wood){
  if(ghost)return [255,134,91];
  const vx=observer[0]-side*o[0],vy=observer[1]-o[1],vz=observer[2]-o[2],iv=1/(Math.hypot(vx,vy,vz)||1);
  const a=pt[6],b=pt[7],c=pt[8],len2=a*a+b*b+c*c;
  // At sharp folds the face normal still wins, and two-sided trims stay lit.
  if(len2>1e-12&&(nx*a+ny*b+nz*c)/Math.sqrt(len2)>.72){
   const inv=1/Math.sqrt(len2);nx=a*inv;ny=b*inv;nz=c*inv;
  }
  let facing=(nx*vx+ny*vy+nz*vz)*iv;
  if(facing<0){nx=-nx;ny=-ny;nz=-nz;facing=-facing;}
  const key=max(0,nx*sun[0]+ny*sun[1]+nz*sun[2]);
  const fill=max(0,-nx*.54+ny*.48+nz*.69);
  const edge=(1-facing)**3;
  const gloss=wood?.30:col===0x23505b?.60:.14;
  const shine=key*key*(.06+gloss*edge)+.056*edge*fill;
  let tone=.62+.29*key+.11*fill+.045*ny;
  if(!detail)tone*=.88+.12*clamp(o[1]/.23);
  else tone+=.055;
  const r=(col>>16)&255,g=(col>>8)&255,b0=col&255;
  return [min(255,r*tone*(1+.045*key)+255*shine),
          min(255,g*tone+240*shine),
          min(255,b0*tone*(1+.065*fill)+222*shine)];
 }
 athlete(p,mesh,ghost,side,fast,detail);
 if(!ghost&&!detail){
 paint.save();paint.globalAlpha=.24;if(M<.25)paint.filter='blur(3px)';paint.beginPath();
 function shade(a,b,ra,rb=ra){
  const projShadow=o=>proj([side*o[0]-o[1]*sun[0]/sun[1],0,o[2]-o[1]*sun[2]/sun[1]]);
  let u=projShadow(a),v=projShadow(b);if(u[2]<.1||v[2]<.1)return;
  let angle=Math.atan2(v[1]-u[1],v[0]-u[0]),r=ra*u[3],s=rb*v[3];
  paint.moveTo(u[0]-r*sin(angle),u[1]+r*cos(angle));paint.arc(u[0],u[1],r,angle+PI/2,angle+1.5*PI);
  paint.arc(v[0],v[1],s,angle-PI/2,angle+PI/2);paint.closePath()
 }
 shade(p.pelvis,p.chest,.139,.166);shade(p.chest,p.neck,.085);shade(p.neck,add(p.neck,up,.155),.069,.102);
 for(let l of p.legs){shade(l.hip,l.knee,.086,.07);shade(l.knee,l.ankle,.067,.041);shade(l.ankle,add(l.ankle,forward(l.yaw),.15),.049,.045)}
 for(let a of p.arms){shade(a.shoulder,a.elbow,.08,.041);shade(a.elbow,a.hand,.043,.033)}
 shade(add(p.grip,p.shaft,-heel+.015),add(p.grip,p.shaft,.125),.021,.019);
 shade(add(p.grip,p.shaft,.125),p.blade,.019,.063);
 paint.fillStyle='#072c2a';paint.fill();paint.restore();
 for(let l of p.legs){let [x,y,z,k]=project([l.ankle[0],.001,l.ankle[2]-.04]);if(z<0)continue;
 paint.save();paint.translate(x,y);paint.scale(1,.37);paint.globalAlpha=clamp(1.25-l.ankle[1]*5);let q=paint.createRadialGradient(0,0,0,0,0,k*.20);q.addColorStop(0,'#102b21d6');q.addColorStop(.4,'#102b2168');q.addColorStop(1,'#102b2100');oval(0,0,k*.20,k*.20,q);paint.restore()}
 }
 lo=max(0,Math.floor(lo)-2);top=max(0,Math.floor(top)-2);hi=min(span,hi+2);bot=min(height,bot+2);
 if(lo>=hi||top>=bot)return;
 let s=detail?min(2.5,ratio*1.25,1200/height):opts.playing?min(1.25,ratio,690/(bot-top)):min(2.2,max(1.35,ratio),1024/(bot-top)),w=Math.ceil((hi-lo)*s),h=Math.ceil((bot-top)*s);
 if(!cache||aw<w||ah<h){aw=model.width=max(aw||0,w+80);ah=model.height=max(ah||0,h+80);cache=ctx.createImageData(aw,ah);rgba=new Uint32Array(cache.data.buffer);zbuf=new Float32Array(aw*ah)}
 rgba.fill(0,0,aw*h);zbuf.fill(0,0,aw*h);
 const material=ghost?null:grain();
 function tri(a,b,c,ac,bc,cc){
 let x=a[0],y=a[1],dx=b[0]-x,dy=b[1]-y,ex=c[0]-x,ey=c[1]-y,det=dx*ey-dy*ex;if(abs(det)<.01)return;
 let l=max(0,Math.ceil(min(x,b[0],c[0]))),r=min(w-1,Math.floor(max(x,b[0],c[0]))),t=max(0,Math.ceil(min(y,b[1],c[1]))),f=min(h-1,Math.floor(max(y,b[1],c[1])));
 let du=ey/det,dv=-dy/det;
 const wood=a[4]!==undefined&&material;
 const ar=ac[0],ag=ac[1],ab=ac[2],br=bc[0]-ar,bg=bc[1]-ag,bb=bc[2]-ab,cr=cc[0]-ar,cg=cc[1]-ag,cb=cc[2]-ab;
 const za=a[2],zb=b[2]-za,zc=c[2]-za;
 for(let j=t;j<=f;j++){let i=j*aw+l,u=(l-x)*du-(j-y)*ex/det,v=(l-x)*dv+(j-y)*dx/det;
 for(let k=l;k<=r;k++,i++,u+=du,v+=dv){if(u<-.00001||v<-.00001||u+v>1.00001)continue;
 const z=za+zb*u+zc*v;
 if(z>=zbuf[i]){
  zbuf[i]=z;let gain=1;
  if(wood){
   const q=1-u-v,tx=(a[4]*q+b[4]*u+c[4]*v)/z,ty=(a[5]*q+b[5]*u+c[5]*v)/z;
   const ix=max(0,min(grainWidth-1,tx|0)),iy=max(0,min(grainHeight-1,ty|0));
   gain=.24+.76*material[iy*grainWidth+ix]/255;
  }
  rgba[i]=0xff000000|min(255,(ar+br*u+cr*v)*gain)|min(255,(ag+bg*u+cg*v)*gain)<<8|min(255,(ab+bb*u+cb*v)*gain)<<16;
 }
 }}
 }
 for(const f of faces){
  const {verts,world,nx,ny,nz,col}=f;
  const wood=verts[0][4]!==undefined&&material;
  const c=verts.map((pt,i)=>vertexTone(pt,world[i],nx,ny,nz,col,wood));
  for(const vt of verts){if(vt[3]){vt[0]=(vt[0]-lo)*s;vt[1]=(vt[1]-top)*s;vt[2]=1/vt[2];vt[3]=0;if(vt[4]!==undefined){vt[4]*=vt[2];vt[5]*=vt[2]}}}
  tri(verts[0],verts[1],verts[2],c[0],c[1],c[2]);tri(verts[2],verts[3],verts[0],c[2],c[3],c[0])
 }
 ctx.putImageData(cache,0,0,0,0,w,h);
 paint.save();if(ghost){ctx.globalCompositeOperation='source-in';ctx.fillStyle='#ff805c';ctx.fillRect(0,0,aw,ah);ctx.globalCompositeOperation='source-over';paint.globalAlpha=.52}
 paint.drawImage(model,0,0,w,h,lo,top,w/s,h/s);paint.restore()
}
const trail=Array.from({length:125},(_,i)=>pose(1.13+i*.01).blade);
function ring(o,r,col,w=2){let ps=[];for(let i=0;i<=48;i++)ps.push(add(o,right(PI*i/24),r));line(col,w,ps,P)}
function flight(t){return opts.example?opts.example.at(t):ballAt(t)}
function guides(p,t){
 let lime='#e1ff54';
 if(M<.4&&opts.steps){
 const footIndex=t<.78?1:t<1.26?0:t<plant?1:t<recover?0:1;
 if(t>.36&&t<2.66){
  const support=p.legs[footIndex];
  const base=add([support.at[0],.004,support.at[2]],forward(support.yaw),.065);
  ring(base,.204,'#b4eeff',2);
 }
 for(let [s,x,z,start,stop,yaw] of steps.slice(2)){
 if(stop<t-1.42||start>t+.38)continue;
 let a=right(yaw*rad),b=forward(yaw*rad),pt=(u,v)=>P(add(add([x,.004,z],a,u*s),b,v));
 let shade=t>=stop?'#f8ffde77':'#f8ffde38';
 for(let shape of [[[-.052,.051],[-.04,-.059],[0,-.076],[.049,-.054],[.053,.05]],[[-.053,.072],[-.072,.166],[-.04,.214],[.009,.219],[.067,.177],[.057,.072]]]){
 let pts=shape.map(q=>pt(...q));if(pts.every(k=>k[2]>0)){polygon(shade,pts);polygon('#ffffeb99',[...pts,pts[0]],1)}
 }
 }
 }
 if(opts.ball){
 if((t>1.08&&t<2.39)||opts.compare){
 let b=ballAt(bounce);b[1]=.004;ring(b,.098,lime,2);ring(b,.151,'#dcff6575',1.3);
 for(let i=0;i<32;i++){let q=P(ballAt(release+(hit-release)*i/32));if(q[2]>.1)oval(q[0],q[1],1.7,1.7,lime)}
 }
 if(t>hit&&!opts.compare){
 let lim=M>.2?end:t,prev=P(flight(hit));
 for(let j=1;j<=120;j++){
 let now=hit+(end-hit)*j/120,q=P(flight(now));
 if(prev[2]>.05&&q[2]>.05&&(now<=lim||j%2))polygon(now<=t?lime:'#e4ff8299',[prev,q],M>.2?2.3:1.75);
 prev=q
 }
 if(M>.2){
   ring(flight(end),.55,t>=end-.005?lime:'#fffbd1a6',2);
   if(t>=wall-.08&&t<wall+.3){
    const c=flight(wall);
    line('#fffbc9',2.2,Array.from({length:41},(_,j)=>add(c,[cos(j*PI/20),sin(j*PI/20),0],.88)),P)
   }
  }
 }
 }
 if(opts.compare==='cerca'&&M<.2){
 let b=ballAt(bounce,'cerca');b[1]=.004;ring(b,.098,'#ff815d',2);
 for(let i=0;i<32;i++){let q=P(ballAt(release+(hit-release)*i/32,'cerca'));if(q[2]>.1)oval(q[0],q[1],1.7,1.7,'#ff815d')}
 }
 if(opts.racket&&t>1.13&&t<2.43&&M<.2){
 let lim=min(124,Math.round((t-1.13)*100));
 for(let i=max(1,lim-26);i<=lim;i++){
 let k=(1-(lim-i)/27)*(1-ease((t-2.27)/.16));g.globalAlpha=k*.86;
 line('#ffd079',1.2+k*3,[trail[i-1],trail[i]],P);
 g.globalAlpha=k*.17;line('#ffb344',k*16,[trail[i-1],trail[i]],P)}
 g.globalAlpha=1;
 }
 if(opts.turn&&M<.2){
 for(let [o,r,col,angle] of [[p.chest,.335,'#86ecff',p.rot],[p.pelvis,.29,'#ffe9a3',p.h]]){
 let pts=Array.from({length:21},(_,i)=>P(add(o,right(angle+.94-i*.076),r)));
 if(pts.some(q=>q[2]<=.1))continue;polygon(col,pts,2.6);
 let [x,y]=pts[20],a=Math.atan2(y-pts[18][1],x-pts[18][0]);polygon(col,[[x+5*cos(a),y+5*sin(a)],[x-10*cos(a+.54),y-10*sin(a+.54)],[x-10*cos(a-.54),y-10*sin(a-.54)]])
 }}
}
function callout(pt,txt,side=1,col='#e4ff75'){
 let [x,y,z]=pt;if(z<.1||x<0||x>W||y<0||y>H*.87)return;
 g.save();g.font='bold '+(W<600?12:14)+'px Arial';let w=g.measureText(txt).width+22,h=W<600?26:30;
 if(x+w+57>W)side=-1;if(x-w-57<0)side=1;if(W<550&&M<.2)side=x>W/2?1:-1;
 let dx=min(W-w-8,max(8,x+side*54-(side<0?w:0))),dy=max(65,y-(W<550?85:67)-h*.5);if(W<550&&M<.2&&dx+w>W-52&&dy+h>H*.45-58&&dy<H*.45+60)dy=H*.45-64-h;
 polygon(col,[[x,y],[x+side*32,dy+h/2],[dx+(side<0?w:0),dy+h/2]],1.3);
 g.fillStyle='#0a2928ee';g.beginPath();g.roundRect(dx,dy,w,h,7);g.fill();g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,dx+w/2,dy+h/2+1);g.restore()
}
function ball(t,ghost=false){
 let b=ghost?ballAt(t,opts.compare):flight(t),[x,y,z,k]=P(b);if(z<.12||x<0||y<0||x>W||y>H)return;
 let r=max(M>.25?5:3.3,k*radius),c=ghost?'#ff7754':'#e4ff45';
 let glow=g.createRadialGradient(x,y,0,x,y,r*3.4);glow.addColorStop(0,c+'bb');glow.addColorStop(1,c+'00');oval(x,y,r*3.4,r*3.4,glow);
 oval(x,y,r+1,r+1,'#334b27');
 let fill=g.createRadialGradient(x-r*.36,y-r*.39,0,x,y,r);fill.addColorStop(0,'#ffffef');fill.addColorStop(.58,c);fill.addColorStop(1,ghost?'#ff4529':'#b4ce23');oval(x,y,r,r,fill);
 if(!ghost&&opts.labels&&M<.2&&t>=release-.06&&t<2.02){
 g.strokeStyle='#f6ffba';g.lineWidth=1.4;g.beginPath();g.arc(x,y,r+5,0,PI*2);g.stroke();
 if(t<1.755||t>=1.88||opts.compare)callout([x,y,z],t<release+.045?'Suelta':t<bounce-.04?'Bajada':t<bounce+.04?'Bote':t<apex-.025?'Subida':t<=apex+.005?'Cima':t<hit-.001?'Descenso':'Impacto',opts.hand)
 }
}
export function render(t){
 let p=pose(t);camera(t,p);arena();guides(p,t);
 raster(p);
 if(opts.compare&&t>=release&&t<2.55){if(opts.compare==='tarde')raster(pose(t,opts.compare),true);ball(t,true)}
 ball(t);
 if(opts.labels&&M<.1){
 if(t<.36)callout(P(p.grip),'Agarre',-opts.hand,'#fff6d2');
 else if(t<1.18)callout(P(p.legs[t<.78?1:0].ankle),'Apoyo',-1,'#b4eeff');
 else if(t<bounce-.04)callout(P(p.blade),'Armado',-opts.hand,'#ffd079');
 else if(t>=1.755&&t<1.88&&!opts.compare)callout(P(p.legs[0].ankle),'Apoyo',-1,'#b4eeff');
 else if(t>=2.38&&t<2.66)callout(P(p.legs[1].ankle),'Recuperación',-1,'#b4eeff');
 else if(t>=2.06&&t<2.35)callout(P(p.blade),'Terminación',1,'#fff6d2')
 }
 if(opts.labels&&M>.96){
 const compact=W/H<1.04,exercise=opts.example;
 const pin=(at,text,leftSide,dy,color='#fff8d8')=>{
  let [x,y,z]=at;if(z<.1||x<0||x>W||y<0||y>H)return;
  g.save();g.font='bold '+(W<600?12:14)+'px Arial';let w=g.measureText(text).width+16,h=25;
  let xx=leftSide?max(6,x-w-28):min(W-w-6,x+28);
  if(compact)xx=leftSide?9:W-w-9;
  let yy=min(H-h-7,max(exercise?9:55,y+dy-h/2));
  polygon(color,[[x,y],[xx+(leftSide?w:0),yy+h/2]],1.3);
  g.fillStyle='#072922f5';g.beginPath();g.roundRect(xx,yy,w,h,7);g.fill();
  g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.fillText(text,xx+w/2,yy+h/2+1);g.restore()
 };
 if(!opts.orbit){
  pin(P(flight(wall)),exercise?'Frontis':'Frontis · '+flight(wall)[1].toFixed(1).replace('.',',')+' m',false,compact?-9:-64);
  pin(P(flight(end)),exercise?'Bote':t<end-.005?'Objetivo':'Buena · 19,5 m',true,compact?-6:-56,'#e4ff75');
  for(let [z,txt] of [[14,'Falta · 14 m'],[24.5,'Pasa · 24,5 m']]){
   const pt=proj([5.56,.004,z]);
   if(compact){
    let [x,y]=pt;
    g.save();g.font='bold 12px Arial';let w=g.measureText(txt).width+16;
    let xx=min(W-w-(exercise?9:52),x-20);
    polygon('#fff5cc',[[x,y],[xx+12,y+9]],1);
    g.fillStyle='#082b25f5';g.beginPath();g.roundRect(xx,y+4,w,23,5);g.fill();
    g.fillStyle='#fff5cc';g.textAlign='center';g.fillText(txt,xx+w/2,y+20);g.restore()
   }else pin(pt,txt,false,27)
  }
 }
 }
}

// The inspection camera reuses the actual player, hand, cuff and bat. Its
// projection is independent of the court camera and of the playback clock.
export function inspect(canvas,grasp,turn=0,tilt=0){
 const paint=canvas.getContext('2d'),{width:span,height}=canvas.getBoundingClientRect();
 if(!span||!height)return;
 const ratio=min(2.25,devicePixelRatio);
 if(canvas.width!==Math.round(span*ratio)||canvas.height!==Math.round(height*ratio)){
  canvas.width=Math.round(span*ratio);canvas.height=Math.round(height*ratio);
 }
 paint.setTransform(ratio,0,0,ratio,0,0);paint.clearRect(0,0,span,height);
 const p=pose(plant),side=grasp?opts.hand:1;
 const X=grasp?p.handX:p.width,Y=p.shaft,Z=grasp?p.handZ:mul(p.normal,-1);
 const a=((grasp?-120:0)+turn*side)*rad,b=((grasp?3:0)+tilt)*rad;
 const horizontal=add(mul(X,cos(a)),Z,-sin(a)),along=add(mul(X,sin(a)),Z,cos(a));
 const view=add(mul(along,cos(b)),Y,sin(b)),vertical=add(mul(Y,cos(b)),along,-sin(b));
 const right=grasp?horizontal:vertical,top=grasp?vertical:mul(horizontal,-1);
 const centre=grasp?add(add(p.grip,Y,-.009),Z,.013):add(p.grip,Y,batLength*.5-heel);
 const dist=grasp?.76:2.3,eyePoint=add(centre,view,dist);
 const pixels=grasp?min(span/.211,height/.188):min(span/.559,height/.219);
 const project=q=>{
  const delta=sub(q,centre),depth=dist-dot(delta,view),f=pixels*dist/depth;
  return [span*.5+side*f*dot(delta,right),height*.5-f*dot(delta,top),depth,f]
 };
 const mirror=q=>[side*q[0],q[1],q[2]];
 const sun=mirror(unit(add(add(view,top,.89),right,-.49*side)));
 raster(p,false,{span,height,paint,sun,observer:mirror(eyePoint),project,ratio,side,grasp})
}
