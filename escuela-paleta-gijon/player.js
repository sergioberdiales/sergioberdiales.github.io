import {equipment} from './equipment.js?v=7'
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
 const band=(c,a,b,w,d=w,x)=>tube(c,a,b,[[0,0],[.055,w,d],[.94,w,d],[1,0]],x,detail?40:14);
 // Sweep one connected surface around a bent centreline. Cross-sections
 // share vertices, so knees, elbows and knuckles shade continuously.
 function sweep(rows,color,reference,sides=16){
  const n=fast?Math.max(7,Math.round(sides*.62)):sides;
  let previous=null;
  rows.forEach(([center,width,depth,fold=0],i)=>{
   const a=rows[Math.max(0,i-1)][0],b=rows[Math.min(rows.length-1,i+1)][0],axis=unit(sub(b,a));
   const other=unit(cross(Math.abs(dot(axis,reference))>.975?[0,1,0]:reference,axis));
   const across=unit(cross(axis,other));
   const row=Array.from({length:n},(_,j)=>{
    const phase=j*2*PI/n,crease=1+fold*(.46*cos(phase*3+.69*i)+.54*cos(phase*2-.42*i));
    return add(add(center,across,cos(phase)*width*crease),other,sin(phase)*depth*crease);
   });
   if(previous)for(let j=0;j<n;j++){let k=(j+1)%n;draw(previous[j],row[j],row[k],previous[k],color);}
   previous=row;
  });
 }
 function openLeft(wrist,hand,pose){
  const along=unit(sub(hand,wrist)),across=unit(cross(along,up));
  const top=unit(cross(across,along));
  const pt=(a,b,c)=>add(add(add(wrist,along,a),across,b),top,c);
  const close=1-pose.openHand;
  // Palm tapers into the wrist, flattens at the knuckles and curls
  // around the ball before the release. The pose of the wrist is unchanged.
  sweep([[-.030,.018,.014,0],[-.016,.025,.018,0],[.005,.028,.018,0],
   [.028,.036,.022,0],[.047,.042,.022,-.002],[.066,.042,.018,-.003],
   [.083,.040,.014,-.006],[.090,.035,.010,-.007],[.096,.020,.001,-.008]]
    .map(([z,w,d,y])=>[pt(z,-.003,y),w,d]),skin,across,20);
  const cfg=[
   [-.031,.066,.049,.0085,-.006],
   [-.014,.078,.073,.0095,-.003],
   [.006,.084,.082,.010,0],
   [.027,.079,.070,.0098,.007],
  ];
  for(const [lat,root,L,R,splay] of cfg){
   const f=(t,w,d,fat=1)=>[pt(root+L*t*(1-.38*close*t),lat+splay*t*(1-.72*close),-.007-L*t*t*(.26+.73*close)),w*fat,d*fat];
   sweep([f(-.19,0,0),f(0,R*.95,R*.91),f(.22,R,R*.89),f(.44,R*.92,R*.86),
     f(.57,R*.89,R*.82),f(.72,R*.81,R*.76),f(.84,R*.76,R*.72),
     f(.94,R*.58,R*.55),f(.99,R*.36,R*.36),f(1.02,0,0)],skin,across,16);
  }
  // Opposable thumb: larger pad at the base, two joints and a domed tip.
  const thumb=[
   [.018,.017,-.008,0,0],[.030,.031,-.010,.018,.015],[.043,.044,-.014,.015,.013],
   [.055,.054-.007*close,-.018-.007*close,.012,.011],[.067,.060-.009*close,-.021-.013*close,.010,.009],
   [.079,.061-.010*close,-.024-.019*close,.0085,.0078],
   [.084,.061-.012*close,-.026-.020*close,.004,.004],[.087,.061-.013*close,-.027-.021*close,0,0]
  ];
  sweep(thumb.map(([a,b,c,w,d])=>[pt(a,b,c),w,d]),skin,top,16);
 }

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
 const a=(t)=>lerp(hip,knee,t), b=(t)=>lerp(knee,ankle,t);
 sweep([[a(-.16),.070,.085],[a(-.02),.105,.113],[a(.19),.110,.118],[a(.39),.104,.110],
  [a(.58),.097,.103],[a(.74),.090,.095,.010],[a(.87),.086,.092,.032],[a(.95),.086,.092,.056],
  [knee,.083,.089,.030],[b(.07),.081,.084,.057],[b(.15),.079,.083,.032],
  [b(.25),.080,.087,.015],[b(.38),.079,.086],[b(.54),.069,.074],[b(.70),.060,.064],
  [b(.82),.061,.062,.025],[b(.90),.058,.061,.041],[b(.955),.057,.059,.02],[b(.977),.051,.053],[b(.995),0,0]],
  cream,across,24);
 band(0xfaf5e9,lerp(knee,ankle,.77),shoe(0,-.02,0),.049,.051,across);
 tube(cream,shoe(0,0,-.085),shoe(0,0,.209),[[0,0],[.04,.05,.052,-.007],[.22,.058,.072,-.002],[.45,.06,.06,-.017],[.72,.068,.042,-.032],[.92,.058,.032,-.039],[1,.023,.02,-.04],[1,0]],across);
 for(let [col,y] of [[navy,-.077],[sole,-.063]])tube(col,shoe(0,y,-.089),shoe(0,y,.218),[[0,0],[.04,.05,.011],[.17,.063,.011],[.45,.061,.011],[.7,.073,.011],[.9,.063,.011,.003],[1,.022,.009,.017],[1,0]],across);
 for(let j of [-1,1]){
 let mark=(y,z)=>shoe(j*(.061+.04*z),y,z);
 draw(mark(-.041,.006),mark(.012,.035),mark(-.015,.084),mark(-.04,.159),navy)
 }
 if(!fast)for(let j=0;j<5;j++)band(0xdde1dc,shoe(-.031,.04-j*.009,.046+j*.019),shoe(.031,.04-j*.009,.046+j*.019+.006),.0025,.0025);
 }
 oval(cream,body(0,.01,0),.181,.119,.133,right(h),Y);
 tube(red,base,neck,[[.012,0],[.027,.190,.141],[.056,.191,.139],[.09,.187,.134],[.124,.184,.131],[.15,.18,.125],[.24,.177,.127],[.29,.17,.12],[.36,.174,.122],[.47,.182,.129],[.59,.194,.134],[.67,.208,.137],[.73,.216,.139],[.79,.221,.136],[.84,.221,.126],[.9,.199,.114],[.949,.152,.104],[.978,.119,.097],[.997,.080,.082],[1,0]],X,32);
 // Collar, without raised stripes that clip through the shoulder.
 band(skin,body(0,.48,0),body(0,.641,-.018),.072,.075,X);
 band(maroon,body(0,.518,0),body(0,.54,0),.095,.09,X);
 band(cream,body(0,.54,0),body(0,.55,0),.09,.085,X);
 // Badge
 let badge=(a,b)=>body(-.093+a,.395+b,-.131+.55*a);
 draw(badge(-.026,.018),badge(.025,.018),badge(.021,-.015),badge(0,-.031),cream);
 draw(badge(0,-.031),badge(-.02,-.015),badge(-.026,.018),badge(.014,.009),cream);
 band(navy,badge(-.014,.005),badge(.013,-.009),.007);
 }
 for(let [i,{shoulder:a,elbow:b,wrist:c,hand:d}] of arms.entries()){
 if(ghost&&!i)continue;
 const upper=t=>lerp(a,b,t),lower=t=>lerp(b,c,t);
 const wristWidth=i?.032:.025,wristDepth=i?.030:.021;
 // An unbroken arm replaces the spherical elbow, with natural taper at
 // the wrist. The shirt sleeve follows the upper arm and has a folded hem.
 sweep([[upper(.20),.057,.057],[upper(.47),.071,.068],[upper(.62),.068,.060],
  [upper(.78),.056,.050],[upper(.92),.047,.043],[b,.044,.043],
  [lower(.08),.047,.044],[lower(.20),.051,.048],[lower(.35),.052,.048],
  [lower(.52),.044,.040],[lower(.68),.037,.033],[lower(.81),wristWidth+.003,wristDepth+.004],
  [lower(.94),wristWidth,wristDepth],[lower(1.04),wristWidth,wristDepth],
  [lower(1.09),.014,.012],[lower(1.12),0,0]],skin,X,24);
 tube(red,a,b,[[-.23,0],[-.14,.056,.060],[-.02,.083,.083],[.12,.093,.092],[.28,.092,.087,0],
  [.43,.086,.080,0],[.54,.080,.073,0],[.57,.080,.074,0,cream],
  [.59,.078,.071,0,maroon],[.61,.075,.069,0,red],[.63,.068,.064,0],[.633,.062,.058,0]],X,24);
 if(i){
  sweep([[lower(.69),.032,.03],[lower(.71),.038,.036],[lower(.86),.036,.034],[lower(.93),.034,.033]],cream,X,16);
  sweep([[lower(.789),.038,.036],[lower(.807),.038,.036],[lower(.831),.0375,.0355]],navy,X,16);
 }else openLeft(c,d,p);
 }
 // Head follows the ball independently of the shoulder turn. Sports glasses and temples.
 if(!ghost){
 let [a,e]=gaze.map(x=>x*rad),xx=right(a),yy=add(mul(up,cos(e)),forward(a),sin(e)),zz=cross(xx,yy),o=add(body(0,.598,-.033),yy,.046),face=xyz(o,xx,yy,zz);
 tube(skin,o,add(o,yy,1),[[-.125,0,0,-.057],[-.120,.031,.039,-.049],[-.109,.054,.054,-.032],[-.086,.068,.072,-.021],[-.061,.080,.082,-.013],[-.035,.085,.089,-.005],[.003,.087,.097,0],[.033,.087,.098,.005],[.063,.081,.088,.007],[.092,.066,.077,.009],[.115,0]],xx,28);
  tube(skin,face(0,-.024,-.081),face(0,-.024,-.123),[[-.15,0],[-.04,.024,.021],[.2,.022,.023],[.63,.0175,.018],[.88,.013,.013],[1.04,.0065,.007],[1.1,0]],xx,20);
  band(0xbf8365,face(-.018,-.072,-.088),face(.018,-.072,-.088),.0021,.0018,yy);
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
 tube(cream,o,add(o,yy,1),[[.031,.095,.105,.006],[.032,.106,.129,.004,navy],[.041,.106,.129,.004,0xbbcac7],[.052,.106,.126,.005],[.076,.103,.119,.007],[.095,.097,.113,.008],[.115,.088,.102,.008],[.134,.073,.086,.009],[.148,.051,.064,.009],[.157,.027,.037,.009],[.16,0,0,.009]],xx,36);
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
