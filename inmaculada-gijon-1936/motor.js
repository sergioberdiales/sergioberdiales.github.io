// Lector del GLB estático de esta maqueta. La iluminación se calcula al crear la malla.
export async function mesh(url){
 const res=await fetch(url);
 if(!res.ok)throw Error(res.status);
 const buffer=new URL(url,location.href).pathname.endsWith('.bin')
  ? await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  : await res.arrayBuffer();
 const header=new DataView(buffer);
 if(header.getUint32(0,true)!==0x46546c67)throw Error('GLB no válido');
 const length=header.getUint32(12,true),offset=28+length;
 const obj=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,length)));
 const raw=(i,T=Uint8Array)=>{const b=obj.bufferViews[i];return new T(buffer,offset+b.byteOffset,b.byteLength/T.BYTES_PER_ELEMENT)};
 const primitive=obj.meshes[0].primitives[0],att=primitive.attributes;
 const get=(i,T)=>raw(obj.accessors[i].bufferView,T);
 const pos=get(att.POSITION,Float32Array),color=get(att.COLOR_0,Uint8Array),uv=get(att.TEXCOORD_0,Uint16Array),index=get(primitive.indices,Uint32Array);
 const file=new Blob([raw(obj.images[0].bufferView)],{type:'image/jpeg'});
 const texture=new Image();texture.src=URL.createObjectURL(file);await texture.decode();URL.revokeObjectURL(texture.src);
 const limit=obj.extras?.archOffset??index.length;
 return {pos,color,uv,index,texture,limit};
}
// El entorno se monta como una segunda malla. Comparte cámara y profundidad,
// sin alterar la geometría ni los archivos de descarga del colegio.
// En el comparador se añade una versión anterior a la izquierda del deslizador.
export async function viewer(canvas,url,streetURL,previousURL){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:false,powerPreference:'low-power'});
 const compact=!gl||navigator.deviceMemory<=4||gl.getParameter(gl.MAX_TEXTURE_SIZE)<8192||matchMedia('(pointer:coarse)').matches||innerWidth<740;
 const source=new URL(url,location.href);
 const mobileFile=new Map([
  ['Inmaculada-1936-blender.glb','ruinas-movil.bin'],
  ['Inmaculada-1932-blender.glb','colegio-movil.bin'],
  ['Inmaculada-actual-blender.glb','hoy-movil.bin']
 ]).get(source.pathname.split('/').pop());
 if(compact&&mobileFile&&'DecompressionStream' in window){
  url=new URL('./'+mobileFile+source.search,source).href;
 }
 const [school,street,previous]=await Promise.all([
  mesh(url),streetURL&&mesh(streetURL).catch(e=>{console.warn('Entorno',e);return null}),
  previousURL&&mesh(previousURL)
 ]);
 const layers=[school,previous,street].filter(Boolean);
 if(!gl){
  const painters=layers.map(o=>cpu(canvas,o.pos,o.color,o.uv,o.index,o.texture,o.limit));
  const paint=(m,w,h,moving,arch=true,city=false,portion=0)=>{
   const extra=city&&street&&painters.at(-1);
   function side(index,more){
    const base=painters[index](m,w,h,moving,arch,null,!!extra||more);
    return extra?extra(m,w,h,moving,true,base,more):base;
   }
   if(!previous||portion<=0)return side(0,false);
   if(portion>=1)return side(1,false);
   const left=side(1,true),right=side(0,true);
   const ctx=canvas.getContext('2d'),boundary=Math.round(canvas.width*portion);
   ctx.putImageData(left.image,0,0,0,0,boundary,canvas.height);
   ctx.putImageData(right.image,0,0,boundary,0,canvas.width-boundary,canvas.height);
  };
  paint.street=!!street;
  return paint;
 }
 const setup=()=>{
  const program=gl.createProgram();
  function shader(type,src){
   const shader=gl.createShader(type);
   gl.shaderSource(shader,src);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
   gl.attachShader(program,shader);
  }
  shader(gl.VERTEX_SHADER,`#version 300 es
   in vec3 point;in vec4 color;in vec2 uv;
   out vec3 shade;out vec2 tex;
   uniform mat4 projection;
   void main(){gl_Position=projection*vec4(point,1.);shade=color.rgb;tex=uv;}`);
  shader(gl.FRAGMENT_SHADER,`#version 300 es
   precision highp float;
   in vec3 shade;in vec2 tex;
   uniform sampler2D atlas;out vec4 fragColor;
   void main(){
    vec3 surface=tex.x<0.002&&tex.y<0.002?vec3(1.):texture(atlas,tex,-.45).rgb;
    fragColor=vec4(shade*surface,1.);
   }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  function attrib(name,data,size,type,norm){
   const loc=gl.getAttribLocation(program,name);
   gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
   gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,type,norm,0,0)
  }
  const batches=layers.map(({pos,color,uv,index,texture,limit})=>{
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  attrib('point',pos,3,gl.FLOAT,false);attrib('color',color,4,gl.UNSIGNED_BYTE,true);attrib('uv',uv,2,gl.UNSIGNED_SHORT,true);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,index,gl.STATIC_DRAW);
  return {vao,texture,map:null,count:index.length,limit}
  });
  gl.bindVertexArray(null);
  gl.clearColor(0,0,0,0);gl.enable(gl.DEPTH_TEST);
  return {uniform:gl.getUniformLocation(program,'projection'),batches};
 };
 // Una textura de 8192² con sus mipmaps ocupa cientos de MB.
 // Subir cada capa solo al dibujarla. Conservar su imagen para poder volver sin descargarla.
 function upload(texture){
  const target=gl.TEXTURE_2D;
  const map=gl.createTexture();gl.bindTexture(target,map);
  gl.texImage2D(target,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,texture);
  gl.texParameteri(target,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(target,gl.TEXTURE_MAX_LEVEL,4);
  gl.generateMipmap(target);gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  const ext=gl.getExtension('EXT_texture_filter_anisotropic');
  if(ext)gl.texParameterf(target,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  return map;
 }
 let state=setup(),last;
 canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
 canvas.addEventListener('webglcontextrestored',()=>{state=setup();if(last)paint(...last)});
 function paint(m,w,h,moving,arch=true,city=false,portion=0){
  last=[m,w,h,moving,arch,city,portion];
  const dpr=Math.min(Math.max(1.25,devicePixelRatio),2.5,Math.sqrt(4200000/(w*h)));
  const W=Math.round(w*dpr),H=Math.round(h*dpr);
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  gl.viewport(0,0,W,H);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniformMatrix4fv(state.uniform,false,m);
  function render(part){
   if(!part.map)part.map=upload(part.texture);
   gl.bindVertexArray(part.vao);gl.bindTexture(gl.TEXTURE_2D,part.map);
   gl.drawElements(gl.TRIANGLES,arch?part.count:part.limit,gl.UNSIGNED_INT,0);
  }
  if(previous&&portion>0){
   const boundary=Math.round(W*portion);
   gl.enable(gl.SCISSOR_TEST);
   gl.scissor(0,0,boundary,H);render(state.batches[1]);
   if(boundary<W){gl.scissor(boundary,0,W-boundary,H);render(state.batches[0])}
   gl.disable(gl.SCISSOR_TEST);
  }else render(state.batches[0]);
  if(city&&street)render(state.batches.at(-1));
 }
 paint.release=()=>{
  last=null;
  for(const part of state.batches){
   if(part.map)gl.deleteTexture(part.map);
   part.map=null;
  }
 };
 paint.street=!!street;
 return paint;
}
// Rasterización alternativa para navegadores sin aceleración 3D.
function cpu(canvas,pos,color,uv,idx,texture,limit){
 const ctx=canvas.getContext('2d'),aux=document.createElement('canvas'),S=texture.width;
 aux.width=aux.height=S;const tx=aux.getContext('2d');tx.drawImage(texture,0,0);
 const src=new Uint32Array(tx.getImageData(0,0,S,S).data.buffer),rgb=new Uint32Array(color.buffer,color.byteOffset,color.length/4);
 aux.width=1;
 const N=pos.length/3,px=new Float32Array(N+2),py=new Float32Array(N+2),pz=new Float32Array(N+2),pw=new Float32Array(N+2),U=new Float32Array(N+2),V=new Float32Array(N+2);
 let image,depth,pixels;
 const poly=new Uint32Array(4);
 // En las vistas interiores, recortar las caras que cruzan el plano de la cámara.
 // Los dos vértices temporales se guardan al final de las tablas de proyección.
 function cut(a,b,v){
  const u=(8-pw[a])/(pw[b]-pw[a]);
  for(const field of [px,py,pz,U,V])field[v]=field[a]+u*(field[b]-field[a]);
  pw[v]=8;
 }
 return (m,w,h,moving,arch=true,shared=null,more=false)=>{
  const d=Math.min(moving?1:2.2,Math.sqrt((moving?380000:2350000)/(w*h)));
  const W=Math.round(w*d),H=Math.round(h*d);
  if(shared){({image,depth,pixels}=shared)}else if(canvas.width!==W||canvas.height!==H||!image){
   canvas.width=W;canvas.height=H;image=ctx.createImageData(W,H);pixels=new Uint32Array(image.data.buffer);depth=new Float32Array(W*H)
  }
  if(!shared){pixels.fill(0);depth.fill(2)}
  for(let i=0,k=0;i<N;i++,k+=3){
   const x=pos[k],y=pos[k+1],z=pos[k+2],f=1/((m[3]*x+m[7]*y+m[11]*z+m[15])||1e-8);
   px[i]=W*.5*(1+f*(m[0]*x+m[4]*y+m[8]*z+m[12]));py[i]=H*.5*(1-f*(m[1]*x+m[5]*y+m[9]*z+m[13]));
   pz[i]=f*(m[2]*x+m[6]*y+m[10]*z+m[14]);pw[i]=f;U[i]=f*uv[2*i]*S/65535;V[i]=f*uv[2*i+1]*S/65535;
  }
  for(let t=0;t<(arch?idx.length:limit);t+=3){
   const i=idx[t],j=idx[t+1],k=idx[t+2];
   const okI=pw[i]>0&&pw[i]<=8,okJ=pw[j]>0&&pw[j]<=8,okK=pw[k]>0&&pw[k]<=8;
   if(!okI&&!okJ&&!okK)continue;
   if(okI&&okJ&&okK){triangle(i,j,k,i);continue}
   let count=0,next=N;
   for(let q=0;q<3;q++){
    const a=idx[t+q],b=idx[t+(q+1)%3],inside=pw[a]>0&&pw[a]<=8;
    if(inside)poly[count++]=a;
    if(inside!==(pw[b]>0&&pw[b]<=8)){cut(a,b,next);poly[count++]=next++}
   }
   triangle(poly[0],poly[1],poly[2],i);
   if(count===4)triangle(poly[0],poly[2],poly[3],i)
  }
  function triangle(i,j,k,base){
   const ax=px[i],ay=py[i],bx=px[j],by=py[j],cx=px[k],cy=py[k];
   const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(W-1,Math.floor(Math.max(ax,bx,cx)));
   if(x1<x0)return;
   const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(H-1,Math.floor(Math.max(ay,by,cy)));
   if(y1<y0)return;
   const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
   if(Math.abs(det)<.01)return;
   const du=(by-cy)/det,dv=(cy-ay)/det,su=(cx-bx)/det,sv=(ax-cx)/det;
   const flat=uv[2*base]===104&&uv[2*base+1]===104;
   for(let y=y0;y<=y1;y++){
    let a=(x0-cx)*du+(y-cy)*su,b=(x0-cx)*dv+(y-cy)*sv;
    for(let x=x0,r=y*W+x;x<=x1;x++,r++,a+=du,b+=dv){
     if(a<-.00001||b<-.00001||a+b>1.00001)continue;
     const c=1-a-b,z=a*pz[i]+b*pz[j]+c*pz[k];if(z>=depth[r]||z< -1)continue;
     depth[r]=z;
     if(flat){pixels[r]=rgb[base];continue}
     const div=1/(a*pw[i]+b*pw[j]+c*pw[k]);
     pixels[r]=src[((a*V[i]+b*V[j]+c*V[k])*div|0)*S+((a*U[i]+b*U[j]+c*U[k])*div|0)];
    }
   }
  }
  if(more)return {image,depth,pixels};
  ctx.putImageData(image,0,0)
 }
}
