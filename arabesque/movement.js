'use strict';
// Musical time is the only clock, even when seeking or playing in slow motion.
const Movement=(()=>{
 const pi=Math.PI,rad=pi/180,sin=a=>Math.sin(rad*a),cos=a=>Math.cos(rad*a);
 const lerp=(a,b,u)=>a+(b-a)*u;
 const unit=u=>Math.max(0,Math.min(1,u));
 const smooth=u=>{u=unit(u);return u*u*(3-2*u)};
 const blend=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
 const between=(a,b,t)=>({x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t)});
 const thigh=52,shin=53,foot=18,hip=7,leg=thigh+shin;
 const toe=24,turnout=Math.asin((toe-hip)/foot)/rad;
 const rest=Ballet.pose('Pausa');
 rest.splice(0,6,0,0,-turnout,0,0,turnout);
 const standing=leg+foot*cos(turnout);
 // Canonical stage units keep the count and timing of footsteps independent
 // of screen dimensions. Include a closing step with both feet together.
 function plan(c,next){
   const dx=(next.x-c.x)*760,dz=(next.z-c.z)*380;
   const distance=Math.hypot(dx,dz);
   const jump=c.step==='Grand jeté'||c.step==='Sauté';
   const walk=c.step==='Pausa'||c.step==='Caminar';
   const flight=jump?Math.min(distance,c.step==='Sauté'?68:200):0;
   const travel=distance-flight;
   const spans=travel>.000001?Math.ceil(travel/57):0;
   const count=spans?spans+1:0;
   const fraction=count?walk?1:Math.min(c.len<=2?.58:.70,Math.max(.5/c.len,Math.round(count*1.25)*.5/c.len)):0;
   const split=jump?fraction:1-fraction;
   const mid=jump&&distance?between(c,next,travel/distance):c;
   return {dx,dz,distance,jump,spans,count,fraction,split,mid,travel};
 }
 function preview(c,next){
   const r=plan(c,next);
   return r.jump?(1+r.split)/2:r.split?r.split/2:.5
 }
 // A waypoint sets an exact musical deadline, not necessarily a stop.
 // Adjacent walks share one pair of feet. A stationary interval, a figure
 // or a sharp reversal separates runs. A lead-in to a jump and a walk
 // out of a pose use only their actual walking part of the block.
 function part(d,i){
   const c=d.clips[i];
   if(!c||c.step==='Changement'||c.step==='Pas de chat')return null;
   const next=d.clips[i+1]||d.end,r=plan(c,next);
   if(!r.count)return null;
   const b=r.jump?r.mid:next;
   return {i,c,b,prev:d.clips[i-1],next,following:d.clips[i+2]||d.end,r,len:c.len*r.fraction,
    start:r.jump?0:r.split,finish:r.jump?r.split:1,
    dx:r.dx/r.distance,dz:r.dz/r.distance}
 }
 const connected=(a,b)=>a&&b&&a.finish===1&&b.start===0&&a.dx*b.dx+a.dz*b.dz>-.45;
 const tangent=(a,b)=>a*b>0?2*a*b/(a+b):0;
 const cubic=(a,b,l,h,u)=>lerp(a,b,smooth(u))+u*(1-u)*((1-u)*l-u*h);
 // Distance in strides has a half-stride acceleration and deceleration.
 const distanceAt=(q,n)=>q<1?q*q/2:q>n?n-(n+1-q)**2/2:q-.5;
 const clockAt=(s,n)=>s<.5?Math.sqrt(2*s):s>n-.5?n+1-Math.sqrt(Math.max(0,2*(n-s))):s+.5;
 function linkRun(parts,out){
   const first=parts[0],last=parts[parts.length-1];
   const travel=parts.reduce((sum,p)=>sum+p.r.travel,0);
   const spans=Math.ceil(travel/57),stride=travel/spans,count=spans+1;
   let total=0;
   for(const p of parts){
     p.s=total/stride;total+=p.r.travel;
     p.end=p===last?spans:total/stride;
     p.q=clockAt(p.s,spans);p.until=clockAt(p.end,spans);
     p.rate=(p.until-p.q)/p.len
   }
   for(let j=0;j<parts.length;j++){
     const p=parts[j],before=parts[j-1]||p,after=parts[j+1]||p;
     p.inRate=tangent(before.rate,p.rate)*p.len;
     p.outRate=tangent(p.rate,after.rate)*p.len;
     for(const [key,scale] of [['x',760],['z',380]]){
       const k='d'+key,unit=(p.end-p.s)*stride/scale;
       p[key]=[tangent(before[k],p[k])*unit,tangent(p[k],after[k])*unit]
     }
   }
   // Monotone cubic on each axis keeps the path inside its edited bounds.
   function at(s){
     if(s<=0)return first.c;
     if(s>=spans)return last.b;
     let lo=0,hi=parts.length-1;
     while(lo<hi){
       const mid=(lo+hi)>>1;
       if(parts[mid].end<s)lo=mid+1;else hi=mid
     }
     const p=parts[lo],u=unit((s-p.s)/(p.end-p.s));
     const coord=k=>cubic(p.c[k],p.b[k],...p[k],u);
     return {x:coord('x'),z:coord('z')}
   }
   // Directions are unwrapped once, so crossing the back of the stage
   // cannot make the dancer pivot a full turn at the angle branch cut.
   const angles=[];
   for(let n=0;n<=spans;n++){
     const a=at(n-.48),b=at(n+.48),h=Math.atan2((b.x-a.x)*760,(b.z-a.z)*380);
     const prev=angles[n-1]??h;
     angles.push(prev+Math.atan2(Math.sin(h-prev),Math.cos(h-prev)))
   }
   const heading=s=>curve(angles,s/spans);
   const run={first,last,at,heading,spans,count,travel};
   for(const p of parts)out[p.i]={p,run}
 }
 // Compute a single run on demand when editing, or the whole track once
 // for playback. No computed state is written into the saved choreography.
 function routes(d,only){
   const out=[];
   let i=only??0;
   if(only!==undefined){
     let p=part(d,i);
     if(!p)return out;
     while(i>0){
       const prev=part(d,i-1);if(!connected(prev,p))break;
       p=prev;i--
     }
   }
   while(i<d.clips.length){
     let p=part(d,i++);
     if(p){
       const parts=[p];
       while(i<d.clips.length&&p.finish===1){
         const next=part(d,i);if(!connected(p,next))break;
         parts.push(next);p=next;i++
       }
       if(parts.length>1)linkRun(parts,out)
     }
     if(only!==undefined)break
   }
   return out
 }
 function phrase({c,next,t,route}){
   const r=plan(c,next);
   if(r.count&&(r.jump?t<r.split:t>=r.split)){
     const a=c,b=r.jump?r.mid:next;
     const f=unit((t-(r.jump?0:r.split))/r.fraction);
     const {p,run}=route||{};
     const q=run?cubic(p.q,p.until,p.inRate,p.outRate,f):f*r.count;
     const spans=run?run.spans:r.spans;
     const k=Math.min(spans,Math.floor(q)),u=q-k,d=distanceAt(q,spans);
     const pos=run?run.at(d):between(a,b,d/spans);
     return {kind:'walk',pos,a,b,q,k,u,d,r,run};
   }
   if(r.jump){
     const u=unit((t-r.split)/(1-r.split));
     const from=(1-Math.min(.65,1.15/(c.len*(1-r.split))))/2;
     const f=unit((u-from)/(1-2*from));
     return {kind:'jump',pos:between(r.mid,next,f),u,f,from,r}
   }
   return {kind:'pose',pos:c,u:unit(t/r.split),r}
 }
 function position(info){
   const {x,z}=phrase(info).pos;
   return {x,z}
 }
 // Footprints are fixed in the projected stage with their own depth and
 // scale. Only the free foot interpolates between successive footprints.
 function walk(frame,c,project,root){
   const {a,b,k,u,q,r,run}=frame,{spans,count,travel}=run||r;
   const {dx,dz,distance}=run?run.first.r:r;
   const dir=Math.abs(dx)<1?(c.flip?-1:1):Math.sign(dx);
   const lead=dir*(k%2?-1:1);
   const across=dx/distance, depth=Math.abs(dz/distance);
   const activity=Math.min(1,travel/spans/28);
   const envelope=smooth(Math.min(q,count-q)/.8);
   const swing=smooth((u-.065)/.87);
   const arc=Math.sin(pi*swing);
   const roll=Math.sin(pi*u)**2;
   function mark(n,side){
     n=Math.max(0,Math.min(n,spans));
     const p=project(run?run.at(n):between(a,b,n/spans));
     const edge=n===0||n===spans;
     const off=edge?toe:6+depth*4;
     return {x:p.x+p.s*side*off,y:p.y,angle:edge?side*turnout:side*15+across*6}
   }
   let p=rest.slice();
   const sway=-lead*roll*(2+3.5*depth)*activity;
   const feet=[-1,1].map(side=>{
     let free=side===lead;
     const start=mark(free?k-1:k,side),end=mark(free?k+1:k,side);
     const lift=free?arc*(7+11*activity):0;
     const x=lerp(start.x,end.x,swing);
     const y=lerp(start.y,end.y,swing)-lift*root.s;
     const angle=lerp(start.angle,end.angle,swing)+(free?
       arc*(-across*(36-48*swing)-side*12*depth):0);
     const ax=(x-root.x)/root.s-sway-side*hip-foot*sin(angle);
     const down=(y-root.y)/root.s-foot*cos(angle);
     const reach=Math.sqrt(Math.max(0,leg*leg-ax*ax))-down;
     return {side,ax,down,angle,reach,x,y,planted:!free||swing===0||swing===1}
   });
   // Lower the hips at double support. Solve the knee of each leg against
   // its target ankle with the law of cosines, keeping both bones rigid.
   const height=Math.min(feet[0].reach,feet[1].reach)-envelope*(.42+(1-roll)*1.6);
   for(const f of feet){
     const {side,ax,down,angle}=f, ay=height+down;
     const reach=Math.hypot(ax,ay);
     const base=Math.atan2(ax,ay);
     const bend=depth>.78?side:dir;
     const knee=bend*Math.acos(Math.max(-1,Math.min(1,
          (thigh*thigh+reach*reach-shin*shin)/(2*thigh*reach))));
     const upper=base+knee;
     const lower=Math.atan2(ax-thigh*Math.sin(upper),ay-thigh*Math.cos(upper));
     p.splice(side===-1?0:3,3,upper/rad,lower/rad,angle);
   }
   const pulse=lead*Math.cos(pi*u)*activity;
   const arms=[-62-12*pulse,-37-13*pulse,-14-9*pulse,
     62-12*pulse,37-13*pulse,14-9*pulse];
   for(let i=0;i<6;i++)p[6+i]=lerp(rest[6+i],arms[i],envelope);
   p[12]=envelope*(across*4.5-1.6*pulse);
   p[13]=lerp(rest[13],dir*10,envelope);
   return {p,height,shift:sway,feet,front:lead,heading:envelope>.1?dir:0}
 }
 // Both toes stay planted through the plié or heel rise.
 function twoFeet(p,angle,bend){
   const x=toe-hip-foot*sin(angle);
   const a=leg*cos(bend),b=(shin-thigh)*sin(bend);
   const axis=(Math.asin(x/Math.hypot(a,b))+Math.atan2(b,a))/rad;
   const top=axis+bend,bot=axis-bend;
   p.splice(0,6,-top,-bot,-angle,top,bot,angle);
   return {p,height:thigh*cos(top)+shin*cos(bot)+foot*cos(angle),shift:0}
 }
 function jump(frame,c){
   const {u,f,from}=frame;
   const shape=Ballet.pose(c.step,c.flip);
   const plié=Ballet.pose('Plié',c.flip);
   if(f===0||f===1){
     const time=Math.min(u,1-u)/from;
     const depth=Math.sin(pi*time)**2;
     const arms=blend(rest,plié,smooth(time));
     const angle=lerp(turnout,78,depth);
     return twoFeet(arms,lerp(angle,7,smooth((time-.55)/.45)),27*depth)
   }
   const power=4*f*(1-f);
   const spread=smooth(Math.min(f,1-f)/.45);
   const takeoff=twoFeet(plié,7,0);
   const p=blend(takeoff.p,shape,spread);
   p[14]=shape[14]*power;
   return {p,height:takeoff.height+p[14],shift:0}
 }
 function figure(frame,c,first){
   const {u,r}=frame;
   const goal=Ballet.pose(c.step,c.flip);
   const balanced=['Passé','Arabesque','Attitude'].includes(c.step);
   const pivot=c.step==='Pirouette';
   let strength;
   if(balanced||pivot){
     const ramp=Math.min(.32,.68/(c.len*r.split));
     const lift=first&&balanced?1:smooth(u/ramp);
     strength=lift*smooth((1-u)/ramp);
     if(pivot){
       const turn=smooth((u-ramp)/(1-2*ramp));
       goal[15]=360*turn*(c.flip?-1:1);
       goal[13]+=15*Math.sin(2*pi*turn)
     }
     const breath=Math.sin(u*pi);
     goal[13]+=breath*4;
     goal[6]+=breath*4;goal[9]-=breath*4;
     if(c.step==='Arabesque'){
       goal[12]*=1-.18*breath;
       const n=c.flip?3:0;
       goal[n]-=(c.flip?-1:1)*6*breath;
       goal[n+1]=goal[n]
     }
   }else strength=Math.sin(pi*u)**2;
   if(c.step==='Pausa'||c.step==='Caminar')return {p:rest.slice(),height:standing,shift:0};
   const p=blend(rest,goal,strength);
   if(c.step==='Plié')return twoFeet(p,lerp(turnout,78,strength),39*strength);
   if(c.step==='Relevé')return twoFeet(p,lerp(turnout,6,strength),0);
   // Rotate about the toe of the supporting leg, even through a pirouette.
   if(pivot)p[15]=goal[15];
   const side=c.flip?-1:1,i=c.flip?0:3;
   const height=thigh*cos(p[i])+shin*cos(p[i+1])+foot*cos(p[i+2]);
   const axis=hip*side+thigh*sin(p[i])+shin*sin(p[i+1])+foot*sin(p[i+2]);
   const shift=side*toe-axis*cos(p[15]);
   // Roll the working foot off its toe before lifting the knee. Its
   // lowest point must never pass through the floor of the support leg.
   const free=3-i;
   const gap=height-thigh*cos(p[free])-shin*cos(p[free+1]);
   if(c.step==='Tendu'){
     // Extend the straight leg only as far as the pointed toe can reach.
     const reach=(height-foot*cos(p[free+2]))/leg;
     p[free]=p[free+1]=-side*Math.acos(unit(reach))/rad;
   }else if(gap<foot*cos(p[free+2])){
     p[free+2]=-side*Math.acos(Math.max(-1,gap/foot))/rad;
   }
   return {p,height,shift,front:-side}
 }
 function frame(info,project){
   const phase=phrase(info),root=project(phase.pos);
   const body=phase.kind==='walk'?walk(phase,info.c,project,root):
     phase.kind==='jump'?jump(phase,info.c):figure(phase,info.c,info.i===0);
   return {...root,body,kind:phase.kind}
 }
 // Piecewise Hermite interpolation; zero slopes where motion reverses.
 function curve(a,t){
   const f=unit(t)*(a.length-1),i=Math.min(a.length-2,Math.floor(f)),u=f-i;
   function slope(k){
     if(k===0||k===a.length-1)return 0;
     const l=a[k]-a[k-1],r=a[k+1]-a[k];
     return l*r>0?2*l*r/(l+r):0
   }
   return a[i]+(a[i+1]-a[i])*smooth(u)+u*(1-u)*((1-u)*slope(i)-u*slope(i+1))
 }
 // Normalised timing from solo, barre and studio video. See tests/capture.md.
 // Keep these dimensionless. Anatomy, tempo and distance are solved per clip.
 const measured={
   drive:[0.0,0.03,0.074,0.129,0.208,0.297,0.384,0.473,0.555,0.625,0.689,0.755,0.828,0.893,0.938,0.975,1.0],
   unweight:[0.0,0.018,0.061,0.119,0.223,0.349,0.471,0.601,0.705,0.776,0.832,0.88,0.926,0.961,0.98,0.994,1.0],
   cross:[0.0,0.052,0.114,0.186,0.274,0.369,0.463,0.558,0.648,0.731,0.807,0.866,0.914,0.951,0.974,0.991,1.0],
   extendKnee:[0.0,0.0,0.0,0.0,0.0,0.023,0.082,0.161,0.247,0.36,0.509,0.657,0.768,0.845,0.913,0.966,1.0],
   absorb:[0.0,0.09,0.2,0.325,0.491,0.704,0.872,0.934,0.973,0.996,1.0,1.0,1.0,1.0,1.0,1.0,1.0],
   bend:[0.0,0.006,0.035,0.101,0.193,0.286,0.375,0.457,0.535,0.618,0.705,0.789,0.873,0.96,0.999,0.892,0.601,0.29,0.096,0.017,0.0],
   brush:[0.0,0.016,0.024,0.029,0.031,0.034,0.064,0.111,0.182,0.276,0.388,0.511,0.631,0.747,0.859,0.942,1.0],
   carry:[0.0,0.006,0.024,0.058,0.105,0.161,0.23,0.315,0.419,0.532,0.639,0.737,0.823,0.891,0.944,0.982,1.0],
   heel:[0.0,0.028,0.095,0.223,0.346,0.461,0.558,0.65,0.736,0.815,0.883,0.939,0.971,0.989,0.996,0.999,1.0],
   saut:[0.0,0.12,0.29,0.513,0.663,0.786,0.909,0.972,1.0,0.987,0.948,0.846,0.748,0.619,0.393,0.185,0.0],
   openArms:[0.0,0.11,0.267,0.464,0.649,0.797,0.904,0.974,0.995,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],
   pas:[0.0,0.0,0.0,0.0,0.0,0.0,0.074,0.352,0.616,0.807,0.962,0.988,0.844,0.631,0.437,0.228,-0.0],
   jete:[0.0,0.345,0.66,0.86,0.956,0.981,0.99,0.999,0.972,0.875,0.804,0.743,0.652,0.526,0.332,0.121,-0.0],
   avant:[0.0,0.138,0.269,0.392,0.508,0.617,0.723,0.806,0.865,0.913,0.959,0.995,1.0,1.0,1.0,1.0,1.0],
   arriere:[0.0,0.125,0.243,0.351,0.452,0.562,0.686,0.793,0.886,0.951,0.98,0.998,1.0,1.0,1.0,1.0,1.0],
   reach:[0.0,0.165,0.326,0.489,0.611,0.699,0.77,0.826,0.871,0.906,0.935,0.959,0.98,0.991,0.997,0.999,1.0],
   retire:[0.0,0.034,0.082,0.148,0.229,0.326,0.425,0.522,0.605,0.681,0.754,0.823,0.889,0.941,0.981,0.994,1.0],
   incline:[0.0,0.072,0.038,-0.142,-0.321,-0.433,-0.567,-0.782,-0.973,-0.965,-0.761,-0.551,-0.446,-0.404,-0.326,-0.16,0.0],
   wing:[0.0,0.023,0.065,0.126,0.204,0.294,0.396,0.507,0.617,0.717,0.807,0.883,0.939,0.973,0.991,0.998,1.0],
   raise:[0.0,0.012,0.047,0.109,0.178,0.228,0.248,0.265,0.294,0.345,0.419,0.523,0.661,0.808,0.923,0.983,1.0],
   hip:[0.0,0.082,0.217,0.37,0.494,0.578,0.637,0.686,0.734,0.784,0.831,0.87,0.906,0.944,0.979,0.997,1.0],
   pivot:[0.0,0.0,0.0,0.0,0.006,0.049,0.126,0.244,0.338,0.427,0.517,0.604,0.688,0.779,0.872,0.944,1.0],
   spot:[0.0,0.0,0.0,0.0,0.0,0.0,0.039,0.166,0.287,0.416,0.556,0.676,0.773,0.853,0.92,0.967,1.0],
   elbow:[0.0,0.01,0.038,0.112,0.227,0.375,0.529,0.688,0.837,0.966,1.0,1.0,1.0,1.0,1.0,1.0,1.0],
   wrist:[0.0,0.0,0.004,0.026,0.075,0.153,0.245,0.347,0.455,0.568,0.674,0.77,0.853,0.918,0.963,0.988,1.0],
   balance:[0.0,0.311,0.858,0.96,0.645,0.232,0.044,0.199,0.386,0.472,0.525,0.398,0.084,-0.276,-0.338,-0.123,0.0],
   port:[0.0,0.0,0.003,0.012,0.033,0.066,0.12,0.204,0.321,0.464,0.615,0.752,0.858,0.93,0.972,0.992,1.0],
 };
 const track=(name,t)=>curve(measured[name],t);
 return {frame,position,plan,routes,preview,phrase,curve,track};
})();
