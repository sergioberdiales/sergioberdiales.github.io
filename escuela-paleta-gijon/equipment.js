import {PI, sin, cos, clamp, ease, min, mix, halfThickness, heel, batLength, unit, dot, sub, add, cross} from './motion.js'

// Measurements from the reference silhouette in mm, levelled along the handle.
// Distance from butt, width on the lip side, width on the opposite side.
const outline=[
 [0,31,12],[1,36,14],[4,41,18],[9,42.5,20],[15.6,43,21.5],[21,42,21],
 [27.3,38,20],[31.2,34.7,20.5],[35.1,29.5,20],[42.9,23,19.5],[50.7,19.4,18.6],
 [62.4,17.8,18.3],[80,17,17.4],[99,16.5,16.7],[142,16.2,17.8],[177,17.6,18.8],
 [213,20.8,21.4],[248,25,25.6],[283,31.3,31.8],[318,39.9,40.4],[353,49,50],
 [388,59,60],[406,62.75,63],[423,64.4,64.4],[441,63,63],[458,57.5,57.5],
 [472,49,49],[480,42,42],[488,31,31],[491.6,22,22],[494,12,12],[batLength*1000,0,0]
]
// Cubic subdivision of measured sections and the paths of the finger joints.
function refine(rows,n){
 if(n===1)return rows;
 const out=[];
 for(let i=1;i<rows.length;i++){
  const p=rows[i-2]||rows[0],a=rows[i-1],b=rows[i],q=rows[i+1]||b;
  for(let j=0;j<n;j++){
   const u=j/n;
   out.push(a.map((x,k)=>mix(x,b[k],ease(u))+.5*u*(1-u)*((1-u)*(b[k]-p[k])-u*(q[k]-x))))
  }
 }
 out.push(rows.at(-1));return out
}
function makeMesh(){
 const vertices=[],faces=[];
 function point(x,y,z){return vertices.push([x*.001,y*.001,z*.001])-1}
 function join(a,b,col){
  if(!a)return;
  for(let j=0;j<a.length;j++){
   let k=(j+1)%a.length;
   faces.push([a[j],a[k],b[k],b[j],typeof col==="function"?col(j):col])
  }
 }
 return {vertices,faces,point,join}
}
function beech(level){
 const mesh=makeMesh(),{point,join}=mesh,n=[1,3,7][level],wood=0xecc397;
 let prev;
 const rows=level?refine(outline,level===2?3:1):outline.filter((_,i)=>![1,3,5,7,10,13,15,17,20,22,29].includes(i));
 for(const [s,hi,lo] of rows){
  const shoulder=ease((s-153)/142),lip=1-ease((s-21)/35),edge=Math.max(lip,shoulder);
  // A rounded grip blends into two flat faces with a softly rolled edge.
  const h=halfThickness*1000*Math.sqrt(clamp(1-(1-clamp(min(s,batLength*1000-s)/4.3))**2));
  const rx=min((hi+lo)/2,mix(13.6,3.8,edge)),rz=min(h,mix(12.8,4,edge));
  const row=[];
  for(let corner=0;corner<4;corner++){
   const u=corner===0||corner===3?hi-rx:rx-lo,d=corner<2?h-rz:rz-h;
   for(let j=0;j<=n;j++){
    const a=PI*.5*(corner+j/n);
    row.push(point(u+rx*cos(a),s-heel*1000,d+rz*sin(a)))
   }
  }
  join(prev,row,wood);prev=row
 }
 return mesh
}
function grippingHand(level){
 const mesh=makeMesh(),{point,join}=mesh,n=[7,12,36][level],steps=[1,2,5][level];
 let prev;
 // Grip-local coordinates, palm facing -X, wrist at (0,-40,66).
 for(const [z,x,y,w,h,angle] of refine([
  [93,0,-61,0,0,37],[91,0,-59,32.5,32.5,37],[80,0,-51,32,31.8,37],
  [66,0,-40,30.5,31,37],[54,2,-27,31,35.8,28.5],
  [43,5,-15,33,42,19.5],[33,8,-8,33,45,11],[26,12,-4,30,46,6],
  [20,18,-2,24,46,3],[15,24,-1,18,44,0],[7,29,-1,14,43,0],
  [-3,30,-1,12,41,0],[-12,29,-1,11,38,0],[-19,27,-1,7,34,0],[-23,26,-1,0,30,0]
 ],steps)){
  const row=[];
  for(let j=0;j<n;j++){
   const a=2*PI*j/n;
   const dy=h*sin(a),b=angle*PI/180;
   row.push(point(x+w*cos(a),y+dy*cos(b),z+dy*sin(b)))
  }
  join(prev,row,0xdc9064);prev=row
 }
 // A transported frame follows each curl. The end pads taper around the far side.
 function digit(keys,ref,paint,thumb=false){
  const path=refine(keys,steps);let last;
  for(let i=0;i<path.length;i++){
   const [x,y,z,rad]=path[i],t=unit(sub(path[i+1]||path[i],path[i-1]||path[i]).slice(0,3));
   ref=unit(add(ref,t,-dot(ref,t)));const w=cross(ref,t),row=[];
   const f=i/steps,r=Math.max(rad,0),wide=thumb?1:1.04;
   for(let j=0;j<n;j++){
    const a=2*PI*j/n,u=cos(a)*r*wide,v=sin(a)*r*(thumb?.96:1);
    row.push(point(x+u*ref[0]+v*w[0],y+u*ref[1]+v*w[1],z+u*ref[2]+v*w[2]))
   }
   const tone=j=>{
    const a=2*PI*(j+.5)/n,u=cos(a),v=sin(a);
    const edge=thumb?0:.19*(Math.abs(u)**5),joint=thumb?0:
     .045*(Math.exp(-((f-5)**2)/.08)+Math.exp(-((f-8.8)**2)/.055));
    const k=1-edge-joint;
    let col=paint;
    if(level===2){
     const dist=thumb?(f-7.84)/1.29:(f-9.75)/1.14;
     const center=-(u*ref[0]+v*w[0]);
     const nail=clamp(1.35-dist**4-(Math.max(0,1-center)/.19)**1.5);
     col=paint+Math.round((thumb?11:7)*nail)*65536+Math.round((thumb?25:16)*nail)*256+Math.round((thumb?33:22)*nail);
    }
    return ((col>>16)*k)<<16|(((col>>8)&255)*k)<<8|((col&255)*k)|0
   };
   join(last,row,level?tone:paint);last=row
  }
 }
 for(const [i,[y,r,e,tip]] of [[-30,8.35,1,6],[-12.6,9.3,.3,11],[6.6,9.9,-.15,13],[25.7,9.8,.4,10]].entries()){
  const a=[2,.6,0,1.4][i],dist=[1.6,.6,0,1][i];
  digit([[31,y,17,6],[32,y,2,r*1.14],[30.4,y,-12+dist,r*1.15],[26,y,-19+dist,r*1.06],
   [17,y+a*.3,-25.1+dist,r],[7,y+a*.6,-27-e+dist,r*.98],[-4,y+a*.75,-25.6-e+dist,r*1.03],
   [-14,y+a,-20.4-e+dist,r],[-21.4-e,y+a,-12,r*.98],[-24.6-e,y+a,-2,r*.92],
   [-23-e,y+a,tip*.67,r*.87],[-21-e,y+a,tip,r*.64],[-17-e,y+a,tip+3.4,0]],
   [0,1,0],i===0?0xde9164:0xe4996d)
 }
 digit([[0,-28,48,13],[-9,-10,46,19],[-15,7,38,19.5],[-21,18,29,16],[-28,23,20,13.8],
  [-34,21,11,12.4],[-37,15,3,11.7],[-37.8,9,-3,11.4],[-37,4,-8,11.1],
  [-35,0,-12,9.5],[-33,-3,-14,6.6],[-31,-5,-16,0]],[0,0,1],0xe69b71,true)
 return mesh
}
const woods=[],hands=[];
export function equipment(p,draw,level=1,showHand=true){
 function place(mesh,X,Y,Z,wood){
  const g=p.grip,pts=mesh.vertices.map(([x,y,z])=>{
   const a=[g[0]+X[0]*x+Y[0]*y+Z[0]*z,g[1]+X[1]*x+Y[1]*y+Z[1]*z,g[2]+X[2]*x+Y[2]*y+Z[2]*z];
   if(wood){a.u=(y+heel)*1000;a.v=x*1000}
   return a
  });
  for(const [a,b,c,d,col] of mesh.faces)draw(pts[a],pts[b],pts[c],pts[d],col)
 }
 place(woods[level]??=beech(level),p.width.map(x=>-x),p.shaft,p.normal,true);
 if(showHand)place(hands[level]??=grippingHand(level),p.handX,p.shaft,p.handZ,false)
}

