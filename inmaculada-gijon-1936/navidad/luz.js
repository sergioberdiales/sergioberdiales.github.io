import {mesh} from '../motor.js?v=navidad1';
import {decorar,arbol} from './adornos.js?v=1';

const vertex=`#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 color;
layout(location=2) in float kind;
out vec3 p;
out vec3 c;
flat out float k;
uniform mat4 vp;
void main(){
  gl_Position=vp*vec4(position,1.);
  p=position;c=color;k=kind;
}`;

const ambiente=`#version 300 es
precision highp float;
in vec3 p;
in vec3 c;
flat in float k;
out vec4 frag;
uniform float time;
uniform vec3 tree;
uniform vec3 eye;
uniform float closeup;
const vec3 lampara=vec3(1.,.51,.155);
float sq(float a){return a*a;}
float halo(float d){return 1./(1.+d*d);}
float rnd(vec2 x){return fract(52.982*fract(dot(x,vec2(.06711056,.00583715))));}
float encender(float inicio){return smoothstep(inicio,inicio+.18,time);}
vec3 niebla(vec3 rgb){
  float t=clamp(1.0-gl_FragCoord.w,0.,1.);
  return mix(rgb,vec3(.165,.23,.385),closeup*smoothstep(.02,.66,t)*.935);
}
`;

