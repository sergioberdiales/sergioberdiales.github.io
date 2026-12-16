'use strict';
// An editable study after the linked quartet, with an original synthesized
// reduction of Tchaikovsky's Op. 20, Act II, no. 13, IV. No recorded audio.
const Swans=(()=>{
 const title='El lago de los cisnes', music='Danza de los pequeños cisnes';
 const names=['Enlace','Pas de chat','Changement','Échappé','Reverencia','Retiré'];
 function example(){
   const figures=[0,1,1,2,3,1,1,3,5,4];
   const offset=[0,0,.150,0,0,0,-.150,0,0,0,0];
   const dancers=['Alba','Vera','Luna','Clara'].map((name,i)=>{
     const x=.5+(i-1.5)*.108,z=.62;
     const clips=figures.map((n,k)=>({
       step:names[n],len:4,x:x+offset[k],z,flip:k===9?i<2:[2,3,5,8].includes(k)
     }));
     return {name,color:i,tone:[0,1,3,0][i],swan:true,clips,end:{x,z}}
   });
   return {title,version:1,dancers,audio:null,score:'cygnets',beats:40,bpm:100,offset:0}
 }

 // Dimensionless trajectories from frontal video. Data provenance and
 // processing notes in tests/capture.md. The renderer never needs a video.
 const tracks={
   // ENB, frames 10–70. Elbow drop, shoulder obliquity and nose
   // elevation with respect to the shoulder line. One four-beat cycle.
   elbow:[0,.33,.43,.96,1.15,.62,.48,.68,.34,.04,0,.42,.87,1.21,1.23,.92,.79,.19,-.54,.24,.89,.62,-.29,-.14,.2,.12,-.11,-.21,.03,.32,0],
   shoulder:[0,-.03,-.15,-.24,-.13,.02,.37,.7,.93,1.33,1.38,1.26,1.15,1.17,1.26,1.18,.41,0,-.1,-.65,-.98,-1.14,-1.26,-1.49,-1.35,-1,-.72,-.53,-.62,-.45,0],
   chin:[0,-.04,-.13,-1.05,-1.54,-1.37,-1.05,-1.09,-.78,-.94,-1.88,-2.19,-2.27,-2.33,-2.68,-2.93,-2.74,-3.04,-3.2,-3.27,-2.93,-2.5,-2.48,-1.93,-.76,.09,.03,.42,1,.54,0],
   jump:[0.0,0.035,0.211,0.434,0.641,0.812,0.943,0.994,1.0,0.963,0.848,0.661,0.424,0.178,0.0],
   lean:[0.0,-0.395,-0.888,-1.0,-0.888,-0.823,-0.729,-0.633,-0.558,-0.416,-0.325,-0.412,-0.469,-0.286,0.0],
   rise:[0.0,0.136,0.426,0.707,0.899,1.0,1.0,0.963,0.919,0.888,0.886,0.851,0.749,0.55,0.269,0.0],
   balance:[0.0,-0.31,-0.789,-1.0,-0.772,-0.354,0.144,0.419,0.28,0.4,0.892,0.975,0.461,-0.055,-0.155,0.0],
   open:[0.0,0.035,0.108,0.236,0.438,0.661,0.831,0.944,1.0,0.999,0.921,0.733,0.486,0.253,0.078,0.009,0.0],
   up:[0.0,0.168,0.45,0.725,0.898,0.984,1.0,0.963,0.9,0.88,0.903,0.901,0.82,0.631,0.316,0.047,0.0],
   lift:[0.0,-0.008,-0.0,0.051,0.213,0.496,0.737,0.864,0.978,1.0,0.847,0.59,0.309,0.111,0.026,0.0],
   fold:[0.0,0.134,0.337,0.565,0.788,0.941,1.0,0.981,0.874,0.702,0.485,0.226,0.0],
   shift:[0.0,-0.106,-0.103,-0.204,-0.467,-0.788,-1.0,-0.97,-0.668,-0.221,0.123,0.197,0.0],
   turn:[0.0,-0.002,0.0,0.007,0.021,0.058,0.151,0.303,0.479,0.656,0.818,0.935,0.998,1.018,1.012,1.0],
   turn2:[0.0,0.106,0.439,0.934,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0],
 };
 const pi=Math.PI;
 const unit=x=>Math.min(1,Math.max(0,x));
 const smooth=x=>unit(x)**2*(3-2*unit(x));
 const sample=(name,t)=>Movement.curve(tracks[name],t);
 function phase({c,t}){
   const b=t*c.len,k=Math.min(c.len-1,Math.floor(b)),u=b-k;
   // Short acceleration at toe-off, close to constant velocity in air.
   const v=unit((u-.286)/.462),e=.15;
   const f=(v<e?v*v/(2*e):v>1-e?1-e-(1-v)**2/(2*e):v-e/2)/(1-e);
   return {b,k,u,f,progress:(k+f)/c.len}
 }
 // Stationary steps with edited destinations use an explicit walk.
 // Only the two travelling jumps move their root during flight.
 const walks=(c,next)=>c&&names.includes(c.step)&&c.step!=='Pas de chat'&&c.step!=='Changement'&&
    (c.x!==next.x||c.z!==next.z);
 function position(info){
   if(walks(info.c,info.next))return Movement.position(info);
   const {c,next}=info,{progress}=phase(info);
   return {x:c.x+(next.x-c.x)*progress,z:c.z+(next.z-c.z)*progress}
 }
 function frame(info,project){
   const clock=(info.start||0)+info.t*info.c.len;
   if(walks(info.c,info.next)){
    const motion=Movement.phrase(info);
    if(motion.kind==='walk')return {...project(motion.pos),body:null,kind:'walk'};
    info={...info,t:motion.u,next:{...info.c,step:'Pausa'}}
   }
   const {c,next}=info,{b,k,u}=phase(info);
   const step=names.indexOf(c.step),beat=clock;
   const moving=c.x!==next.x||c.z!==next.z;
   const dir=next.x!==c.x?Math.sign(next.x-c.x):c.flip?-1:1;
   const stage=position(info),root=project(stage),p=Ballet.pose('Pausa');
   const cat=step===1,retire=step===5,escape=step===3;
   const side=dir*(k%2?-1:1);
   const final=step===4;
   const t=final&&next.step?smooth(Math.min(info.t/.55,(1-info.t)/.45)):info.t;
   const release=final?smooth(t/.39):0;
   const bow=final?smooth((t-.25)/.52):0;
   const fromBallet=info.prev&&(!names.includes(info.prev.step)||walks(info.prev,c));
   const toBallet=next.step&&!names.includes(next.step);
   const bridge=Math.min(.46,c.len*.45);
   const join=Math.max(fromBallet?1-smooth(b/bridge):0,toBallet?1-smooth((c.len-b)/bridge):0);
   const intro=step===0&&!moving;
   const lead=cat?dir:side;
   const rise=sample('rise',u),up=sample('up',u);
   // Blend a little of the measured apex plateau into a ballistic arc.
   // Preserve the continuous plié at each new beat.
   const jump=.68*sample('jump',u)+.32*Math.sin(pi*u)**2;
   const level=escape?up:retire?rise:jump;
   const hopping=cat||step===2||moving;
   const open=escape?smooth(sample('open',u)/.94):0;
   const extension=retire?unit(sample('lift',u)):0;
   const weight=sample('shift',u);
   const shift=cat?dir*(-5.2*Math.sin(2*pi*u)*Math.sin(pi*u)+weight*1.4)
     :retire?-side*8.6*rise:side*sample('lean',u)*1.25;
   const tilt=retire?side*sample('balance',u):dir*sample('lean',u);
   const prep=intro?sample('rise',t):0;
   const height=intro?103+(info.prev?0:9.4)*(1-smooth(t))+12.3*prep:
    103+(hopping?(cat?31:34)*jump:retire?18.9*rise:escape?18.8*up*(1-open)+15.84*open:0);
   // The leading foot leaves first and alights first. The other foot
   // brushes the calf and folds to a different height before closing.
   const lift=[-1,1].map(s=>{
     if(retire)return s===lead?extension:0;
     if(!cat)return 0;
     const leading=s===lead,v=(u-(leading?.012:.215))/(leading?.704:.759);
     return unit((.54*sample('lift',v)+.46*sample('fold',v))*(leading?1:.92))
   });
   const q=(beat+.48)%4;
   const turn=t=>.77*sample('turn',t)+.23*sample('turn2',t);
   const heading=q<2?-1+2*turn(q):1-2*turn(q-2);
   const cadence=beat%4/4;
   const soft=1-release;
   const breath=Math.sin(beat*pi/2-.63);
   const lean=sample('shoulder',cadence),chin=sample('chin',cadence);
   const elbow=sample('elbow',cadence);
   const sweep=final?smooth((t-.05)/.49):0;
   const incline=final?smooth((t-.43)/.34)*(1-.64*smooth((t-.80)/.20)):0;
   const look=heading*.88*soft+dir*(sweep*.64-incline*.25);
   const dynamic=intro?prep:final?0:level;
   p[12]=(tilt*1.6+lean*1.5+.72*breath)*soft+dir*incline*5;
   p[13]=(chin*2.7+1.5-3*dynamic)*soft+incline*19;
   p[14]=Math.max(0,height-121);
   // Secondary cloth motion follows the leg and continues into landing.
   const lag=u-.075*smooth((1-u)/.15);
   const fabricTilt=cat?lead*(sample('fold',(lag-.012)/.704)-sample('fold',(lag-.215)/.759))*.109
      :retire?lead*sample('lift',lag)*.102:0;
   const fabricLift=hopping?(sample('jump',lag)-sample('jump',u))*6.4:
      (intro?prep:final?incline:rise)*1.13;
   const body={p,height,join,fabricTilt,fabricLift,shift:final?dir*bow*1.7:intro?-dir*prep*2.8:shift,
     front:dir,heading,look,open,lift,elbow,lean,breath,release,
     incline,lead,cat,retire,final,finishT:final?t:0,stage,beat,
     change:step===2?Math.max(0,(height-122)/15):0,
     crossing:(info.crossing||1)*(step===2?(k%2?-1:1)*(1-2*smooth((u-.34)/.36)):1),
     bow,level:dynamic,chain:soft,wings:release,cygnet:true};
   return {...root,body,kind:'cygnet'}
 }

 // At each waist the two hands come from the dancers on either side.
 // On the ends, the outside arm folds back to meet its neighbour.
 // Work in the stage frame so solo view and camera orbit keep the pose.
 function link(hits){
   const row=hits.filter(h=>h.body?.cygnet).sort((a,b)=>a.x-b.x);
   const xyz=h=>[(h.body.stage.x-.5)*760,h.body.height,(h.body.stage.z-.5)*380];
   const dist=(l,r)=>{const a=xyz(l),b=xyz(r);return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])};
   function give(l,ls,r,rs,target,weight){
    for(const [h,s] of [[l,ls],[r,rs]]){
      const o=xyz(h),v=target.map((n,k)=>n-(k===1?0:o[k]));
      const key=s>0?'right':'left';
      h.body[key]={point:v,strength:weight,inside:Math.abs(v[0])<27}
    }
   }
   for(let first=0;first<row.length;){
     let last=first;
     while(last+1<row.length&&dist(row[last],row[last+1])<=86)last++;
     if(first!==last){
       for(let j=first;j<=last;j++){
         const owner=row[j],b=owner.body,[x,y,z]=xyz(owner);
         b.rank=(j-first)/(last-first)*2-1;
         const l=row[Math.max(first,j-1)],r=row[Math.min(last,j+1)];
         const drift=b.shift+.78*b.lean;
         const shared=[x+drift,y+20.5+.8*b.breath-.88*b.elbow,z+23+1.7*b.level];
         give(l,j===first?-1:1,r,j===last?1:-1,shared,1)
       }
     }
     first=last+1
   }
   // A wider user-edited formation can only reach hand to hand.
   for(let j=1;j<row.length;j++){
     const l=row[j-1],r=row[j],d=dist(l,r);
     if(l.body.right||r.body.left||d>=172)continue;
     const a=xyz(l),b=xyz(r);
     give(l,1,r,-1,[(a[0]+b[0])/2,(a[1]+b[1])/2+25,(a[2]+b[2])/2+22],1-smooth((d-152)/20))
   }
 }
 // Score in quarter-note units. Short paired reeds above a detached bass.
 let cached,tempo;
 function score(ctx,bpm){
   if(cached&&tempo===bpm)return cached;
   const rate=24000,tick=60/bpm;
   const buf=ctx.createBuffer(1,Math.round(40*tick*rate),rate),out=buf.getChannelData(0);
   const cache=new Map();
   function note(key,start,len,level,voice){
     const id=[key,len,voice].join('-');
     if(!cache.has(id)){
       const duration=len*tick,release=voice===2?.24:.055;
       const data=new Float32Array(Math.ceil((duration+release)*rate));
       const hz=440*2**((key-69)/12);
       for(let j=0;j<data.length;j++){
         const t=j/rate,x=2*pi*hz*t+.017*Math.sin(32*t);
         const attack=1-Math.exp(-t*(voice===2?750:275));
         const env=attack*Math.exp(-t*(voice===2?10:1.75))*Math.max(0,1-Math.max(0,t-duration)/release)**2;
         const wave=voice===2?Math.sin(x)+.58*Math.sin(x*2)+.18*Math.sin(x*3):
          voice===1?Math.sin(x)+.24*Math.sin(3*x)+.07*Math.sin(5*x):
          .86*Math.sin(x)+.43*Math.sin(2*x)+.24*Math.sin(3*x)+.1*Math.sin(4*x)+.05*Math.sin(5*x);
         data[j]=wave*env
       }
       cache.set(id,data)
     }
     const data=cache.get(id),at=Math.round(start*tick*rate);
     for(let j=0;j<data.length&&j+at<out.length;j++)out[j+at]+=data[j]*level
   }
   const a=[49,42,49,45,49,42,49,45],b=[49,41,49,44,49,41,49,44];
   const bars=[a,a,[50,42,50,47,50,42,50,47],a,b,a,[50,42,50,47,50,42,50,47],a,b];
   bars.forEach((bar,i)=>bar.forEach((key,j)=>{
     note(key,i*4+j*.5,.31,j%2?.185:.145,2);
     if(j%2)note(key-12,i*4+j*.5,.24,.055,2)
   }));
   // An eighth rest, two groups of sixteenths, and the answering thirds.
   const tunes=[
    [69,68,69,76,74,73,73,71,69],
    [69,71,69,78,76,74,74,73,71],
    [69,68,69,76,74,73,74,73,71],
    [68,69,68,74,73,71,73,71,69]
   ];
   const lower={68:65,69:66,71:68,73:69,74:71,76:73,78:74};
   for(let i=0;i<8;i++){
     const [x,y,z,...answer]=tunes[i%4],start=4+i*4;
     const line=[x,y,z,x,y,z,z,...answer];
     line.forEach((key,j)=>{
       const pos=start+.5+j*.25+(j>=7?.25:0);
       const len=j===6?.36:j%3===2?.145:.21;
       note(key,pos,len,.158,0);
       note(lower[key],pos,len,.107,1);
       if(i>=4)note(key+12,pos,len,.039,1);
     })
   }
   [69,68,66,69].forEach((key,j)=>note(key,36+j*.25,j===3?1.12:.22,.17,0));
   [42,49,54,57,61].forEach((key,i)=>{note(key,36,.5,.092,2);note(key,38,.68,.105,2)});
   note(66,38,.8,.162,1);
   for(let i=0;i<out.length;i++){
     if(i>1560)out[i]+=.15*out[i-1560];
     if(i>3250)out[i]+=.09*out[i-3250];
     out[i]=Math.tanh(out[i])*Math.min(1,(out.length-i)/900)
   }
   cached=buf;tempo=bpm;return buf
 }
 return {names,title,music,example,position,frame,link,score,walks}
})();
