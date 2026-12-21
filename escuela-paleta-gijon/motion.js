export const {sin,cos,sqrt,PI,abs,min,max}=Math, rad=PI/180, up=[0,1,0], fwd=[0,0,-1];
export const v=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,n)=>a.map(x=>x*n),add=(a,b,t)=>v(a,mul(b,t)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),unit=a=>mul(a,1/(len(a)||1)),cross=([x,y,z],[i,j,k])=>[y*k-z*j,z*i-x*k,x*j-y*i],mix=(a,b,t)=>a+(b-a)*t,clamp=x=>max(0,min(1,x)),lerp=(a,b,t)=>add(a,sub(b,a),t),ease=t=>clamp(t)**2*(3-2*clamp(t)),right=a=>[cos(a),0,sin(a)],forward=a=>[sin(a),0,-cos(a)];
// Nonuniform Hermite interpolation in metres, seconds and degrees.
function curve(t,keys,swing=false){
 let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++;
 let a=keys[i],b=keys[i+1],p=keys[i-1]||a,q=keys[i+2]||b,h=b[0]-a[0],u=clamp((t-a[0])/h);
 // A sharper, continuous swing through contact, not a brake at the impact key.

 const lead=swing&&a[0]===hit?1.19:1, trail=swing&&b[0]===hit?1.19:1;
 return a.slice(1).map((x,j)=>{j++;return mix(x,b[j],ease(u))+u*(1-u)*h*(lead*(1-u)*(b[j]-p[j])/(b[0]-p[0])-trail*u*(q[j]-x)/(q[0]-a[0]))})
}
export const release=1.28,bounce=1.48,plant=1.78,hit=2,recover=2.53,wall=3.08,end=3.94;
// All lengths in metres. The impact centre is 42 cm from the heel.
export const radius=.0235, batLength=.495, heel=.078, bladeLength=.420-heel, halfThickness=.014;
const gripRoll=31.03*rad;
export const markers=[0,1.08,release,bounce,hit,2.21,wall], bounds=[0,.36,1.16,1.43,1.86,2.055,2.65,end];
export const steps=[[-1,-.15,35.56,0,0,6],[1,.15,35.34,0,0,16],[-1,-.14,34.92,.25,.78,9],[1,.16,34.01,.75,1.26,58],[-1,-.17,33.23,1.21,plant,12],[1,.24,32.78,2.01,recover,12]];
function foot(t,s){
 let feet=steps.filter(x=>x[0]==s),[_,x,z,,,a]=feet[0],lift=0,tilt=0;
 for(let [,xx,zz,start,finish,yaw] of feet.slice(1)){
 let u=clamp((t-start)/(finish-start)),k=ease(u);
 x=mix(x,xx,k);z=mix(z,zz,k);a=mix(a,yaw,k);
 if(u>0&&u<1){lift=(finish<1?.095:.132)*sin(PI*u)**1.25;tilt=.41*sin(2*PI*u)*sin(PI*u)}
 }
 return {at:[x,.087+lift,z],yaw:a*rad,tilt}
}
function joint(a,b,pole,L,M){
 let d=sub(b,a),e=unit(d),p=unit(add(pole,e,-dot(e,pole))),l=min(L+M,len(d)),x=(L*L-M*M+l*l)/(2*l);
 return add(add(a,e,x),p,sqrt(max(0,L*L-x*x)))
}
export function pose(t,error=''){
 const [z,y,x,hips,shoulders,lean,side]=curve(t,[
 [0,35.45,.913,0,9,15,12,1],[.22,35.415,.865,.057,12,20,16,2],
 [.5,35.30,.922,.055,7,9,14,1],[.78,35.05,.852,-.038,5,4,16,0],
 [1,34.69,.928,-.045,11,14,14,2],[1.26,34.25,.84,.065,37,51,17,5],
 [1.43,34.04,.891,.097,47,63,14,6],[1.68,33.84,.847,.085,55,76,15,7],
 [1.78,33.77,.801,.07,54,78,16,7],[1.86,33.705,.795,.041,44,74,16,7],
 [1.94,33.61,.80,-.008,28,55,16,7],[2,33.52,.829,-.054,12,22,14,6],
 [2.09,33.39,.884,-.107,-6,-17,11,2],[2.22,33.23,.921,-.11,-14,-39,8,-2],
 [2.38,33.09,.92,-.038,-7,-24,8,-2],[recover,32.963,.861,.048,2,-1,13,0],
 [2.74,32.957,.902,.012,4,6,11,0],[3.3,32.949,.884,.008,3,5,12,0],[end,32.94,.875,.007,3,5,13,0]]);
 const pelvis=[x,y,z],h=hips*rad,rot=shoulders*rad,axis=unit([side*rad,1,-lean*rad]),neck=add(pelvis,axis,.543),lat=unit(add(right(rot),axis,-dot(right(rot),axis))),chest=add(pelvis,axis,.465);
 let legs=[-1,1].map(s=>{let footPos=foot(t,s),hip=add(pelvis,right(h),s*.094),ankle=footPos.at; // Roll over the forefoot to keep a fixed leg length through push-off.
 const rotated=r=>add(add(ankle,up,.18*sin(r)-.087*(1-cos(r))),forward(footPos.yaw),.18*(1-cos(r))+.087*sin(r));
 if(len(sub(hip,ankle))>.882){
  let lo=0,hi=1.13;
  for(let i=0;i<10;i++){let m=(lo+hi)/2;if(len(sub(hip,rotated(m)))>.882)lo=m;else hi=m}
  ankle=rotated(hi);footPos.tilt+=hi
 }
 // Limit the toe and heel to the playing surface.
 const lowest=Math.max(...[[-.077,.088],[.126,.085],[.187,.085],[.218,.069]].map(([x,y])=>y*cos(footPos.tilt)+x*sin(footPos.tilt)));
 ankle[1]=max(ankle[1],lowest);
 let knee=joint(hip,ankle,forward(footPos.yaw+s*.13),.445,.44);return {...footPos,hip,knee,ankle}});
 let rs=add(chest,lat,.196),ls=add(chest,lat,-.196);
 // Wrist path relative to the centre of the pelvis, then blade elevation and sweep.
 let swingT=error==='tarde'?t-.105*ease((t-1.42)/.24)*(1-ease((t-2.28)/.4)):t;
 let [wx,wy,wz,az,el]=curve(swingT,[
 [0,.43,.115,-.32,31,32],[.41,.4,.18,-.4,28,29],[.76,.39,.228,-.49,18,37],
 [1.05,.41,.13,-.28,42,30],[1.20,.415,.212,.04,79,44],[release,.392,.29,.269,99,53],
 [1.60,.37,.45,.54,112,74],[1.73,.358,.497,.6,127,72],[1.80,.397,.479,.607,148,63],
 [1.87,.553,.342,.488,164,9],[1.917,.70,.207,.25,160,-14],
 [1.968,.767,.125,-.123,130,-22],[2,.68,.148,-.503,79.7,-18],
 [2.032,.401,.224,-.644,33,-5],[2.086,-.013,.405,-.692,-12,56],
 [2.20,-.336,.63,-.526,-60,73],[2.29,-.367,.699,-.435,-72,74],
 [2.44,-.049,.479,-.594,-43,59],[2.62,.253,.291,-.486,-8,44],[2.86,.34,.184,-.405,12,33],[end,.312,.20,-.417,10,37]],true);
 const reach=sub(v(pelvis,[wx,wy,wz]),rs),dist=len(reach);
 // Soft reach limit, including the distance from wrist to centre of grasp.
 const reachLimit=dist<.62?dist:.62+.053*Math.tanh((dist-.62)/.053);
 let grip=add(rs,unit(reach),reachLimit),shaft=add(mul(forward(az*rad),cos(el*rad)),up,sin(el*rad));
 let blade=add(grip,shaft,bladeLength);
 let [lx,ly,lz]=curve(t,[[0,-.139,.182,-.453],[.45,-.083,.143,-.405],[.78,-.237,.121,-.306],
 [1.05,-.067,.215,-.46],[1.23,.307,.383,-.561],[release,.36,.178,-.569],
 [1.325,.390,.016,-.533],[1.66,.348,.18,-.595],[1.78,.261,.29,-.702],
 [1.90,.058,.33,-.683],[1.98,-.242,.324,-.49],[2.08,-.282,.306,-.385],
 [2.22,-.357,.23,-.245],[2.41,-.412,.206,-.316],[2.71,-.19,.233,-.456],[end,-.157,.205,-.452]]);
 let palm=v(pelvis,[lx,ly,lz]);
 // Solve the elbow from the shoulder and grasp. Keep the handle clear of the wrist.
 let arms=[[ls,palm,-1],[rs,grip,1]].map(([shoulder,hand,s])=>{
 let pole=add(mul(lat,s*.78),[0,-1,.48],1);
 if(s>0) {
   pole=lerp(pole,[.8,-.4,-.48],ease((swingT-2.015)/.11)*(1-ease((swingT-2.48)/.25)));
   pole=lerp(pole,[1,-.28,.25],ease((swingT-1.945)/.075)*(1-ease((swingT-2.046)/.065)));
 }
 let elbow=joint(shoulder,hand,pole,.325,.379);
 let direction=unit(sub(hand,elbow));
 if(s>0){
   const parallel=dot(shaft,direction);
   const lateral=unit(add(direction,shaft,-parallel));
   const along=.52;
   direction=add(mul(lateral,sqrt(1-along*along)),shaft,along);
 }
 let wrist=add(hand,direction,-.077);
 elbow=joint(shoulder,wrist,sub(elbow,shoulder),.325,.302);
 return {shoulder,elbow,wrist,hand}
 });
 // The same hand holds the same handle at every phase. Use the wrist
 // to fix the roll of the bat, including during the overhead preparation.
 const back=sub(arms[1].wrist,grip);
 const handZ=unit(add(back,shaft,-dot(back,shaft)));
 const handX=cross(shaft,handZ);
 const normal=add(mul(handZ,cos(gripRoll)),handX,sin(gripRoll));
 const width=cross(normal,shaft);
 let gaze=curve(t,[[0,3,4],[.88,7,9],[release,30,34],[bounce,49,56],[1.86,56,40],[2,57,29],[2.08,26,10],[2.23,1,-1],[wall,-2,-3],[end,-10,5]]);
 return {openHand:ease((t-release+.06)/.15),pelvis,neck,lat,axis,chest,h,rot,legs,arms,gaze,blade,grip,shaft,width,normal,palm,handX,handZ}
}
const start=add(pose(release).palm,[0,-.053,0],1),p=pose(hit),contact=add(p.blade,p.normal,-(radius+halfThickness));
export const drop=lerp(start,contact,.31);drop[1]=radius;
export const apex=(hit+bounce)/2+(contact[1]-radius)/(9.81*(hit-bounce));
export const stops=[...markers,plant,apex,recover,end].sort((a,b)=>a-b);
const land=[-3.1,radius,19.5],out=wall-hit,back=end-wall;
const target=[(land[0]*out+contact[0]*back)/(out+back),
 (contact[1]*back+radius*out)/(out+back)+4.905*out*back,radius];