const colegio=ambiente+`
uniform sampler2D atlas;
uniform vec3 cajas[23];
void main(){
  vec3 col=texture(atlas,c.xy,-.49).rgb;
  float l=dot(col,vec3(.24,.62,.14));
  float x=p.x,y=p.y,z=p.z;
  vec3 n=normalize(cross(dFdx(p),dFdy(p)));
  float grano=rnd(floor(51.*p.xz));
  float on=encender(.1);
  // Luz del cielo en la piedra y el ladrillo. Mantener el relieve de Cycles.
  vec3 base=col*vec3(.47,.597,.799)+vec3(.003,.026,.072);
  base+=vec3(.14,.08,.105)*max(0.,-n.x)*l;
  base*=1.-.245*on;
  if(k==3.&&n.y>.38){
    float snow=.73+.14*grano;
    base=mix(base,vec3(.46,.59,.78)*(.55+.92*l),snow);
  }
  if(k==5.)base=col*vec3(1.18,.54,.66);
  if(k==6.)base=mix(base,vec3(.42,.52,.67),.15+.095*grano);
  if(k==7.)base=vec3(.035,.064,.125)+col*.082;
  if(k==1.||k==2.){
    bool church=k==2.;
    float t=x< -25.9||x>29.9||abs(x+9.92)<.02||abs(x-17.32)<.02?z:x;
    float row=floor(y*.253+.34);
    float v=floor((t+12.)/3.125);
    float h=rnd(vec2(v*7.,row*11.));
    float warm=church?1.:h<.14?.035:h<.31?.47:.81+.19*h;
    if(distance(p.xz,vec2(1.22,23.))<5.2&&y>18.)warm=1.;
    if(x>13.&&x<17.5&&z>42.&&y>2.)warm=0.;
    if(z>40.&&x<13.&&x> -12.)warm=max(warm,.40);
    float grad=fract((y+.56)*.26);
    vec3 pane=vec3(.86,.384,.079)+vec3(.43,.45,.44)*(.235+grad*.73+l*.78);
    if(church){
      vec2 m=vec2(t,y);
      float diamond=abs(sin((m.x+m.y)*6.)*sin((m.x-m.y)*6.));
      pane=vec3(1.,.63,.19)+vec3(.22,.31,.39)*(diamond+l);
    }
    base=mix(vec3(.054,.096,.165),vec3(.51,.68,.86),l*1.17+.12*sin(y*.66));
    float visibility=z>40.&&z<41.&&x<13.?1.:.80;
    base=mix(base,pane,warm*visibility*encender(.08+.2*h));
  }
  float d=distance(p.xz,tree.xz);
  bool stepArea=x> -27.&&x<18.&&z>39.8&&y<2.34;
  if((k==4.||stepArea||y<.12)&&n.y>.56&&y>=.02){
    // Escarcha y manchas de luz prolongadas en el suelo de la explanada.
    float coat=(.14+.20*grano)*smoothstep(.2,.52,n.y);
    base=mix(base,vec3(.48,.60,.77)*(.51+l*.87),coat);
    base*=1.-.64*(1.-smoothstep(1.6,5.85,d));
    if(z>40.){
      float glow=.94*halo(d/4.7);
      float h=max(0.,z-tree.z);
      float ray=x-tree.x-h*eye.x/max(.28,eye.z);
      glow+=halo(ray/(3.2+grano))*.55*halo(h/12.);
      float uplights=halo((mod(x+27.28,4.14)-2.07)*1.6)*halo((z-42.)/7.);
      glow+=.56*uplights+.42*halo((z-42.)/5.);
      float faroles=0.;
      if(x< -3.&&x> -23.)faroles=halo(length(vec2(mod(x+22.798,3.376)-1.688,z-69.01))*.88);
      if(x> -4.23&&x<14.5)faroles=halo(length(vec2(mod(x+5.46,2.463)-1.2315,z-65.5+.83*x))*.81);
      if(z>46.&&z<66.)faroles+=halo(length(vec2(x+25.65,mod(z-45.31,3.056)-1.528)));
      base+=lampara*encender(0.)*faroles*(.44+grano*.38);
      base+=mix(lampara,vec3(1.,.37,.11),.26)*encender(.28)*glow*(.20+.28*l+.19*grano);
    }
  }else if(z>39.4&&x> -26.6&&x<18.2){
    float wall=y>2.25?1.:.4;
    float gain=.21*halo((y-3.)/3.);
    if(x< -11.87){
      float colX=mod(x+27.28,4.14)-2.07;
      float spot=halo(colX/(.27+.14*abs(y-2.63)));
      gain+=.96*spot*halo((y-2.63)/3.);
      gain+=.65*halo((y-8.38)*1.55)+.52*halo((y-19.85)*1.45);
      gain+=.51*halo(colX/(.31+.092*abs(y-8.83)))*halo((y-8.71)/4.);
      gain+=.4*halo(colX/.45)*halo((y-18.86)/2.69);
      gain+=.71*halo((y-22.58+.339*abs(x+19.))*2.);
    }else if(x<13.1){
      float line=mod(x+13.5625,3.125)-1.5625;
      gain+=.52*halo((y-17.45)*1.4)+.43*halo((y-6.34)*2.);
      gain+=.67*halo(line/(.22+abs(y-2.5)*.11))*halo((y-2.42)/3.17);
      gain+=.38*halo(line/.42)*halo((y-13.68)/4.);
      gain+=.17*halo((y-12.5)/1.77);
    }else{
      gain+=.35*halo((y-17.71)*1.42)+.47*halo((y-3.)/3.)+.15;
    }
    base+=encender(.025+.14*clamp(y/15.,0.,1.))*wall*gain*vec3(1.,.49,.136)*(.22+l*.8);
  }else if(y>0.){
    float side=halo((y-17.5)/1.4)+.42*halo((y-4.9)/4.);
    if(x< -25.9&&z>0.)side+=halo(y-19.77)+.7*halo(y-7.64);
    if(x> -10.&&x<17.4&&z<25.&&z> -26.)side+=.54*halo((y-12.)/3.1)+.42*halo((y-23.7)/1.46);
    base+=lampara*(.74*l+.12)*side*.55*on;
  }
  // En primer plano la peana de la maqueta se desvanece en el paisaje.
  float alpha=1.;
  if(y<.115||k==7.){
    float edge=min(min(34.+x,84.-x),min(z+124.,min(105.-.926*(x+34.)-z,42.-1.18*(x-34.)-z)));
    alpha=1.-closeup*(1.-smoothstep(.0,5.,edge)*smoothstep(-.05,.07,y));
  }
  if(d<6.45&&y<.12){
    float shadow=0.;
    for(int j=0;j<23;j++){
      vec3 box=cajas[j];
      float q=length(max(abs(p.xz-box.xy)-vec2(.55,.475)*box.z,vec2(0.)));
      shadow=max(shadow,halo(q*4.2));
    }
    base*=1.-.6*shadow;
  }
  frag=vec4(niebla(base)*alpha,alpha);
}`;

const decor=ambiente+`
void main(){
  vec3 n=normalize(cross(dFdx(p),dFdy(p)));
  float t=distance(p.xz,tree.xz);
  bool pine=t<6.45&&p.z>48.;
  float on=encender(pine?.28+.016*p.y:.045+.006*p.y);
  float dif=.3+.67*max(0.,dot(n,normalize(vec3(-.72,.84,.74))));
  vec3 col=c*dif*vec3(.81,.83,.97)+vec3(.013,.032,.066);
  if(k==4.){
    col+=.062*vec3(.15,.55,.72)*max(0.,n.y);
    col+=on*(vec3(.058,.024,.002)+c*.31);
  }else{
    col+=on*c*vec3(.53,.36,.13);
    if(k==1.){
      col+=vec3(.99,.88,.69)*pow(max(0.,dot(n,normalize(eye+vec3(-.7,1.,.33)))),10.)*.93;
      col+=pow(1.-abs(dot(n,eye)),3.)*.28;
    }
    if(k==2.||k==3.)col=mix(col,vec3(1.,.51,.09)+c*vec3(.4,.51,.89),on);
  }
  if(p.y<1.6&&pine)col*=.72;
  frag=vec4(niebla(col),1.);
}`;

