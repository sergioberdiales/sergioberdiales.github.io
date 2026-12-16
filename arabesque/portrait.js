'use strict';
// Orthographic projection and depth-sorted rendering of the joint chains.
const Portrait=(()=>{
 const {right,forward,dot,mul,add,sub,blend}=Rig;
 const {PI,cos,sin,abs}=Math;
 function draw(g,x,y,scale,rig,d,az=0,tilt=.315,reflection=false,pass=0){
  const [base,dark,pearl]=d.swan?['#deecff','#839cd3','#fff']:Ballet.colors[d.color];
  const [light,mid,shadow,hair,glint]=Ballet.skin[d.tone];
  const lateral=right(az),toward=forward(az),ct=cos(tilt),st=sin(tilt);
  const view=p=>[dot(p,lateral),-p[1]*ct+dot(p,toward)*st,p[1]*st+dot(p,toward)*ct];
  const [hip,chest,neck,head]=[rig.pelvis,rig.shoulders,rig.neck,rig.head].map(view);
  const angle=rig.yaw+rig.chest-az, face=rig.look-az;
  const {arms,legs,beat}=rig;
  g.save();g.translate(x,y);g.scale(scale,scale);g.lineCap='round';g.lineJoin='round';
  function paint(c){g.fillStyle=c;g.fill()}
  function line(c,w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
  function ellipse(x,y,rx,ry,c,r=0){g.beginPath();g.ellipse(x,y,rx,ry,r,0,2*PI);paint(c)}
  function grad(x,y,u,v,cs){
   let a=g.createLinearGradient(x,y,u,v);
   cs.forEach((c,i)=>a.addColorStop(i/(cs.length-1),c));return a
  }
  const silk=(w)=>grad(-w,0,w,0,[dark,base,pearl,base,dark]);
  const skin=w=>grad(-w,0,w,0,[shadow,mid,light,mid]);
  function segment(a,b,fn){
    const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);
    g.save();g.translate(a[0],a[1]);g.rotate(-Math.atan2(dx,dy));fn(l);g.restore()
  }
  function limb(a,b,r,t,bump=0,color=null){
    segment(a,b,l=>{
      const w=r+bump;
      g.beginPath();g.moveTo(-r,0);g.quadraticCurveTo(0,-1.7*r,r,0);
      g.bezierCurveTo(w,l*.31,t,l*.67,t,l);g.quadraticCurveTo(0,l+1.76*t,-t,l);
      g.bezierCurveTo(-t,l*.6,-w,l*.38,-r,0);
      paint(color||skin(w));
    })
  }
  function leg({hip,knee,ankle,toe}){
    const [a,b,c,e]=[hip,knee,ankle,toe].map(view);
    const kneeInFront=b[2]-c[2]>27;
    if(!kneeInFront)limb(a,b,8.35,4.45,2.1);
    limb(b,c,4.35,2.6,3.8);
    if(!reflection)segment(b,c,l=>{
     g.beginPath();g.moveTo(-2.8,l*.75);g.lineTo(2.6,l*.94);g.moveTo(2.8,l*.75);g.lineTo(-2.6,l*.94);
     g.moveTo(-3,l*.75);g.lineTo(3,l*.75);line('#fff2ed',1.45)
    });
    segment(c,e,l=>{
     g.beginPath();g.moveTo(-2.5,-1);g.quadraticCurveTo(-5,l*.25,-2.5,l*.64);
     g.lineTo(-2.4,l);g.lineTo(2.4,l);g.bezierCurveTo(2.5,l*.63,6,l*.1,2,-2);
     g.quadraticCurveTo(0,-4,-2.5,-1);paint(grad(-4,0,4,0,['#a95873','#f5b5b4','#fff4eb','#e28e92']));
     g.beginPath();g.moveTo(-2.5,l*.83);g.lineTo(2.5,l*.83);line('#ba6a79',.75)
    })
    if(kneeInFront)limb(a,b,8.35,4.45,2.1);
  }
  function arm(chain){
    const [a,b,c,e]=chain.joints.map(view);
    limb(a,b,4.97,3.31,.61);limb(b,c,3.30,1.89,1.27);
    if(Math.hypot(e[0]-c[0],e[1]-c[1])<2){ellipse(c[0],c[1],2.65,2.9,mid);return}
    segment(c,e,l=>{
      const grip=chain.grip||0,s=chain.s;
      g.scale(s,1);
      const curl=grip*2.35;
      g.beginPath();g.moveTo(-1.93,-1);
      g.bezierCurveTo(-2.2,l*.22,-3.2,l*.38,-2.14,l*.65);
      g.quadraticCurveTo(-1.6+curl*.35,l*.91,.06+curl,l+grip*1.4);
      g.quadraticCurveTo(1.05+curl,l+.3,1.7+curl*.4,l*.75);
      g.bezierCurveTo(3.05,l*.46,1.8,l*.21,1.92,-.9);
      paint(skin(3.12));
      g.beginPath();g.moveTo(1.62,l*.26);g.quadraticCurveTo(2.84,l*.45,3.92,l*.58);line(mid,1.45);
      if(!reflection){
       g.beginPath();g.moveTo(-.62,l*.61);g.quadraticCurveTo(-.24,l*.79,.04+curl,l*.97);line(shadow+'77',.44)
      }
    })
  }
  function torso(){
    limb(chest,head,6.6,4.2);
    segment(chest,hip,l=>{
      const w=12+6*abs(cos(angle)),r=9.9+1.1*abs(cos(angle));
      g.beginPath();g.moveTo(-w,2);g.quadraticCurveTo(-w,-4,0,-6);
      g.quadraticCurveTo(w,-4,w,2);g.lineTo(w-3,l*.36);g.lineTo(3-w,l*.36);paint(skin(w));
      g.beginPath();g.moveTo(-w+1,0);g.quadraticCurveTo(0,17,w-1,0);
      g.bezierCurveTo(w+1,18,r-3,l*.49,r,l*.73);g.lineTo(15,l+1);
      g.quadraticCurveTo(0,l+9,-15,l+1);g.lineTo(-r,l*.73);
      g.bezierCurveTo(3-r,l*.49,-w-1,18,1-w,0);paint(silk(w));
      if(!reflection){
       for(const s of [-1,1]){
        g.beginPath();g.moveTo(s*(w-1),0);g.lineTo(s*(w-5),8);
        g.quadraticCurveTo(s*5,l*.35,s*6,l*.69);line(pearl,1);
       }
       g.beginPath();g.moveTo(1-w,0);g.quadraticCurveTo(0,17,w-1,0);line(pearl,1.3);
       for(let j=-5;j<=5;j++)ellipse(j*2.35,10-.18*j*j,.86,.86,'#fff8ed');
       ellipse(sin(angle)*9,12,1.75,3.3,pearl)
      }
    })
  }
  function skirt(){
    const flutter=rig.drape?rig.drape[1]:sin(beat*PI-.75)*1.3;
    const r=(rig.drape?rig.roll*.42-rig.drape[0]*cos(az):rig.roll*1.1)+sin(rig.yaw-az)*rig.pitch*.46+.017*flutter;
    g.save();g.translate(hip[0],hip[1]);g.rotate(r);
    const depth=st+.18*rig.pitch*cos(rig.yaw-az);
    for(let i=0;i<3;i++){
     g.save();g.globalAlpha*=[.54,.76,.98][i];
     const w=44+3.45*i,h=13-i*4.4-rig.flare+flutter*.7,curve=depth*w;
     const rim=t=>[w*sin(t),h+cos(t)*curve+1.2*sin(9*t+rig.yaw*1.3+beat*.88)];
     g.beginPath();g.moveTo(-11,-15);g.quadraticCurveTo(-32,-12,-w,h);
     for(let j=-20;j<=20;j++)g.lineTo(...rim(j*PI/40));
     g.quadraticCurveTo(32,-12,11,-15);g.closePath();
     paint(grad(0,-15,0,h+curve,[dark,base,pearl]));
     if(!reflection&&i===2){
      for(let j=-18;j<18;j++){
       const t=j*PI/36;
       g.beginPath();g.moveTo(10*sin(t),-14);
       g.lineTo(...rim(t));g.lineTo(...rim(t+.062));g.closePath();paint(j%2?dark+'40':'#ffffff8a');
       const [x,y]=rim(t);ellipse(x,y,.76,.76,pearl);
      }
      g.beginPath();for(let j=-20;j<=20;j++)g.lineTo(...rim(j*PI/40));line(pearl,.9)
     }
     g.restore()
    }
    g.beginPath();g.moveTo(-11,-15);g.quadraticCurveTo(0,-11,11,-15);line(pearl,1.9);g.restore()
  }
  function visage(){
    const side=sin(face),front=cos(face);
    g.save();g.translate(head[0],head[1]);g.rotate(rig.nod*side+rig.roll+(rig.headTilt||0)*cos(az));
    function bun(){
      const x=-side*9.5,y=-10+front*-2;
      ellipse(x,y,7.3,7.3,hair);ellipse(x-1,y-2,4.8,3,glint,-.45);
      g.beginPath();g.moveTo(x-6,y+3);g.quadraticCurveTo(x,y+6,x+6,y+3);line(pearl,2)
    }
    bun();
    ellipse(0,-2,11.65,13.2,grad(-8,-11,3,4,[hair,glint,hair]));
    const fraction=Math.min(1,Math.max(0,(front+.53)/1.28));
    if(fraction>0){
     g.save();g.beginPath();g.ellipse(0,-.8,11.65,13.35,0,0,PI*2);g.clip();
     g.save();
      g.translate(0,rig.nod*4);
      ellipse(side*7,3,10.6*Math.sqrt(fraction),10.4,skin(11));
     g.beginPath();g.moveTo(-13,-3);g.quadraticCurveTo(side*6,1,side*5+2,-7);
     g.quadraticCurveTo(8,-2,13,-4);g.lineTo(9,-10);g.lineTo(-10,-10);paint(hair);
     if(front>-.06)for(let s of [-1,1]){
      if(s*side>.73)continue;
      const x=side*9+front*4.2*s;
      if(abs(x)>10)continue;
      g.beginPath();g.moveTo(x-1.6,1);g.quadraticCurveTo(x,2.5,x+1.6,1);line(hair,.96)
     }
     g.beginPath();g.moveTo(side*9-1.45,7);g.lineTo(side*9+1.45,7);line('#b15365',1.3);
     g.restore();g.restore()
    }
    if(front<0){g.save();g.globalAlpha*=-front;bun();g.restore()}
    if(d.swan){
     g.beginPath();g.moveTo(-9,-4);g.lineTo(-16,-18);g.lineTo(-10,-14);g.lineTo(-10,-21);
     g.lineTo(-4,-11);g.lineTo(7,-12);g.lineTo(1,-8);paint('#f2faff')
    }
    if(!reflection)for(let s of [-1,1])if(s*side<.53)ellipse(s*9.6,4,1.45,1.9,'#fffae7');
    g.restore()
  }
  if(pass===2||pass===3){
   arm(arms[pass===2?1:0]);g.restore();return
  }
  const behind=rig.kind==='cygnet'?cos(az)<0:false;
  const ordered=arms.map(a=>({a,depth:view(a.joints[1])[2]-chest[2]})).sort((a,b)=>a.depth-b.depth);
  ordered.forEach(p=>{if(rig.kind==='cygnet'?behind:p.depth<-3)arm(p.a)});
  [...legs].sort((a,b)=>view(a.knee)[2]-view(b.knee)[2]).forEach(leg);
  torso();skirt();visage();
  ordered.forEach(p=>{if(pass!==1&&(rig.kind==='cygnet'?!behind:p.depth>=-3))arm(p.a)});
  g.restore()
 }
 // Paint linked arms across the entire row after the costumes. Both
 // hands stay visible at every waist, independent of selection order.
 function finish(g,items,tilt){
   for(const pass of [2,3])for(const h of items)
    draw(g,h.x,h.y,h.s,h.rig,h.d,0,tilt,false,pass)
 }
 return {draw,finish}
})();
