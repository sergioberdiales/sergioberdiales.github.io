import {bounce,hit,wall,end} from './motion.js?v=9'

// Each row is a time, peak, transient strength and damped modes [Hz, gain, decay ms].
// Keep the impulses in real time even when the demonstration runs at quarter speed.
const strikes=[
 [bounce,.35,.47,[[228,.8,11],[489,.54,8],[920,.36,5],[2240,.21,2]]],
 [hit,.88,1.78,[[154,.67,10],[327,.84,7],[665,.46,4],[1194,.31,3],[2410,.19,1.7]]],
 [wall,.57,.97,[[148,.66,19],[302,.81,12],[594,.5,9],[1317,.28,5],[2900,.21,3]]],
 [end,.38,.6,[[211,.69,12],[526,.58,9],[993,.44,5],[2450,.23,3]]]
]
const hz=32000
export function impact(index){
 const [,peak,attack,modes]=strikes[index],bat=index===1
 const dry=new Float32Array(4000),out=new Float32Array(hz)
 let seed=729+index,low=0,mid=0
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1)
 for(let i=0;i<dry.length;i++){
  const t=i/hz,n=noise()
  low+=.18*(n-low);mid+=.65*(n-mid)
  let x=attack*((mid-low)*1.8*Math.exp(-t/.0036)+low*1.35*Math.exp(-t/.009))
  for(const [f,a,d] of modes){
   const phase=2*Math.PI*f*(t+(bat?.00046:.00037)*(1-Math.exp(-t/.002)))
   x+=a*Math.sin(phase)*Math.exp(-1000*t/d)
  }
  dry[i]=Math.tanh(x*.53)*Math.min(1,i/5)
 }
 // First reflections from floor and walls. A more diffuse return for distant impacts.
 const far=index>=2
 for(const [delay,gain] of [[0,1],[.0053,-.17],[.016,.26],[.027,-.17],[.046,.125],[.073,.093],[.109,-.061],[.194,.047]]){
  const offset=Math.round(delay*hz*(far?.85:1))
  for(let i=0;i<dry.length;i++)out[i+offset]+=dry[i]*gain*(delay&&far?.87:.60)
 }
 // Incommensurate delays with high frequency absorption and two all-pass diffusers.
 const tail=new Float32Array(hz)
 for(const delay of [977,1151,1279,1423,1613,1789,1987,2237]){
  let s=0
  const loop=new Float32Array(delay),feedback=Math.exp(-6.91*delay/(hz*.80))
  for(let i=0;i<hz;i++){
   const k=i%delay,echo=loop[k]
   s+=.61*(echo-s)
   loop[k]=(dry[i]||0)+s*feedback
   tail[i]+=echo
  }
 }
 for(const delay of [397,149]){
  const loop=new Float32Array(delay)
  for(let i=0;i<hz;i++){
   const k=i%delay,v=loop[k]-.59*tail[i]
   loop[k]=tail[i]+.59*v
   tail[i]=v
  }
 }
 let max=0
 for(let i=0;i<hz;i++){
  out[i]=(out[i]+tail[i]*(far?.058:.041))*Math.min(1,(hz-i)/1100)
  max=Math.max(max,Math.abs(out[i]))
 }
 for(let i=0;i<hz;i++)out[i]*=peak/max
 return out
}

