import {equipment} from './equipment.js'
import {PI,up,unit,add,sub,cross,dot,mul,len,cos,sin,right,forward,rad,lerp,clamp} from './motion.js'
// The player is built from closed, elliptical cross-sections. All points stay in court coordinates.
const cream=0xf5f3ed,red=0xee5548,maroon=0xa82625,navy=0x142932,skin=0xe3aa83,hair=0x30231f,sole=0xced3ca;
export function athlete(p,draw,ghost,hand,fast=false,detail=null){
 let {pelvis:base,neck,lat:X,axis:Y,chest,h,rot,legs,arms,gaze}=p;
 const Z=unit(cross(X,Y)),xyz=(o,x,y,z)=>(a,b,c)=>add(add(add(o,x,a),y,b),z,c);
 function tube(col,start,end,profile,ref=[1,0,0],n=16){
  if(fast)n=n>=20?14:n>=16?10:7;
  let y=unit(sub(end,start));if(Math.abs(dot(y,ref))>.98)ref=[0,0,1];
  let z=unit(cross(ref,y)),x=unit(cross(y,z)),last;
  for(let [t,w,d=w,offset=0,paint=col] of profile){
   let center=add(lerp(start,end,t),z,offset),row=[];
   for(let j=0;j<n;j++){
    let a=2*PI*j/n,u=cos(a)*w,v=sin(a)*d;
    row.push([center[0]+x[0]*u+z[0]*v,center[1]+x[1]*u+z[1]*v,center[2]+x[2]*u+z[2]*v])
   }
   if(last)for(let j=0;j<n;j++){let k=(j+1)%n;draw(last[j],row[j],row[k],last[k],paint)}
   last=row;
  }
 }
 function oval(c,o,x,y,z,lat=[1,0,0],vert=up,n=12){
 let profile=[];for(let i=-4;i<=4;i+=fast?2:1){let a=i*PI/8;profile.push([sin(a),cos(a)*x,cos(a)*z])}
 tube(c,o,add(o,vert,y),profile,lat,n)
 }
 const band=(c,a,b,w,d=w,x)=>tube(c,a,b,[[0,0],[0,w,d],[1,w,d],[1,0]],x,detail?40:12);
 function forearm(b,c,i){
 const end=i?[[.84,.036],[.84,0]]:[[1,.032],[1.11,.03],[1.12,0]];
 tube(skin,b,c,[[-.08,0],[0,.044],[.21,.055],[.41,.053],[.66,.042],...end],[1,0,0],detail?32:16);
 if(i){band(cream,lerp(b,c,.69),lerp(b,c,.94),.045,.044);band(navy,lerp(b,c,.8),lerp(b,c,.835),.046)}
 }
 if(detail){
  if(detail.grasp)forearm(arms[1].elbow,arms[1].wrist,1);
  equipment(p,draw,2,detail.grasp);
  return
 }
 let body=xyz(base,X,Y,Z);
 if(!ghost){
 for(let [i,{hip,knee,ankle,yaw,tilt}] of legs.entries()){
 let side=i*2-1,along=forward(yaw),across=right(yaw),toe=add(mul(along,cos(tilt)),up,-sin(tilt)),vertical=add(mul(up,cos(tilt)),along,sin(tilt)),shoe=xyz(ankle,across,vertical,toe);
 tube(cream,hip,knee,[[-.13,.07,.07],[0,.103,.119],[.26,.105,.113],[.63,.092,.098],[.85,.083,.086],[.92,.086,.084],[1,.075,.075],[1.09,.06,.058],[1.11,0]],across);
 oval(cream,knee,.078,.073,.078);
 tube(cream,knee,ankle,[[-.1,0],[0,.075,.079],[.08,.079,.087],[.12,.074,.078],[.32,.08,.087],[.62,.069,.074],[.8,.064,.066],[.84,.069,.069],[.89,.063,.064],[.92,.064,.066],[.93,0]],across);
 band(0xfaf5e9,lerp(knee,ankle,.77),shoe(0,-.02,0),.049,.051,across);
 tube(cream,shoe(0,0,-.085),shoe(0,0,.209),[[0,0],[.04,.05,.052,-.007],[.22,.058,.072,-.002],[.45,.06,.06,-.017],[.72,.068,.042,-.032],[.92,.058,.032,-.039],[1,.023,.02,-.04],[1,0]],across);
 for(let [col,y] of [[navy,-.077],[sole,-.063]])tube(col,shoe(0,y,-.089),shoe(0,y,.218),[[0,0],[.04,.05,.011],[.17,.063,.011],[.45,.061,.011],[.7,.073,.011],[.9,.063,.011,.003],[1,.022,.009,.017],[1,0]],across);
 for(let j of [-1,1]){
 let mark=(y,z)=>shoe(j*(.061+.04*z),y,z);
 draw(mark(-.041,.006),mark(.012,.035),mark(-.015,.084),mark(-.04,.159),navy)
 }
 if(!fast)for(let j=0;j<4;j++)band(0xf5ebdf,shoe(-.032,.04-j*.012,.05+j*.021),shoe(.032,.04-j*.012,.05+j*.021),.004,.004);
 }
 oval(cream,body(0,.01,0),.181,.119,.133,right(h),Y);
 tube(maroon,base,neck,[[.016,.183,.131],[.124,.18,.128]],right(h));
 tube(red,base,neck,[[.09,0],[.09,.187,.134],[.124,.184,.131],[.15,.18,.125],[.24,.177,.127],[.29,.17,.12],[.36,.174,.122],[.59,.195,.133],[.73,.218,.14],[.84,.225,.129],[.9,.204,.114],[.978,.119,.097],[1,.08,.083],[1,0]],X,24);
 // Shirt inserts, ribbing and collar
 for(let s of [-1,1]){
  let pt=(w,y,z)=>body(w*s,y,z);
  draw(pt(.179,.074,.021),pt(.177,.066,-.03),pt(.211,.38,-.035),pt(.218,.39,.01),maroon);
  for(let j=0;j<2;j++)band(cream,pt(.075,.537,-.028+j*.035),pt(.207,.487,-.028+j*.035),.007);
 }
 band(skin,body(0,.48,0),body(0,.641,-.018),.072,.075,X);
 band(maroon,body(0,.518,0),body(0,.54,0),.095,.09,X);
 band(cream,body(0,.54,0),body(0,.55,0),.09,.085,X);
 // Badge
 let badge=(a,b)=>body(-.093+a,.395+b,-.131+.55*a);
 draw(badge(-.026,.018),badge(.025,.018),badge(.021,-.015),badge(0,-.031),cream);
 draw(badge(0,-.031),badge(-.02,-.015),badge(-.026,.018),badge(.014,.009),cream);
 band(navy,badge(-.014,.005),badge(.013,-.009),.007);
 // White jersey lettering on the back
 let letters=['111101101101111','010110010010111'];
 for(let m=0;m<2;m++)for(let j=0;j<15;j++)if(letters[m][j]==='1'){
 let x=(m*4+j%3-3.5)*.026,y=.405-Math.floor(j/3)*.03,back=(a,b)=>body((x+a)*hand,y+b,.147-.62*(x+a)**2);
 draw(back(0,0),back(.027,0),back(.027,-.031),back(0,-.031),cream)
 }
 }
 for(let [i,{shoulder:a,elbow:b,wrist:c,hand:d}] of arms.entries()){
 if(ghost&&!i)continue;let s=i*2-1;
 oval(red,a,.091,.088,.093,X,Y);
 tube(skin,a,b,[[.21,.074],[.47,.07],[.67,.061],[.88,.047],[1,.045],[1.08,.027],[1.12,0]]);
 tube(red,a,b,[[-.18,0],[-.12,.078],[.12,.094],[.44,.084],[.51,.086],[.54,.085,.085,0,cream],[.58,.082],[.58,0]],X);
 oval(skin,b,.046,.048,.045);
 forearm(b,c,i);
 if(i)continue;
 let dir=unit(sub(d,c)),knuckles=unit(cross(dir,up));
 oval(skin,lerp(c,d,.71),.047,.07,.037,knuckles,dir);
 for(let j=0;j<4;j++){
 let pos=add(d,knuckles,(j-1.5)*.021);
  const open=p.openHand,tip=add(add(pos,dir,.027+open*.043),knuckles,open*(j-1.5)*.009);
  const mid=add(add(pos,dir,.034),up,-.016*(1-open));
  band(skin,pos,mid,.011);band(0xe9a375,mid,add(tip,up,-.047*(1-open)-.007),.0095);
 }
 oval(skin,add(add(d,knuckles,.036),dir,-.018),.019,.044,.036,knuckles,dir)
 }
 // Head follows the ball independently of the shoulder turn. Sports glasses and temples.
 if(!ghost){
 let [a,e]=gaze.map(x=>x*rad),xx=right(a),yy=add(mul(up,cos(e)),forward(a),sin(e)),zz=cross(xx,yy),o=add(body(0,.598,-.033),yy,.046),face=xyz(o,xx,yy,zz);
 tube(skin,o,add(o,yy,1),[[-.123,0,0,-.063],[-.115,.047,.048,-.046],[-.081,.073,.073,-.026],[-.041,.084,.093,-.012],[.007,.086,.104,-.001],[.053,.085,.1,.006],[.092,.068,.077,.009],[.117,0]],xx,20);
 for(let s of [-1,1]){
 oval(skin,face(s*.085,-.021,.009),.019,.036,.019,xx,yy);
 oval(0xc47752,face(s*.096,-.021,.006),.008,.02,.012,xx,yy);
 oval(navy,face(s*.043,.002,-.095),.047,.027,.02,xx,yy);
 oval(0x23505b,face(s*.042,.005,-.098),.041,.02,.02,xx,yy);
 band(navy,face(s*.084,.008,-.093),face(s*.091,.012,.021),.007);
 band(0xa6c9c4,face(s*.031,.017,-.114),face(s*.061,.014,-.115),.0025)
 }
 band(navy,face(-.023,.008,-.11),face(.023,.008,-.11),.009);
 oval(0xe49d73,face(0,-.027,-.104),.016,.027,.021,xx,yy);
 band(0x7d392c,face(-.023,-.067,-.1),face(.023,-.067,-.1),.0035);
 oval(hair,face(0,.044,.036),.094,.088,.087,xx,yy);
 oval(hair,face(0,.003,.069),.079,.077,.048,xx,yy);
 // The helmet, rim and strap rotate with the line of sight.
 tube(cream,o,add(o,yy,1),[[.031,.095,.105,.006],[.032,.106,.129,.004,navy],[.041,.106,.129,.004,0xbbcac7],[.052,.106,.126,.005],[.095,.099,.114,.008],[.134,.075,.09,.009],[.152,.045,.06,.009],[.16,0,0,.009]],xx,24);
 for(let s of [-1,1]){
  band(navy,face(s*.097,.038,-.039),face(s*.072,-.084,-.041),.006);
  band(navy,face(s*.072,-.084,-.041),face(0,-.116,-.053),.006);
  band(navy,face(s*.097,.025,.038),face(s*.076,-.073,-.038),.005);
  for(let j of [-1,0,1]){
   oval(0x26373e,face(s*(j?.094:.101),.087,.009+j*.046),.004,.009,.009,xx,yy,8);
  }
  band(0x7d9191,face(s*.058,.033,-.099),face(s*.044,.034,-.137),.006);
 }
 tube(cream,face(0,.039,-.085),face(0,.04,-.149),[[0,.087,.009],[.72,.071,.007],[1,.032,.005],[1,0]],xx,16);
 }
 equipment(p,draw,fast?0:1)
}