// A small, deterministic wood material in millimetres. Pores and two subtle
// burn marks stay registered to the blade at any camera angle.
export const grainWidth=1500,grainHeight=450,grainDensity=3;
let texels;
export function grain(){
 if(texels)return texels;
 const w=grainWidth,h=grainHeight,map=texels=new Uint8ClampedArray(w*h);
 let seed=217;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let y=0;y<h;y++){
  let fiber=rand()*6;
  for(let x=0;x<w;x++){
   const l=y+.7*sin(x/108+y*.02)+1.5*sin(x/235+y*.08);
   map[y*w+x]=235+sin(l*.47)*3.1+sin(l*.095)*2+sin(l*1.5)*2+fiber+rand()*12
  }
 }
 for(let i=0;i<14800;i++){
  const p=Math.floor(rand()*(w*h-16)),size=1+rand()**3*12,dark=9+rand()*32;
  for(let j=0;j<size;j++)map[p+j]-=dark*sin((j+.5)/size*PI)
 }
 function seal(s,r,fn){
  const k=Math.ceil(r*grainDensity+1);
  for(let y=-k;y<=k;y++)for(let x=-k;x<=k;x++){
   const a=x/grainDensity,b=-y/grainDensity,d=Math.hypot(a,b),i=(y+h/2)*w+s*grainDensity+x;
   if(Math.abs(d-r)<.42||Math.abs(d-r+2.6)<.27||fn(a,b,d))map[i]*=.42+.35*rand()
  }
 }
 seal(284,17.4,(x,y,d)=>d<12&&(Math.abs(Math.abs(x)-Math.abs(y))<.8||Math.hypot(x-6,Math.abs(y)-6)<2.7)||
  d>14.6&&d<17.3&&cos(16*Math.atan2(x,y))>.32)
 seal(411,18.3,(x,y,d)=>d<12&&(
  (Math.abs(x)<6&&Math.abs(y+7.5)<.83)||(Math.abs(x-5.3)<.8&&Math.abs(y+7.5)<2.8)||
  (x< -2&&Math.abs(x+y+12.6)<1&&y< -7.5)||
  Math.abs(Math.hypot(x/6,(Math.abs(y-4)-4)/3)-1)<.20))
 return map
}
