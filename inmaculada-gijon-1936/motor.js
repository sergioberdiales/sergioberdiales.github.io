// Lector del GLB estático de esta maqueta. La iluminación se calcula al crear la malla.
export async function viewer(canvas,url){
 const res=await fetch(url);
 if(!res.ok)throw Error(res.status);
 const buffer=await res.arrayBuffer(),header=new DataView(buffer);
 if(header.getUint32(0,true)!==0x46546c67)throw Error('GLB no válido');
 const length=header.getUint32(12,true),offset=28+length;
 const obj=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,length)));
 const raw=(i,T=Uint8Array)=>{const b=obj.bufferViews[i];return new T(buffer,offset+b.byteOffset,b.byteLength/T.BYTES_PER_ELEMENT)};
 const primitive=obj.meshes[0].primitives[0],att=primitive.attributes;
 const get=(i,T)=>raw(obj.accessors[i].bufferView,T);
 const pos=get(att.POSITION,Float32Array),color=get(att.COLOR_0,Uint8Array),uv=get(att.TEXCOORD_0,Uint16Array),index=get(primitive.indices,Uint32Array);
 const file=new Blob([raw(obj.images[0].bufferView)],{type:'image/jpeg'});
 const texture=new Image();texture.src=URL.createObjectURL(file);await texture.decode();URL.revokeObjectURL(texture.src);
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:false,powerPreference:'low-power'});
 if(!gl)return cpu(canvas,pos,color,uv,index,texture);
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
  attrib('point',pos,3,gl.FLOAT,false);attrib('color',color,4,gl.UNSIGNED_BYTE,true);attrib('uv',uv,2,gl.UNSIGNED_SHORT,true);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,index,gl.STATIC_DRAW);
  const target=gl.TEXTURE_2D;
  gl.bindTexture(target,gl.createTexture());
  gl.texImage2D(target,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,texture);
  gl.texParameteri(target,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.generateMipmap(target);gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(target,gl.TEXTURE_MAX_LEVEL,4);
  const ext=gl.getExtension('EXT_texture_filter_anisotropic');
  if(ext)gl.texParameterf(target,ext.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  gl.clearColor(0,0,0,0);gl.enable(gl.DEPTH_TEST);
  return gl.getUniformLocation(program,'projection');
 };
 let uniform=setup(),last;
 canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
 canvas.addEventListener('webglcontextrestored',()=>{uniform=setup();if(last)paint(...last)});
 function paint(m,w,h,moving){
  last=[m,w,h,moving];
  const dpr=Math.min(Math.max(1.25,devicePixelRatio),2.5,Math.sqrt(4200000/(w*h)));
  const W=Math.round(w*dpr),H=Math.round(h*dpr);
  if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  gl.viewport(0,0,W,H);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniformMatrix4fv(uniform,false,m);gl.drawElements(gl.TRIANGLES,index.length,gl.UNSIGNED_INT,0)
 }
 return paint;
}
// Rasterización alternativa para navegadores sin aceleración 3D.
function cpu(canvas,pos,color,uv,idx,texture){
 const ctx=canvas.getContext('2d'),aux=document.createElement('canvas'),S=texture.width;
 aux.width=aux.height=S;const tx=aux.getContext('2d');tx.drawImage(texture,0,0);
 const src=new Uint32Array(tx.getImageData(0,0,S,S).data.buffer),rgb=new Uint32Array(color.buffer,color.byteOffset,color.length/4);
 aux.width=1;
 const N=pos.length/3,px=new Float32Array(N),py=new Float32Array(N),pz=new Float32Array(N),pw=new Float32Array(N),U=new Float32Array(N),V=new Float32Array(N);
 let image,depth,pixels;
 return (m,w,h,moving)=>{
  const d=Math.min(moving?1:2.2,Math.sqrt((moving?380000:2350000)/(w*h)));
  const W=Math.round(w*d),H=Math.round(h*d);
  if(canvas.width!==W||canvas.height!==H||!image){
   canvas.width=W;canvas.height=H;image=ctx.createImageData(W,H);pixels=new Uint32Array(image.data.buffer);depth=new Float32Array(W*H)
  }
  pixels.fill(0);depth.fill(2);
  for(let i=0,k=0;i<N;i++,k+=3){
   const x=pos[k],y=pos[k+1],z=pos[k+2],f=1/(m[3]*x+m[7]*y+m[11]*z+m[15]);
   px[i]=W*.5*(1+f*(m[0]*x+m[4]*y+m[8]*z+m[12]));py[i]=H*.5*(1-f*(m[1]*x+m[5]*y+m[9]*z+m[13]));
   pz[i]=f*(m[2]*x+m[6]*y+m[10]*z+m[14]);pw[i]=f;U[i]=f*uv[2*i]*S/65535;V[i]=f*uv[2*i+1]*S/65535;
  }
  for(let t=0;t<idx.length;t+=3){
   const i=idx[t],j=idx[t+1],k=idx[t+2];
   if(pw[i]<0||pw[j]<0||pw[k]<0)continue;
   const ax=px[i],ay=py[i],bx=px[j],by=py[j],cx=px[k],cy=py[k];
   const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(W-1,Math.floor(Math.max(ax,bx,cx)));
   if(x1<x0)continue;
   const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(H-1,Math.floor(Math.max(ay,by,cy)));
   if(y1<y0)continue;
   const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
   if(Math.abs(det)<.01)continue;
   const du=(by-cy)/det,dv=(cy-ay)/det,su=(cx-bx)/det,sv=(ax-cx)/det;
   const flat=uv[2*i]===104&&uv[2*i+1]===104;
   for(let y=y0;y<=y1;y++){
    let a=(x0-cx)*du+(y-cy)*su,b=(x0-cx)*dv+(y-cy)*sv;
    for(let x=x0,r=y*W+x;x<=x1;x++,r++,a+=du,b+=dv){
     if(a<-.00001||b<-.00001||a+b>1.00001)continue;
     const c=1-a-b,z=a*pz[i]+b*pz[j]+c*pz[k];if(z>=depth[r]||z< -1)continue;
     depth[r]=z;
     if(flat){pixels[r]=rgb[i];continue}
     const div=1/(a*pw[i]+b*pw[j]+c*pw[k]);
     pixels[r]=src[((a*V[i]+b*V[j]+c*V[k])*div|0)*S+((a*U[i]+b*U[j]+c*U[k])*div|0)];
    }
   }
  }
  ctx.putImageData(image,0,0)
 }
}