// Las bombillas se proyectan por su centro. Se consulta la profundidad del edificio
// antes de expandir cada halo para que no se vea desde el otro lado de un muro.
const bombillas=`#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 led;
layout(location=2) in vec4 params;
uniform mat4 vp;
uniform float time;
uniform float scale;
uniform float dpr;
uniform highp sampler2D depth;
uniform float phase;
out vec3 color;
out float intensity;
out float flare;
void main(){
  vec4 q=vp*vec4(position,1.);
  vec3 ndc=q.xyz/q.w;
  gl_Position=q;
  gl_PointSize=1.;
  float e=smoothstep(params.y,params.y+.141,time);
  if(q.w<=0.||e<=0.||any(greaterThan(abs(ndc),vec3(1.)))||
      (ndc.z*.5+.5)>textureLod(depth,ndc.xy*.5+.5,0.).x+.00038/q.w){
    gl_Position=vec4(3.,3.,3.,1.);
    return;
  }
  float pixel=params.x*scale/q.w;
  float sz=clamp(pixel,.74*dpr,11.*dpr);
  gl_PointSize=clamp(sz*13.8,1.,166.);
  float a=params.z*456.416;
  float pulse=.5+.5*sin(a+phase*(.88+params.z*2.7));
  float flash=pow(pulse,14.);
  intensity=e*(.72+.24*pulse+flash*.35)*clamp(pixel/(.77*dpr),.12,1.);
  float farSide=1.-smoothstep(1.13,2.4,q.w)*.75;
  if(position.z<39.5&&position.x< -25.9)farSide*=.49;
  if(position.z< -40.&&q.w>1.49)farSide*=.36;
  intensity*=farSide;
  color=led;
  flare=params.w*(.24+.76*flash);
}`;
const halo=`#version 300 es
precision highp float;
in vec3 color;
in float intensity;
in float flare;
out vec4 frag;
void main(){
  vec2 p=gl_PointCoord*2.-1.;
  float d=dot(p,p);
  if(d>1.)discard;
  float r=sqrt(d);
  float star=flare*max(0.,1.-r)*(.82/(1.+1950.*min(p.x*p.x,p.y*p.y)));
  float aura=(.61/(1.+49.*d)+.028)*(1.-d);
  float bulb=1.-smoothstep(.068,.159,r);
  vec3 tint=mix(color*color,color,bulb);
  vec3 rgb=(tint*(aura*1.32+bulb*1.59+star)+vec3(.36,.26,.14)*bulb)*intensity;
  frag=vec4(rgb,clamp((aura*.67+bulb+star)*intensity,0.,1.));
}`;