function arc(a,b,duration,u){return add(lerp(a,b,u),up,4.905*duration*duration*u*(1-u))}
export function ballAt(t,error=''){
 if(t<release)return add(pose(t).palm,up,-.053);
 let b=drop.slice(),c=contact.slice();
 if(error==='cerca'){b[0]-=.372;c[0]-=.55}
 if(t<=bounce)return arc(start,b,bounce-release,(t-release)/(bounce-release));
 if(t<=hit)return arc(b,c,hit-bounce,(t-bounce)/(hit-bounce));
 if(error){let dt=t-hit;return [c[0]+dt*.65,max(radius,c[1]+dt*((c[1]-radius)/(hit-bounce)-4.905*(hit-bounce))-4.905*dt*dt),c[2]-dt*.93]}
 if(t<=wall)return arc(contact,target,wall-hit,(t-hit)/(wall-hit));
 return arc(target,land,end-wall,(t-wall)/(end-wall))
}

// A return of a given depth. Keep the same horizontal speed after the wall
// and solve for the height at the frontis with continuous vertical velocity.
export function example(depth){
 const out=wall-hit,back=depth/29.55,finish=[-2.45,radius,depth];
 const high=[-1.08,(contact[1]*back+finish[1]*out)/(out+back)+4.905*out*back,radius];
 return {depth,decision:depth<=14?0:depth>=24.5?2:1,at(t){
  if(t<hit)return ballAt(t);
  return t<=wall?arc(contact,high,out,(t-hit)/out):arc(high,finish,back,clamp((t-wall)/(end-wall)))
 }}
}
