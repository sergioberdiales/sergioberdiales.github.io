'use strict';
// Each pose holds angles in degrees, measured from the downward vertical.
// Thigh, shin, pointe (twice), upper arm, forearm, hand (twice), spine, head, jump, turn.
const Ballet=(()=>{
const rad=Math.PI/180, sin=a=>Math.sin(rad*a), cos=a=>Math.cos(rad*a);
const low=[-34,18,53,34,-18,-53],open=[-91,-74,-61,91,74,61],high=[-146,-205,-232,146,205,232];
const stand=[-3,-3,-77,3,3,77], toes=[-2,-2,-7,2,2,7];
const poses={
 'Plié':[-43,34,-79,43,-34,79,...open,0,9,0,0],
 'Relevé':[...toes,...high,0,10,0,0],
 'Tendu':[-32,-32,-39,1,1,77,...open,0,-12,0,0],
 'Passé':[-78,63,45,2,2,6,...high,0,-12,0,0],
 'Arabesque':[-91,-91,-96,4,4,8,-84,-68,-57,113,106,98,33,-10,0,0],
 'Attitude':[-70,-136,-153,0,0,7,-90,-78,-60,145,194,225,12,-10,0,0],
 'Pirouette':[-77,62,49,1,1,3,-58,30,66,58,-30,-66,0,7,0,0],
 'Sauté':[...toes,-130,-119,-125,130,119,125,0,-8,44,0],
 'Grand jeté':[-87,-88,-99,88,88,98,-111,-103,-90,142,163,187,9,-10,56,0],
 'Pausa':[...stand,...low,0,4,0,0]
};
poses.Caminar=poses.Pausa;
const steps=Object.keys(poses);
function pose(name,flip=false){
 const p=poses[name].slice();
 if(flip){
 for(let i=0;i<12;i+=6)for(let k=0;k<3;k++) [p[i+k],p[i+k+3]]=[-p[i+k+3],-p[i+k]];
 p[12]*=-1;p[13]*=-1
 }
 return p;
}
const colors=[
 ['#bda0ff','#7652cb','#ebddff','#daadff','#eee6ff','#583991'],
 ['#ffb291','#d86756','#ffe9d9','#f69379','#ffebe2','#984933'],
 ['#7addcc','#298f89','#cefff0','#67d4c6','#dff6f1','#216f66'],
 ['#f69ac6','#bf4687','#ffe3f4','#ee87bd','#fce4f1','#923a6a'],
 ['#87baff','#447ac9','#e2f2ff','#84b4ff','#e1efff','#345892'],
 ['#ffcc6d','#ba8026','#fff5dc','#ffc657','#fff1ce','#865d23']
];
const skin=[
 ['#ffe2ce','#ecad92','#a95950','#2c1929','#76404a'],
 ['#fbb892','#cb7958','#853f39','#251a29','#70403c'],
 ['#cc8869','#995341','#5a2a35','#211827','#532839'],
 ['#ffe1cf','#efb391','#b96958','#6e3728','#ce7961']
];
const paths=new Map();
function shape(d){
 let p=paths.get(d);
 if(!p){
  p=new Path2D(d);
  if(paths.size<1200)paths.set(d,p)
 }
 return p
}
function draw(g,x,y,scale,p,index=0,tone=0,mini=false,body=null){
 let [base,deep,light]=body?.white?['#e3edff','#7d98cb','#ffffff']:colors[index], [shine,mid,shade,hair,hairLight]=skin[tone];
 const ink='#60449b';
 if(mini){shine=mid=shade=hair=hairLight=ink;light='#b8a2eb';base='#977bce';deep=ink}
 const yaw=p[15], spin=cos(yaw), thin=Math.abs(spin), side=spin<0?-1:1;
 const path=(d,c)=>{g.fillStyle=c;g.fill(shape(d))};
 const stroke=(d,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke(shape(d))};
 function oval(x,y,rx,ry,c,r=0){g.beginPath();g.ellipse(x,y,rx,ry,r,0,Math.PI*2);g.fillStyle=c;g.fill()}
 function grad(x,y,X,Y,...cs){let b=g.createLinearGradient(x,y,X,Y);cs.forEach((v,i)=>b.addColorStop(i/(cs.length-1),v));return b}
 const silk=(w)=>grad(-w,0,w,0,deep,base,light,base,deep);
 const flesh=w=>mini?ink:grad(-w,0,w,0,shade,mid,shine,mid);
 function bone(a,l,fun){
   let dx=sin(a)*l*thin,dy=cos(a)*l;
   g.save();g.rotate(-Math.atan2(dx,dy));g.scale(1,Math.hypot(dx,dy)/l);
   fun();g.restore();g.translate(dx,dy);
 }
 const depth=i=>cos(p[i])*52+cos(p[i+1])*53+Math.max(4,cos(p[i+2])*18);
 const ground=Math.max(depth(0),depth(3));
 const h=body?body.height:ground+Math.max(0,115-ground)*Math.min(1,p[14]/24)+p[14];
 g.save();g.translate(x+(body?.shift||0)*scale,y-h*scale);g.scale(scale*side,scale);
 g.lineCap='round';g.lineJoin='round';
 function leg(i){
   g.save();g.translate((i===0?-7:7)*thin,0);
   bone(p[i],52,()=>{
     path('M-8 -3 Q-12 9 -7 25 C-6 34 -4 40 -4.4 50 Q-4 57 3.8 53 Q5 51 4.3 47 C5 32 11 19 9 2 Q7 -11 -8 -3',flesh(9));
     if(!mini)stroke('M7 8 Q7 18 4 32','#ffece377',.85)
   });
   bone(p[i+1],53,()=>{
     path('M-4.3 -2 Q-4.6 2 -4 5 C-9 22 -2.6 26 -2.4 50 Q-3.1 56 2.3 54 C2 35 7.5 26 5 10 L4 -1 Q0 -5 -4.3 -2',flesh(6));
     if(!mini){
       stroke('M-3.4 39 L2.7 47 M3.2 39 L-2.6 47 M-3.4 38 L3.4 38','#fff1e0',1.45);
       stroke('M-3.2 40 L2.6 48 M3.2 40 L-2.6 48','#a4606766',.55)
     }
   });
   bone(p[i+2],18,()=>{
     path('M-2.5 -1 C-5 4 -1.7 6 -2.6 14 Q-3.4 18 -1.6 18 L2 18 C4 14 2 11 3 6 Q5 -3 1 -3Z',mini?ink:grad(-4,0,4,0,'#b76c74','#ffe0d2','#fff4ec','#d79596'));
     if(!mini)stroke('M-2.4 15 Q0 16 2.7 15','#c88883',.7)
   });g.restore()
 }
 function arm(i){
   let side=i===6?-1:1;
   g.save();g.translate(54*sin(p[12])+15*side*cos(p[12])*thin,-54*cos(p[12])+15*side*sin(p[12])*thin);
   if(Math.abs(p[i])>131 && Math.abs(p[i+1])>174){
     // The lifted arm traces an unbroken curve from shoulder to fingertips.
     g.scale(side*thin,1);
     let outward=(148-Math.abs(p[i]))*.72;
     let b=mini?ink:grad(0,-5,20,-42,mid,shine,mid,shine);
     g.scale(1+outward/36,1);
     path('M-3 -3 C10 -13 22 -33 12 -50 Q8 -56 1 -57 Q-5 -57 -10 -60 L-13 -62 Q-6 -61 1 -61 C24 -60 34 -30 4 3 Q-4 7 -3 -3',b);
     g.restore();return
   }
   bone(p[i],37,()=>{
     path('M-5 -1 Q-6 6 -4 16 L-3.1 36 Q-1 40 3 37 C3 23 7 11 5 -1 Q2 -8 -5 -1',flesh(5.5))
   });
   bone(p[i+1],33,()=>{
     path('M-3 -1 C-5 12 -2 17 -1.7 33 L1.7 33 C2 22 5 9 3 -1 Q1 -4 -3 -1',flesh(4))
   });
   bone(p[i+2],16,()=>{
     g.scale(side,1);path('M-1.6 -1 Q-1.8 3 -3.2 5 L-4 9 Q-3.6 10 -1.9 7 Q-2 12 0 16 Q1 17 .9 13 L1.7 15 Q3 16 2.5 12 L3 7 Q3 4 1.65 0Z',mini?ink:grad(-3,0,2,0,mid,shine,mid))
   });
   g.restore();
 }
 function linkedArm(direction){
   const anchor=direction===1?body.right:body.left;
   const mix=anchor?.strength||0;
   const a=direction*15*cos(p[12]),b=direction*15*sin(p[12]);
   const sx=54*sin(p[12])-a,sy=-54*cos(p[12])-b;
   const wing=body.wings;
   const endX=direction*(54-wing*104),endY=-19-95*wing;
   const tx=endX+(anchor?anchor.x-endX:0)*mix,ty=endY+(anchor?anchor.y-endY:0)*mix;
   const cx=(sx+tx)/2-direction*wing*18,cy=(sy+ty)/2+(1-wing)*23-wing*19;
   function curve(offset,width,color){
     g.beginPath();g.moveTo(sx,sy+offset);g.quadraticCurveTo(cx,cy+offset,tx,ty+offset);
     g.lineWidth=width;g.strokeStyle=color;g.stroke()
   }
   curve(.6,8.3,shade);
   curve(0,7.3,mid);curve(-1.6,3,shine);
   oval(tx,ty,6.8,3.2,shine,-direction*.35)
 }
 function torso(){
   g.save();g.rotate(rad*p[12]);g.scale(.58+.42*thin,1);
   path('M-5 -75 Q-3 -60 -11 -59 Q-22 -58 -19 -51 L-13 -38 L13 -38 L19 -51 Q22 -58 10 -59 Q4 -61 5 -75Z',flesh(15));
   path('M-14 -58 Q-14 -47 0 -43 Q14 -47 14 -58 L17 -57 Q15 -48 16 -41 C13 -33 8 -25 11 -16 Q18 -7 15 3 Q0 12 -15 3 Q-18 -6 -11 -16 C-8 -25 -13 -33 -16 -41 Q-15 -49 -17 -57Z',silk(17));
   if(!mini){
    stroke('M-15 -50 Q-8 -42 0 -42 Q10 -43 15 -50 M-10 -18 Q0 -13 10 -18',light,1.1);
    stroke('M-12 -46 Q-4 -28 -6 -17 M12 -46 Q4 -28 6 -17',deep+'99',.7);
    for(let i=-6;i<=6;i++)oval(i*1.95,-41-i*i*.15,.78,.85,'#fff6ee');
    path('M0 -43 L2 -39 L0 -35 L-2 -39Z','#ffffffcc');
   }
   g.translate(0,-72);g.rotate(rad*p[13]);
   let face=body?.heading||(p[12]>3?1:p[12]<-3?-1:p[13]>=0?1:-1);
   g.scale(face,1);
   oval(-7,-12,6.8,6.9,hair);
   if(!mini){
     stroke('M-13 -12 Q-12 -18 -6 -17',hairLight,1.4);
     stroke('M-12 -6 Q-9 -13 -3 -13',light,2.1);
   }
   path('M-10 -5 Q-11 -15 2 -13 Q10 -12 10 -3 L10 0 L12 3 L10 4 Q10 11 6 11 Q-6 10 -10 -5',mini?ink:grad(-9,-5,9,5,shade,mid,shine));
   path('M-6 9 Q-14 3 -11 -7 C-9 -16 8 -16 10 -6 Q6 -4 3 -7 Q1 -1 -5 1Z',mini?ink:grad(-7,-13,0,1,hair,hairLight,hair));
   if(!mini){
    if(body?.white){
     path('M-7 0 Q-16 -5 -18 -15 Q-14 -14 -10 -10 L-13 -19 Q-4 -14 -4 -6 Q1 -12 7 -10 Q-4 -6 -7 0','#f4f9ff');
     stroke('M-8 -3 Q-6 -12 6 -11','#aac8fb',1.8);
     for(let i=0;i<5;i++)oval(-8+i*3,-5-i*1.6,1,1,'#ffffff')
    }
    oval(-4,1,2.1,3.3,mid);oval(-4,4,1.2,1.3,'#fffae8');
    stroke('M-9 -5 Q-6 -9 2 -11 M-9 -1 Q-6 -1 1 -7',hairLight,.7);
    if(spin>0){
     stroke('M4 0 Q7 1.8 9 -.5',hair,.78);
     stroke('M4 -2 Q6 -3 8 -2',shade,.5);
     stroke('M7 6 L9.5 5.7','#ac5158',.8);
     oval(4,4,2.6,1.5,'#ef7f813f')
    }else oval(0,-1,10.7,12,hair)
   }
   g.restore();
 }
 function tutu(){
   g.save();g.rotate(rad*(p[12]*.48+(p[0]+p[3])*.065));g.scale(.76+.24*thin,1);
   const flare=Math.round(p[14]/4)/16;
   for(let j=0;j<4;j++){
    const w=43+3*j,k=17-3.5*j-8*flare;
    g.save();g.translate(0,k);
    g.globalAlpha*=[.52,.62,.74,.92][j];
    const d='M-10 '+(-14-k)+' Q-24 '+(-12-k)+' '+(-w)+' 0 Q-36 6 0 8 Q37 6 '+w+' 0 Q24 '+(-12-k)+' 10 '+(-14-k)+'Z';
    path(d,mini?base:grad(0,-14-k,0,8,deep,base,light));
    if(!mini){
     stroke('M'+(-w)+' 0 Q-36 6 0 8 Q37 6 '+w+' 0',light,.8);
     for(let q=-12;q<=12;q++){
      const a=q/12,b=a*w,h=7*(1-a*a);
      path('M'+a*10+' '+(-13-k)+' L'+(b-2)+' '+h+' L'+(b+1.5)+' '+h+'Z',q%2?deep+'40':'#ffffff65');
      oval(b,h,.65,.65,'#ffffffaa')
     }
    }
    g.restore()
   }
   stroke('M-10 -14 Q0 -12 10 -14',light,1.35);
   g.restore()
 }
 if(!body?.cygnet)arm(p[12]>=0?6:9);if(body?.front===-1){leg(3);leg(0)}else{leg(0);leg(3)}torso();tutu();if(body?.cygnet){linkedArm(-1);linkedArm(1)}else arm(p[12]>=0?9:6);
 g.restore()
}
return {steps,pose,colors,skin,draw};
})();