export async function preparar(canvas){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'low-power'});
  if(!gl)throw Error('Sin WebGL 2');
  const modelo=new URL('../assets/'+('DecompressionStream' in window?'hoy-movil.bin?v=hoy1':'Inmaculada-actual-blender.glb?v=hoy1'),import.meta.url);
  const [m,tablas]=await Promise.all([
    mesh(modelo.href),fetch(new URL('materiales.json?v=1',import.meta.url)).then(r=>r.json())
  ]);
  const mats=new Uint8Array(m.pos.length/3);
  if(mats.length!==596804)throw Error('Esta edición requiere el modelo de Actualidad de diciembre.');
  for(const [i,n,id] of tablas)mats.fill(id,i,i+n);
  const {solidos,puntos,regalos}=decorar();
  const T=gl.TEXTURE_2D, F=gl.FRAMEBUFFER;
  function programa(vs,fs){
    const id=gl.createProgram();
    function shader(code,type){
      const s=gl.createShader(type);
      gl.shaderSource(s,code);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(id,s);gl.deleteShader(s);
    }
    shader(vs,gl.VERTEX_SHADER);shader(fs,gl.FRAGMENT_SHADER);gl.linkProgram(id);
    if(!gl.getProgramParameter(id,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(id));
    const vao=gl.createVertexArray();gl.bindVertexArray(vao);
    const loc=key=>gl.getUniformLocation(id,key);
    gl.useProgram(id);gl.uniform3fv(loc('tree'),arbol);
    return {id,vao,vp:loc('vp'),time:loc('time'),eye:loc('eye'),close:loc('closeup'),
      scale:loc('scale'),phase:loc('phase'),dpr:loc('dpr')};
  }
  function attrib(data,loc,n,type=gl.FLOAT,norm=false,stride=0,offset=0){
    if(data){
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
    }
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc,n,type,norm,stride,offset);
  }
  function map(filter=gl.NEAREST){
    const tex=gl.createTexture();gl.bindTexture(T,tex);
    gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,filter);
    gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    return tex;
  }
  function lote(vs,fs,datos,tam){
    const p=programa(vs,fs);
    attrib(datos,0,3,gl.FLOAT,false,tam*4,0);
    attrib(null,1,3,gl.FLOAT,false,tam*4,12);
    attrib(null,2,tam-6,gl.FLOAT,false,tam*4,24);
    return p;
  }
  const main=programa(vertex,colegio);
  gl.uniform3fv(gl.getUniformLocation(main.id,'cajas[0]'),regalos);
  attrib(m.pos,0,3);attrib(m.uv,1,2,gl.UNSIGNED_SHORT,true);attrib(mats,2,1,gl.UNSIGNED_BYTE);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.index,gl.STATIC_DRAW);
  const count=m.index.length;
  const atlas=map(gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texImage2D(T,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,m.texture);
  gl.texParameteri(T,gl.TEXTURE_MAX_LEVEL,4);gl.generateMipmap(T);
  const adornos=lote(vertex,decor,solidos,7);
  const luces=lote(bombillas,halo,puntos,10);
  const nDec=solidos.length/7,nLed=puntos.length/10;
  gl.bindVertexArray(null);
  // Componer la imagen guardada con un triángulo de pantalla completa. El primer
  // dibujo del fotograma también funciona cuando el navegador vacía el lienzo.
  const fondo=programa(`#version 300 es
    void main(){
      vec2 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
      gl_Position=vec4(uv*2.-1.,0.,1.);
    }`,`#version 300 es
    precision highp float;
    uniform sampler2D imagen;
    out vec4 pixel;
    void main(){pixel=texelFetch(imagen,ivec2(gl_FragCoord.xy),0);}`);
  const frame=gl.createFramebuffer(),color=map(),z=map();
  let prev,prevTime,prevDim;
  return function mostrar(vp,w,h,cam,eye,time,phase,moving){
    const dpr=Math.min(Math.max(1.65,devicePixelRatio),2.6,Math.sqrt((moving?1250000:3340000)/(w*h)));
    const W=Math.max(1,Math.round(w*dpr)),H=Math.max(1,Math.round(h*dpr));
    function use(p){
      gl.useProgram(p.id);gl.bindVertexArray(p.vao);
      gl.uniformMatrix4fv(p.vp,false,vp);
      gl.uniform1f(p.time,time);gl.uniform3fv(p.eye,eye);
      gl.uniform1f(p.close,Math.max(0,Math.min(1,(104-cam.s)/41)));
    }
    const size=W+'x'+H;
    if(prevDim!==size){
      canvas.width=W;canvas.height=H;
      gl.viewport(0,0,W,H);gl.bindFramebuffer(F,frame);
      gl.bindTexture(T,color);gl.texImage2D(T,0,gl.RGBA8,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.framebufferTexture2D(F,gl.COLOR_ATTACHMENT0,T,color,0);
      gl.bindTexture(T,z);gl.texImage2D(T,0,gl.DEPTH_COMPONENT24,W,H,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
      gl.framebufferTexture2D(F,gl.DEPTH_ATTACHMENT,T,z,0);
      if(gl.checkFramebufferStatus(F)!==gl.FRAMEBUFFER_COMPLETE)throw Error('No se pudo preparar la escena');
    }
    // Al centellear sólo se redibujan los puntos, sin procesar la arquitectura.
    if(prevDim!==size||prevTime!==time||!prev||prev.some((x,i)=>x!==vp[i])){
      gl.bindFramebuffer(F,frame);
      gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      use(main);gl.bindTexture(T,atlas);gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0);
      use(adornos);gl.drawArrays(gl.TRIANGLES,0,nDec);
      prevTime=time;prevDim=size;prev=vp;
    }
    gl.bindFramebuffer(F,null);
    gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
    gl.useProgram(fondo.id);gl.bindVertexArray(fondo.vao);gl.bindTexture(T,color);
    gl.drawArrays(gl.TRIANGLES,0,3);
    if(time>0.){
      gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_COLOR);
      use(luces);gl.bindTexture(T,z);
      gl.uniform1f(luces.dpr,dpr);gl.uniform1f(luces.phase,phase);
      gl.uniform1f(luces.scale,H/cam.s);
      gl.drawArrays(gl.POINTS,0,nLed);
    }
  };
}
