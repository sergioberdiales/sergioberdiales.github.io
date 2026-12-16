'use strict';
// Stage coordinates: x towards stage left (screen right), y up, z towards
// the audience. All trajectories are functions of beat, never of frame count.
const Rig = (()=>{
 const PI=Math.PI, D=PI/180, sin=Math.sin, cos=Math.cos;
 const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 const mul=(a,t)=>[a[0]*t,a[1]*t,a[2]*t];
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const length=a=>Math.hypot(...a), unit=a=>mul(a,1/(length(a)||1));
 const mix=(a,b,t)=>a+(b-a)*t, blend=(a,b,t)=>add(a,mul(sub(b,a),t));
 const clamp=x=>Math.min(1,Math.max(0,x)), smooth=x=>clamp(x)**2*(3-2*clamp(x));
 const ramp=(x,a,b)=>smooth((x-a)/(b-a)), wave=t=>sin(PI*clamp(t));
 const up=[0,1,0],down=[0,-1,0],zero=[0,0,0],sides=[-1,1];
 const right=a=>[cos(a),0,-sin(a)], forward=a=>[sin(a),0,cos(a)];
 const world=p=>[(p.x-.5)*760,0,(p.z-.5)*380];
 const turn=(a,b)=>Math.atan2(sin(b-a),cos(b-a));
 const normAngle=a=>Math.atan2(sin(a),cos(a));
 const footWidth=22, hipWidth=7, flat=69*D;
 const base=s=>[s*footWidth,0,5];
 const footDir=(a,point)=>add(mul(forward(a),sin(point)),mul(down,cos(point)));
 const inknee=(a,b,pole,l=52,m=53)=>{
   const delta=sub(b,a),d=Math.max(.001,length(delta)),axis=unit(delta);
   const along=(l*l-m*m+d*d)/(2*d);
   const side=unit(sub(pole,mul(axis,dot(pole,axis))));
   return add(add(a,mul(axis,along)),mul(side,Math.sqrt(Math.max(0,l*l-along*along))))
 };
 const soloBalance=c=>c&&['Passé','Arabesque','Attitude'].includes(c.step);
 const same=(a,b)=>soloBalance(a)&&soloBalance(b)&&a.flip===b.flip&&a.x===b.x&&a.z===b.z;
 
 // Carry the direction of the last stride into the next gesture.
 function arrives(c,next){
   if(!c||['Pas de chat','Changement','Grand jeté','Sauté'].includes(c.step))return false;
   return Movement.plan(c,next).count>0
 }
 function prepare(c,dest,inside=false){
   if(!c?.step)return 0;
   const sign=c.flip?-1:1;
   if(c.step==='Arabesque'||c.step==='Attitude')return sign*(c.step==='Arabesque'?.83:.66);
   if(c.step!=='Grand jeté'||!dest)return 0;
   const r=Movement.plan(c,dest);
   if(!inside&&r.count)return 0;
   return .64*(r.distance>.0001?Math.atan2(r.dx,r.dz):sign*1.36)
 }
 // A port de bras travels through the elbow, forearm and fingertips
 // at different rates. Values are elevations and azimuths, in degrees.
 const track=Movement.track;
 const open=[90,79,71,79,69,52],high=[144,155,128,56,-58,-77];
 const low=[42,49,61,64,-40,-65],front=[102,98,90,18,-6,-19];
 const round=[72,80,83,37,-35,-58],wing=[111,98,88,84,67,61];
 function armPose(step,s,sign){
  const frontSide=sign===s;
  switch(step){
   case 'Passé':case 'Relevé':return high;
   case 'Plié':case 'Tendu':return open;
   case 'Arabesque':return frontSide?front:[96,88,79,132,143,156];
   case 'Attitude':return frontSide?[94,83,70,62,46,19]:[144,160,132,53,-53,-65];
   case 'Pirouette':return round;
   case 'Sauté':return [125,118,100,70,57,38];
   case 'Grand jeté':return frontSide?[135,131,110,23,5,-12]:[105,98,87,137,156,174];
   default:return low
  }
 }
 const interpolate=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
 function port(a,b,t){
  const elbow=track('elbow',t),wrist=track('wrist',t),fingers=track('wrist',(t-.10)/.90);
  const f=[elbow,wrist,fingers].map(v=>mix(smooth(t),v,.39));
  const angles=a.map((v,i)=>mix(v,b[i],f[i%3]));
  // Near fifth position, take the shorter arc over the shoulder. A
  // linear azimuth would briefly aim the forearm straight at the camera.
  for(let i=0;i<3;i++)if(Math.min(a[i],b[i])>71&&Math.abs(a[i+3]-b[i+3])>65){
   const direction=p=>footDir(p[i+3]*D,p[i]*D);
   const v=arc(direction(a),direction(b),f[i]);
   angles[i]=Math.acos(Math.max(-1,Math.min(1,-v[1])))/D;
   angles[i+3]=Math.atan2(v[0],v[2])/D
  }
  return angles
 }
 // A gesture starts with the eyes and finishes with the hand. Body
 // and foot timings all use the same local beat, even when scrubbing.
 function attitude(info){
  const {c,prev,next,t}=info,phase=Movement.phrase(info),{u,r}=phase;
  const step=c.step,sign=c.flip?-1:1,beat=(info.start||0)+t*c.len;
  const breath=sin(beat*PI*.52), sway=sin(beat*PI*.52-.55);
  const a={root:world(phase.pos),yaw:0,chest:0,pitch:0,roll:0,look:0,nod:0,
   dip:0,rise:0,shift:zero,feet:[],kind:phase.kind,arms:[low,low],beat,phase,flare:0,
   drape:[0,.48*sway],headTilt:0,shoulderLift:0,shoulderRoll:0};
  const linkIn=same(prev,c), linkOut=same(c,next)&&!r.count;
  const active=s=>armPose(step,s,sign);
  const before=prev?prev.step:'Pausa',after=next.step||'Pausa';
  const carried=(left,right,s)=>{
    const from=armPose(left.step,s,left.flip?-1:1),to=armPose(right.step,s,right.flip?-1:1);
    if(same(left,right)){
      if(left.step===right.step)return from;
      if(left.step==='Passé'||right.step==='Passé'){
       return (left.flip?-1:1)===s?[122,117,105,55,42,30]:[115,103,92,112,123,128]
      }
      return (left.flip?-1:1)===s?interpolate(from,to,.5):[125,119,107,117,111,98]
    }
    if(!left.step||!right.step||Swans.names.includes(left.step)||Swans.names.includes(right.step))return low;
    const flow=left.step==='Plié'&&['Relevé','Sauté','Grand jeté'].includes(right.step);
    return flow?round:interpolate(low,interpolate(from,to,.5),.42)
  };
  function arms(target,enter,leave){
    a.arms=sides.map(s=>{
     const src=prev?carried(prev,c,s):low,dst=next.step?carried(c,next,s):low;
     return port(port(src,target(s),enter),dst,leave)
    })
  }
  let rollFoot=0;
  if(phase.kind==='walk'){
   const {k,q,d,run}=phase,{count,spans,travel}=run||r;
   const last=run?.last||{prev,c,next,following:info.following,r,finish:r.jump?r.split:1};
   const prep=last.r.jump?prepare(last.c,last.next,true):prepare(last.next,last.following);
   const stride=travel/spans,energy=Math.min(1,stride/35);
   const heading=run?run.heading:()=>Math.atan2(r.dx,r.dz);
   const entry=heading(0),back=Math.abs(entry)>2.35?Math.sign(entry)*PI:0;
   const facing=x=>heading(x)-back,pointing=facing(d);
   const initialSign=run?(run.first.c.flip?-1:1):sign;
   const side=Math.abs(sin(entry))<.01?initialSign:Math.sign(sin(entry));
   const lead=side*(k%2?-1:1);
   const attack=ramp(q,0,1.22),release=ramp(count-q,0,1.18),amp=attack*release;
   const pulse=sin(PI*u)**2,weight=lead*pulse;
   const pass=track('pas',u),dir=forward(heading(d));
   const orient=(angle,gain,envelope)=>{
    const neutral=2*PI*Math.round(facing(spans)/(2*PI));
    return (angle-gain*sin(angle))*envelope+neutral*(1-release)
   };
   const anticipation=prep*(1-release);
   a.yaw=orient(pointing,.23,amp)+anticipation;
   a.chest=-.080*lead*cos(PI*u)*amp-.055*sin(a.yaw)*amp;
   const ahead=facing(d+.47);
   a.look=orient(ahead,.04,ramp(q,0,.79)*release)+.046*weight+1.23*anticipation;
   // Load the standing leg before peeling the free heel off the floor.
   // First and last contacts are turned out. Intermediate steps roll
   // through the forefoot without moving the contact in stage coordinates.
   const edge=1-ramp(Math.min(q,count-q),.25,1);
   const load=pulse+.46*edge*wave(u*2)**2;
   a.shift=add(mul(right(a.yaw),-lead*load*5.45*energy),mul(dir,1.35*amp*energy*sin(2*PI*u)));
   a.roll=weight*.021;a.pitch=.038*amp;
   a.dip=(.21+1.6*(1-pulse))*amp*energy;
   a.headTilt=-.024*weight;
   a.drape[0]=-.041*weight*energy;
   a.drape[1]+=(pass-.42*pulse)*1.84;
   const mark=(n,s)=>{
    n=Math.max(0,Math.min(n,spans));
    const edge=n===0||n===spans,face=facing(n);
    const p=run?world(run.at(n)):blend(world(phase.a),world(phase.b),n/spans);
    return {toe:add(p,edge?base(s):add(mul(right(face),s*9.3),mul(forward(face),10))),
     angle:edge?s*71*D:face+s*.38}
   };
   const touch=n=>(n===spans?51:41)*D,push=n=>(n===0?39:23)*D;
   const timing=clamp((u-(k===0?.12:.045))/(k===0?.84:k===spans?.835:.91));
   const v=mix(smooth(timing),track('cross',timing),.44);
   for(const s of sides){
    const moving=s===lead,start=mark(moving?k-1:k,s),end=mark(moving?k+1:k,s);
    const arc=moving&&v>0&&v<1?wave(v):0;
    const toe=sub(blend(start.toe,end.toe,v),a.root);
    toe[1]+=arc*(1.75+(3.2-.8*cos(PI*v)+.93*pass)*energy);
    const angle=start.angle+turn(start.angle,end.angle)*v;
    let flex;
    if(moving){
     const from=k===0?mix(flat,push(0),track('drive',u/.27)):push(k-1);
     const to=k===spans?mix(touch(spans),flat,ramp(u,.73,1)):touch(k+1);
     flex=mix(from,to,v)-arc*(.70+.09*cos(PI*v))
    }else{
     const heel=k===0||k===spans?flat:49*D;
     const land=k===0?flat:touch(k),off=k===spans?flat:push(k);
     flex=mix(mix(land,heel,track('drive',u/.39)),off,track('unweight',(u-.39)/.61))
    }
    const pole=blend(forward(anticipation+s*1.04),forward(a.yaw+s*.48),amp);
    a.feet.push({s,toe,angle,flex,planted:!moving||!arc,pole})
   }
   const first=run?.first||{prev,c,next,start:r.jump?0:r.split};
   a.arms=sides.map(s=>{
    const incoming=p=>p.prev?carried(p.prev,p.c,s):low;
    const outgoing=p=>p.next.step?carried(p.c,p.next,s):low;
    const src=first.start?outgoing(first):incoming(first);
    const dst=last.finish===1?outgoing(last):incoming(last);
    const carry=port(src,dst,q/count);
    const swing=delay=>s*lead*cos(PI*(u-delay));
    const reach=s===side?[74,70,61,65,41,20]:[67,57,45,95,84,66];
    const hand=reach.map((v,i)=>v+(i<3?4.7:8)*swing((i%3)*.075));
    return port(carry,hand,amp)
   });
  }else if(phase.kind==='jump'){
   const {from,f}=phase,travel=step==='Grand jeté';
   const heading=r.distance>.0001?Math.atan2(r.dx,r.dz):sign*1.36;
   const side=Math.abs(r.dx)>.1?Math.sign(r.dx):sign;
   const prep=clamp(u/from),settle=clamp((1-u)/from);
   const load=Math.min(prep,settle),parabola=4*f*(1-f);
   const air=mix(parabola,track(travel?'jete':'saut',f),travel?.19:.29);
   const focus=ramp(load,.03,.96);
   const spread=track('heel',travel?(load-.62)/.38:(load-.50)/.50);
   const flight=f>0&&f<1;
   const pickup=travel&&u<from&&(r.count||arrives(prev,c))?prepare(c,next,true):0;
   a.yaw=travel?mix(pickup,heading,focus):0;
   a.chest=travel?-.29*side*focus:0;
   a.pitch=travel?(.11-.078*air)*focus:.037*(1-spread)*focus;
   a.look=travel?mix(1.23*pickup,heading,ramp(load,0,.81)):.23*sign*focus;
   a.nod=-.152*air+.06*wave(load)**2;
   const loaded=before==='Plié'&&!r.count&&prev.x===c.x&&prev.z===c.z;
   const bend=u<from?load+(travel?-.055:.115)*wave(load):load-.075*wave(load);
   a.dip=loaded&&u<from?19*(1-ramp(load,.14,1)):(travel?17.5:20.5)*wave(bend)**2;
   if(travel&&u>1-from){
     const cushion=track('absorb',1-load)*(1-ramp(1-load,.43,1));
     a.dip=mix(a.dip,18*cushion,.58)
   }
   a.rise=air*(travel?46:32);
   a.flare=air*6+sin(f*PI*2)*2;
   a.drape[1]+=3.6*(track(travel?'jete':'saut',f-.1)-air)+.92*wave(load);
   rollFoot=spread;
   if(travel){
    // Brush forward before takeoff. The back leg is still rising when
    // the front leg has already reached its line across the stage.
    const lead=f<=.5?side:-side;
    a.shift=[side*footWidth*(2*f-1)*focus,0,5*focus];
    a.shift=sub(a.shift,mul(right(a.yaw),side*hipWidth*(2*f-1)*focus));
    // The pelvis passes the launch foot and meets the landing foot
    // from behind. Match the length and direction of the supporting leg
    // on either side of contact, including diagonal and mirrored jumps.
    const push=32*clamp((r.distance-r.travel)/132);
    const line=forward(heading),contact=Math.asin(push/105)/D;
    a.shift=add(a.shift,mul(line,push*(1-2*f)*load**4));
    if(flight)a.rise-=(1-air)*(105-Math.sqrt(105**2-push**2));
    for(const s of sides){
     const isFront=s===side,h=isFront?f:1-f;
     const peak=isFront?.45:.435;
     const unfold=mix(sin(h/peak*PI*.5),track(isFront?'avant':'arriere',h/peak),.62);
     const close=cos((h-peak)/(1-peak)*PI*.5);
     const lift=h<peak?mix(isFront?37:33,91,unfold):mix(contact,91,close);
     const swing=isFront?line:mul(line,-1);
     if(flight||s===lead&&load>.38){
      // A folded front knee opens after push-off. The back leg is
      // still travelling up while the leading foot begins to descend.
      const bend=isFront?1-track('extendKnee',h/.245):0;
      const ray=angle=>add(mul(down,cos(angle*D)),mul(swing,sin(angle*D)));
      const axis=ray(lift+.62*(91-lift)*bend),lower=ray(lift-34*bend);
      const point=ray((lift-39*bend)*ramp(1-h,0,.12));
      const amount=flight?1:ramp(load,.38,1);
      a.feet.push({s,free:true,brush:true,amount,axis,lower,point})
     }
    }
    a.drape[0]=side*.08*wave(f*2)-side*.09*wave(2*f-1)
   }else if(flight){
     const width=footWidth-hipWidth;
     a.rise-=(105-Math.sqrt(105**2-width**2-5**2))*(1-air);
     const x=width*(1-air)-4.25*air,z=5*(1-air);
     for(const s of sides)a.feet.push({s,free:true,amount:1,axis:unit([s*x,-Math.sqrt(105**2-x*x-z*z),z]),point:down})
   }
   const time=clamp(u/(from+.155)),finish=clamp((u-(1-from-.086))/(from+.086));
   arms(s=>armPose(step,s,side),mix(time,track(travel?'reach':'openArms',time),.43),mix(finish,track('wing',finish),.38));
  }else{
   const turnStep=step==='Pirouette',balance=soloBalance(c);
   const wide=step==='Arabesque'||step==='Attitude';
   const enter=linkIn?1:clamp(u/(turnStep?.248:.396));
   const exit=linkOut?1:clamp((1-u)/(turnStep?.216:.32));
   const foot=enter*exit;
   const load=mix(smooth(foot),track('hip',foot),.36);
   const lift=mix(smooth(foot),track(wide?'raise':'retire',foot),wide?.42:.57);
   const breathe=track('balance',u);
   const rise=track('heel',foot);
   const thrust=wave(u)**2;
   let bend=0;
   if(step==='Plié'){
    const leadsJump=!r.count&&['Grand jeté','Sauté'].includes(after)&&!Movement.plan(next,info.following||next).count;
    const flex=.64*track('bend',u)+.36*thrust;
    bend=leadsJump?mix(ramp(u,0,.92),track('bend',.69*u),.58):flex;
    if(leadsJump)bend=mix(bend,1,ramp(u,.74,1));
    a.dip=(leadsJump?19:22)*bend;
    a.pitch=.043*flex;a.nod=.115*flex;
    a.look=sign*-.32*thrust;a.chest=-sign*.098*thrust;
    a.drape[1]+=.95*flex
   }
   if(step==='Relevé'){
    const climb=track('heel',(u-.105)/.317),fall=track('heel',(1-u)/.297);
    rollFoot=climb*fall;
    a.dip=before==='Plié'?0:2.9*wave(u/.17)**2;
    a.look=sign*.29*thrust;
    a.nod=-.156*rollFoot;
    a.shoulderLift=.89*rollFoot;
    a.drape[1]+=1.83*(track('heel',(u-.15)/.317)*track('heel',(1.03-u)/.297)-rollFoot)
   }
   if(balance||turnStep||step==='Tendu'){
    const tendu=step==='Tendu',reach=clamp(Math.min(u/.405,(1-u)/.37));
    const sweep=tendu?mix(smooth(reach),track('brush',reach),.45):lift;
    const weight=tendu?mix(smooth(reach),track('carry',reach),.59):load;
    const cycle=clamp((u-.224)/.554);
    const pivot=turnStep?mix(smooth(cycle),track('pivot',cycle),.36):0;
    const spin=pivot*sign*2*PI;
    const angle=wide?(step==='Arabesque'?1.31:1.04):.12;
    const headTurn=turnStep?sign*2*PI*mix(ramp(cycle,.28,.735),track('spot',cycle),.49):0;
    const deep=turnStep?wave(u/.218)**2+wave((u-.819)/.181)**2:0;
    a.dip=deep*12;
    const joiningPrevious=linkIn&&u<.5;
    const join=joiningPrevious?1-ramp(u,0,.36):linkOut?ramp(u,.64,1):0;
    const other=joiningPrevious?before:after;
    const tilt=step==='Arabesque'?.35:step==='Attitude'?.136:0;
    const joint=(v,o)=>mix(v,o,.5*join);
    a.yaw=spin+sign*joint(angle,other==='Arabesque'?1.31:other==='Attitude'?1.04:.12)*weight;
    const pickup=wide&&u<.5&&arrives(prev,c)?prepare(c,next)*(1-weight):0;
    a.yaw+=pickup;
    a.pitch=joint(tilt,other==='Arabesque'?.35:other==='Attitude'?.136:0)*sweep;
    a.chest=sign*(-.32*a.pitch+.16*deep-.043*breathe);
    a.look=headTurn+sign*joint(wide?angle+.07:.35,other==='Arabesque'?1.38:other==='Attitude'?1.11:.35)*weight;
    a.look+=1.23*pickup;
    a.nod=-.136*sweep+.036*track('incline',u);
    a.headTilt=sign*.077*track('incline',u);
    a.flare=turnStep?wave(pivot)*4:0;
    const prop=tendu?.64:1;
    const target=sub(base(sign),mul(right(a.yaw),hipWidth*sign));
    a.shift=mul(target,weight*prop);
    if(wide)a.shift=add(a.shift,mul(forward(a.yaw),-3.5*sweep*(1-join)));
    if(!turnStep)a.shift=add(a.shift,[sign*.92*breathe,0,0]);
    rollFoot=tendu?0:rise;
    const s=-sign;
    if(tendu){
      a.feet.push({s,toe:[s*(footWidth+26*sweep),0,5],angle:s*71*D,planted:sweep===0,tendu:true})
    }else{
      const shape=name=>{
       const backwards=mul(forward(a.yaw),-1);
       const direction=forward(a.yaw+s*1.29);
       const line=(plane,angle)=>add(mul(down,cos(angle*D)),mul(plane,sin(angle*D)));
       if(name==='Arabesque'){
        const axis=line(backwards,93+1.6*breath);return [axis,axis,line(backwards,95+1.6*breath)]
       }
       if(name==='Attitude')return [line(backwards,79+breath),line(backwards,137),line(backwards,143)];
       return [line(direction,78+breath),line(direction,-62),line(direction,-41)]
      };
      const target=shape(other);
      const [axis,lower,point]=shape(step).map((v,i)=>arc(v,target[i],.5*join));
      a.feet.push({s,free:true,brush:!!pickup,amount:lift,axis,lower,point});
      a.drape[0]=sign*.064*sweep;
      a.drape[1]+=1.81*(sweep-rise)
    }
   }
   const begin=turnStep?.26:linkIn?.35:step==='Plié'?.48:.45;
   const A=clamp(u/begin),B=turnStep?clamp((u-.764)/.236):clamp((u-.608)/.392);
   arms(active,mix(A,track('port',A),.33),mix(B,track('wing',B),.41));
   if(step==='Passé'||step==='Relevé'){
     a.arms=a.arms.map((v,i)=>{
       if(!linkIn&&A<1){
        const src=prev?carried(prev,c,sides[i]):low;
        return A<.41?port(src,round,A/.41):port(round,high,(A-.41)/.59)
       }
       if(!linkOut&&B>0){
        const dst=next.step?carried(c,next,sides[i]):low;
        return B<.51?port(high,open,B/.51):port(open,dst,(B-.51)/.49)
       }
       return v
     })
   }
   if(turnStep){
    const openOut=.86*wave(u/.268)**2+.75*wave((u-.715)/.285)**2;
    a.arms=a.arms.map(v=>interpolate(v,open,openOut))
   }
   if(step==='Pausa'||step==='Caminar'){
    a.roll+=.026*breathe;a.nod+=.046*track('incline',u);
    a.look+=.18*sign*thrust;
    a.arms=a.arms.map(v=>interpolate(v,round,.063*(1+.44*sway)*thrust))
   }
   a.shoulderRoll=.037*sign*breathe
  }
  for(const s of sides)if(!a.feet.some(h=>h.s===s)){
   a.feet.push({s,toe:base(s),angle:s*71*D+normAngle(a.yaw)*rollFoot,flex:flat*(1-rollFoot),planted:true})
  }
  a.roll+=.019*sway;a.nod+=.051*sway;a.look+=.091*breath;
  a.pitch+=.012*breath;a.chest+=.036*sway;
  a.shoulderLift+=.75*breath;
  return a
 }
 // Interpolate bone directions on the unit sphere, preserving lengths.
 function arc(a,b,t){
  const angle=Math.acos(Math.max(-1,Math.min(1,dot(a,b))));
  if(angle<.001)return unit(blend(a,b,t));
  if(angle>PI-.001)return unit(add(mul(a,cos(PI*t)),mul([1,0,0],sin(PI*t))));
  return mul(add(mul(a,sin((1-t)*angle)),mul(b,sin(t*angle))),1/sin(angle))
 }
 function solve(a){
  const {yaw,shift,feet}=a;
  const offset=s=>add(shift,mul(right(yaw),s*hipWidth));
  let height=123;
  const phase=a.phase;
  const w=a.kind==='walk'?3.2*ramp(Math.min(phase.q,(phase.run||phase.r).count-phase.q),0,.67):0;
  for(const f of feet){
   if(f.brush&&f.amount<1){
    const ankle=sub(base(f.s),mul(footDir(f.s*71*D,flat),18)),delta=sub(ankle,offset(f.s));
    const cap=Math.sqrt(Math.max(0,105**2-delta[0]**2-delta[2]**2))+ankle[1];
    height=Math.min(height,cap+25*ramp(f.amount,0,.25))
   }
   if(f.free||f.tendu)continue;
   f.ankle=sub(f.toe,mul(footDir(f.angle,f.flex),18));
   const delta=sub(f.ankle,offset(f.s));
   const reach=Math.sqrt(Math.max(0,105**2-delta[0]**2-delta[2]**2));
   const cap=reach+f.ankle[1];
   // A soft minimum avoids a vertical cusp at weight exchange and
   // is always reachable by both legs, including on tight turns.
   height=Math.min(height,cap)-(w?Math.max(0,w-Math.abs(cap-height))**2/(4*w):0)
  }
  height+=a.rise-a.dip;
  const pelvis=add(shift,mul(up,height));
  const legs=feet.map(f=>{
   const {s}=f,hip=add(offset(s),mul(up,height));
   let {toe,ankle}=f,knee;
   if(f.tendu){
    // With the working toe on the floor, solve the ankle angle from
    // both leg lengths. This keeps the supporting knee long in a tendu.
    const delta=sub(toe,hip),along=dot(delta,forward(f.angle));
    const cosine=(dot(delta,delta)+18**2-105**2)/(36*Math.hypot(height,along));
    const flex=Math.atan2(along,height)+Math.acos(Math.max(-1,Math.min(1,cosine)));
    ankle=sub(toe,mul(footDir(f.angle,flex),18))
   }
   if(!f.free){
    knee=inknee(hip,ankle,f.pole||forward(yaw+s*1.04));
   }else{
    const amount=f.amount,upper=f.axis,lower=f.lower||upper,point=f.point||lower;
    const restToe=base(s),restAnkle=sub(restToe,mul(footDir(s*71*D,flat),18));
    const neutral=unit(sub(restAnkle,hip));
    let fromHip=neutral,fromKnee=neutral;
    if(f.brush&&amount<1){
      // Begin the brush in the actual bent position of the leg.
      const folded=inknee(hip,restAnkle,forward(yaw+s*1.04));
      fromHip=unit(sub(folded,hip));fromKnee=unit(sub(restAnkle,folded))
    }
    const first=arc(fromHip,upper,amount),second=arc(fromKnee,lower,amount);
    knee=add(hip,mul(first,52));ankle=add(knee,mul(second,53));
    const target=arc(footDir(s*71*D,flat),point,amount);
    toe=add(ankle,mul(target,18));
    if(f.brush&&amount<1){
     // The departing foot must clear the floor as the knee bends. Use
     // the current bend plane and keep the ankle-to-toe length constant.
     const w=5.8*wave(amount),clearance=w*(.4+amount)-toe[1];
     const lift=Math.max(0,clearance)+(w?Math.max(0,w-Math.abs(clearance))**2/(4*w):0);
     if(lift){
       ankle[1]+=lift;toe[1]+=lift;
       const pole=add(sub(knee,hip),mul(forward(yaw+s*1.04),Math.sqrt(54*lift)));
       knee=inknee(hip,ankle,pole)
     }
    }
    if(toe[1]<0||ankle[1]<3){
     // The toes brush the floor before they can clear it.
     const depth=Math.max(-toe[1],4-ankle[1]);
     const y=Math.min(18,Math.max(4,ankle[1]));
     const horizontal=unit([target[0],0,target[2]]);
     const flatDir=length(horizontal)>.1?horizontal:forward(s*1.2);
     ankle[1]=y;toe=add(ankle,mul(flatDir,Math.sqrt(Math.max(0,324-y*y))));toe[1]=0;
     const pole=add(sub(knee,hip),mul(forward(yaw+s*1.04),36*ramp(depth,0,9)));
     knee=inknee(hip,ankle,pole)
    }
   }
   return {s,hip,knee,ankle,toe,planted:!!f.planted}
  });
  return upperBody(a,pelvis,legs)
 }
 function upperBody(a,pelvis,legs){
  const {yaw,pitch,roll,chest,look,nod,beat}=a;
  const spine=unit(add(add(up,mul(forward(yaw),Math.tan(pitch))),mul(right(yaw),roll)));
  const shoulders=add(pelvis,mul(spine,54+(a.shoulderLift||0)));
  const across=unit(add(right(yaw+chest),mul(up,-roll+(a.shoulderRoll||0))));
  const neck=add(shoulders,mul(spine,10));
  const head=add(neck,mul(unit(add(up,mul(forward(look),.11+nod))),11));
  const arms=sides.map((s,i)=>{
    const start=add(shoulders,mul(across,s*16));
    let end=start;
    const joints=[start];
    for(let k=0;k<3;k++){
      const drift=sin(beat*PI*.52-k*.43+s*.32)*(1.54+k*1.18);
      const e=(a.arms[i][k]+drift)*D;
      const az=yaw+chest+s*a.arms[i][k+3]*D;
      const direction=add(mul(down,cos(e)),mul(forward(az),sin(e)));
      end=add(end,mul(direction,[37,34,13][k]));joints.push(end)
    }
    return {s,joints}
  });
  return {...a,pelvis,shoulders,neck,head,arms,legs}
 }
 // The wrist trails the elbow and the hand softens last in the release.
 // Directions in shoulder coordinates describe an upward, rounded port
 // de bras. The outside dancers open the silhouette of the final pose.
 function wings(a,b,s,start){
   const outside=b.rank===s, t=b.finishT;
   const joints=[start],leading=s===b.front;
   // Bend the inside arms in front of their owners as the links open,
   // so that only the outside two sweep sideways into the wings.
   const prepared=leading?[[.54,-.58,.60],[-.17,-.28,.94],[-.34,-.53,.81]]:
       [[.48,-.80,.36],[-.55,-.68,.46],[-.88,-.43,.2]];
   const unfolding=outside?[[.85,-.06,.53],[.83,-.24,.49],[.74,-.64,.21]]:
       [[.77,.35,.55],[-.42,.58,.64],[-.70,.57,.45]];
   const high=outside?[[.90,.43,.13],[.98,.18,.11],[.96,-.24,.09]]:
       [[.43,.855,.26],[-.24,.91,.32],[-.71,.66,.17]];
   const low=[[.33,-.91,.18],[-.66,-.55,.49],[-.91,-.29,.21]];
   for(let j=0;j<3;j++){
     let u=unit(prepared[j]);
     if(leading){
       u=arc(u,unit(unfolding[j]),ramp(t,.18+.037*j,.49+.04*j));
       u=arc(u,unit(high[j]),ramp(t,.45+.048*j,.78+.068*j))
     }else u=arc(u,unit(low[j]),ramp(t,.31+.045*j,.71+.035*j));
     const v=add(mul(right(a.chest*.25),s*u[0]),add(mul(up,u[1]),mul(forward(a.chest*.25),u[2])));
     joints.push(add(joints[j],mul(v,[37,34,13][j])))
   }
   return joints
 }
 function portDeBras(arm,a,b){
   const s=arm.s,anchor=s>0?b.right:b.left;
   const start=arm.joints[0],natural=wings(a,b,s,start);
   const inner=anchor?.inside;
   // An edited formation may be out of reach, particularly in depth.
   // Protect both arm segments and ease out of the clasp in that case.
   const target=anchor?.point||[s*59+b.shift,b.height+17,28];
   const d=sub(target,start),distance=length(d);
   const end=distance>83.9?add(start,mul(unit(d),83.9)):target;
   const bend=.10*b.elbow+.028*b.breath;
   const point=inner?unit([-s,-.26+.4*bend,.31]):unit([s,-.21+.34*bend,.16]);
   // Near the end of the reach, align the wrist with the forearm.
   const dir=arc(point,unit(d),ramp(distance,75,83.8));
   let wrist=sub(end,mul(dir,13));
   const span=sub(wrist,start);
   if(length(span)>70.99||length(span)<3.01)wrist=add(start,mul(unit(span),Math.max(3.01,Math.min(70.99,length(span)))));
   const pole=inner?[s*.63,-.41,-1]:[s*.12,-.32+1.12*bend+.15*s,-.12-.95*s];
   const elbow=inknee(start,wrist,pole,37,34);
   const chain=[start,elbow,wrist,end];
   const strength=(anchor?.strength??1)*(1-ramp(distance,83.9,95));
   const out=[start];
   // Rotate the individual bones instead of translating the fingertips
   // through the chest. Hand contacts remain identical up to release.
   for(let j=0;j<3;j++){
     const r=1-strength*(1-ramp(b.finishT,.012*j,.37+.033*j));
     const q=sub(chain[j+1],chain[j]);
     if(r<=0){out.push(add(out[j],q));continue}
     const aim=sub(natural[j+1],natural[j]);
     const v=arc(unit(q),unit(aim),r);
     out.push(add(out[j],mul(v,mix(length(q),length(aim),r))))
   }
   arm.joints=out;
   arm.grip=anchor?strength*(1-b.release):0
 }
 function swan(info,h){
   const b=h.body,{p,height,look,level,bow,beat}=b;
   const rank=b.rank||0;
   // The gaze leads the shoulders. Subtle variations in inclination keep
   // the accents shared, without changing the timing of the feet.
   const focus=look+.045*rank*b.lean*b.chain;
   const a={root:world(b.stage),kind:'cygnet',beat,yaw:0,roll:p[12]*D,
    pitch:.032+.045*(1-level)+.27*b.incline,
    chest:.115*look-.034*b.lean,look:focus,nod:p[13]*D,
    flare:p[14]*.19+level*1.35,rise:p[14],arms:[low,low]};
   const pelvis=[b.shift,mix(height,55.55,bow),-6*bow];
   const legs=sides.map((s,i)=>{
     const hip=add(pelvis,[s*7,0,0]);
     const lift=b.lift[i],opening=b.open;
     const roll=Math.max(ramp(height,108,121.2),ramp(opening,.05,.85));
     const spread=opening*23.5+b.change*5;
     const footX=s*mix(16.42,4.7,roll);
     const footZ=mix(3.2,1.1,roll);
     const footY=Math.sqrt(324-footX*footX-footZ*footZ);
     const targetX=s*(12+spread)-footX;
     const targetZ=s*b.crossing*6-footZ;
     const leading=s===b.lead;
     // Keep the shoe in the line of the shin during the fold, bringing
     // the toe towards the supporting knee rather than pointing straight down.
     const reachIn=b.retire?6:13;
     const x=mix(targetX,b.shift+s*reachIn,lift);
     const z=mix(targetZ,b.cat&&!leading?3:12,lift);
     const air=opening*(1-opening)*13;
     let y=footY+air+lift*(b.retire?64:59);
     const reach=Math.sqrt(Math.max(0,104.985**2-(x-hip[0])**2-(z-hip[2])**2));
     const lower=height-reach,gap=y-lower;
     const softness=mix(1.3,.14,opening);
     y=Math.max(y,lower)+(Math.max(0,softness-Math.abs(gap))**2)/(4*softness);
     let ankle=[x,y,z];
     const point=arc(unit([footX,-footY,footZ]),unit([-s*.68,-.76,-.04]),lift*(1.55-.55*lift));
     let toe=add(ankle,mul(point,18));
     if(toe[1]<0){ankle[1]-=toe[1];toe[1]=0}
     const pole=blend([s*.74,0,.68],b.cat?[s*(leading?.68:.78),.12,leading?.83:.62]:[s*.91,.06,.42],lift);
     let knee=inknee(hip,ankle,pole);
     if(b.final&&b.finishT>0){
       const rear=s===-b.front,T=b.finishT;
       const step=rear?bow:ramp(T,.04,.255);
       const goal=rear?[s*8,0,-66]:[s*34,0,35];
       const shoe=rear?unit([s*.1,-.28,-.96]):unit([s*.81,-.37,.46]);
       toe=blend(toe,goal,step);
       toe[1]+=(rear?4:8)*wave(step);
       ankle=sub(toe,mul(arc(point,shoe,step),18));
       const forwardBend=rear?[s*.04,-.04,1]:[s*.3,0,1];
       knee=inknee(hip,ankle,blend(pole,forwardBend,ramp(T,0,.6)))
     }
     return {s,hip,knee,ankle,toe,planted:toe[1]<1e-6}
   });
   const rig=upperBody(a,pelvis,legs);
   const liftChest=.78*b.breath+.54*level;
   const shoulderRoll=.029*b.lean+.016*rank*b.breath;
   const headTilt=.065*b.lean-.058*b.heading+.021*rank;
   const offset=[.65*b.lean,liftChest,.46*level];
   rig.shoulders=add(rig.shoulders,offset);
   rig.neck=add(rig.neck,add(offset,[1.15*focus,0,.6*b.incline]));
   rig.head=add(rig.head,add(offset,[2.45*focus,-.85*b.incline,2.1*b.incline]));
   rig.headTilt=headTilt*b.chain;
   rig.drape=[b.fabricTilt,b.fabricLift+.4*b.elbow+.36*rank*b.breath];
   for(const arm of rig.arms){
     arm.joints[0]=add(arm.joints[0],add(offset,[0,-arm.s*shoulderRoll*16,0]));
     portDeBras(arm,rig,b)
   }
   return joinClassical(rig,b)
 }
 // A short preparation on either side of mixed ballet/cygnet phrases.
 // Both families meet at the same first position, with fingers relaxed.
 // Alternate the feet when narrowing the stance, and solve every bone.
 function joinClassical(r,b){
   const t=b.join;
   if(!t)return r;
   const c={...b.stage,step:'Pausa',flip:false,len:1};
   const rest=solve(attitude({c,next:b.stage,t:0,start:b.beat,i:0}));
   if(t>=1)return rest;
   for(const name of ['pelvis','shoulders','neck','head'])r[name]=blend(r[name],rest[name],t);
   for(const name of ['pitch','roll','chest','look','nod','headTilt','flare','rise'])r[name]=mix(r[name],rest[name],t);
   r.drape=r.drape.map((v,j)=>mix(v,rest.drape[j],t));
   let lower=0;
   for(let i=0;i<2;i++){
    const arm=r.arms[i],other=rest.arms[i],p=arm.joints,q=other.joints;
    const chain=[blend(p[0],q[0],t)];
    for(let k=0;k<3;k++){
      const dir=arc(unit(sub(p[k+1],p[k])),unit(sub(q[k+1],q[k])),t);
      chain.push(add(chain[k],mul(dir,[37,34,13][k])))
    }
    arm.joints=chain;arm.grip*=1-t;
    const l=r.legs[i],neutral=rest.legs[i];
    const v=i===0?ramp(t,0,.52):ramp(t,.48,1);
    const dir=arc(unit(sub(l.toe,l.ankle)),unit(sub(neutral.toe,neutral.ankle)),v);
    l.hip=blend(l.hip,neutral.hip,t);
    l.toe=blend(l.toe,neutral.toe,v);
    l.toe[1]+=3.3*wave(v);
    l.ankle=sub(l.toe,mul(dir,18));
    l.planted=l.toe[1]<1e-8;
    const d=sub(l.hip,l.ankle);
    lower=Math.max(lower,d[1]-Math.sqrt(Math.max(0,105**2-d[0]**2-d[2]**2)))
   }
   for(const name of ['pelvis','shoulders','neck','head'])r[name][1]-=lower;
   for(const arm of r.arms)for(const p of arm.joints)p[1]-=lower;
   for(const l of r.legs){
     l.hip[1]-=lower;
     const pole=blend(sub(l.knee,l.hip),mul(forward(l.s*1.04),29),t);
     l.knee=inknee(l.hip,l.ankle,pole)
   }
   return r
 }
 function frame(info,h){return h?.body?.cygnet?swan(info,h):solve(attitude(info))}
 return {frame,world,add,sub,mul,dot,length,right,forward,unit,blend}
})();