export function soundboard(button,icon){
 let context,output,enabled=true,buffers=[],voices=new Set()
 try{enabled=localStorage.getItem('fronton.sonido')!=='off'}catch{}
 function display(){
  button.setAttribute('aria-pressed',String(enabled))
  button.title=enabled?'Silenciar impactos':'Activar impactos'
  button.innerHTML=icon(enabled?'volume':'mute')
 }
 function silence(){
  for(const v of voices)v.stop()
  voices.clear()
 }
 function unlock(preview=false){
  if(!enabled&&!preview)return
  try{
   if(!context){
    const Audio=window.AudioContext||window.webkitAudioContext
    context=new Audio({latencyHint:'interactive'})
    output=context.createGain();output.gain.value=.82;output.connect(context.destination)
   }
   if(context.state!=='running')context.resume().catch(()=>{})
   if(!buffers.length){buffers=strikes.map((_,i)=>{
    const samples=impact(i),buffer=context.createBuffer(1,samples.length,hz)
    buffer.getChannelData(0).set(samples);return buffer
   });useClip()}
  }catch{enabled=false;display();button.disabled=true;button.title='Sonido no disponible'}
 }
 const key='fronton.impacto.v1'
 let clip=null
 try{
  const stored=localStorage.getItem(key)
  if(stored){
   const bytes=Uint8Array.from(atob(stored),c=>c.charCodeAt(0))
   if(bytes.length>100&&bytes.length<=hz*2&&bytes.length%2===0)clip=new Int16Array(bytes.buffer)
  }
 }catch{}
 function install(samples){
  const b=context.createBuffer(1,samples.length,hz)
  b.getChannelData(0).set(samples);buffers[1]=b
 }
 function useClip(){if(clip)install(Float32Array.from(clip,n=>n/32768))}
 async function load(file){
  unlock(true)
  const audio=await context.decodeAudioData(await file.arrayBuffer())
  const samples=extract(audio)
  silence();clip=Int16Array.from(samples,v=>Math.round(v*32767));useClip()
  try{
   let raw=''
   for(const byte of new Uint8Array(clip.buffer))raw+=String.fromCharCode(byte)
   localStorage.setItem(key,btoa(raw));return true
  }catch{return false}
 }
 function reset(){
  silence();clip=null
  try{localStorage.removeItem(key)}catch{}
  if(buffers.length)install(impact(1))
 }
 function play(i){
  const voice=context.createBufferSource()
  voice.buffer=buffers[i];voice.connect(output)
  voices.add(voice);voice.onended=()=>{voices.delete(voice);voice.disconnect()}
  voice.start()
 }
 function cross(from,to){
  if(!enabled||!buffers.length||context.state!=='running')return
  strikes.forEach(([at],i)=>{
   if(from>=at||to<at)return
   play(i)
  })
 }
 button.onclick=()=>{
  enabled=!enabled;display()
  try{localStorage.setItem('fronton.sonido',enabled?'on':'off')}catch{}
  if(enabled)unlock();else silence()
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()})
 display()
 return {unlock,cross,load,reset,custom:()=>!!clip,preview(){unlock(true);if(buffers.length){silence();play(1)}}}
}

// Pick a sudden increase over the preceding 25 ms rather than sustained loud speech.
export function extract(audio){
 const rate=audio.sampleRate,x=audio.getChannelData(0),win=Math.max(1,Math.round(rate*.003))
 let floor=0,best=0,start=0
 for(let i=0;i<x.length;i+=win){
  let sum=0
  for(let j=i;j<Math.min(i+win,x.length);j++)sum+=x[j]*x[j]
  const rms=Math.sqrt(sum/win),delta=rms-floor
  if(delta>best){best=delta;start=i}
  floor+=.12*delta
 }
 if(best<.003)throw Error('No transient')
 start=Math.max(0,start-3*win)
 const n=Math.min(Math.floor(.49*hz),Math.floor((x.length-start-1)*hz/rate))
 if(n<win)throw Error('Incomplete hit')
 const samples=new Float32Array(n)
 let peak=0
 for(let i=0;i<n;i++){
  const p=start+i*rate/hz,j=Math.floor(p)
  samples[i]=(x[j]+(x[j+1]-x[j])*(p-j))*Math.min(1,(n-i)/(.14*hz),(i+1)/20)
  peak=Math.max(peak,Math.abs(samples[i]))
 }
 if(peak<.001)throw Error('Silent clip')
 return samples.map(v=>.88*v/peak)
}
