import {bounce,hit,wall,end} from './motion.js'

// Each row is a time, peak, transient strength and damped modes [Hz, gain, decay ms].
// Keep the impulses in real time even when the demonstration runs at quarter speed.
const strikes=[
 [bounce,.35,.47,[[228,.8,11],[489,.54,8],[920,.36,5],[2240,.21,2]]],
 [hit,.86,1.35,[[186,.35,17],[392,.85,19],[786,.43,11],[1125,.66,18],[1870,.43,9],[3010,.35,6],[4890,.22,4]]],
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
  low+=.18*(n-low);mid+=.78*(n-mid)
  let x=attack*((mid-low)*1.8*Math.exp(-t/.0036)+low*1.35*Math.exp(-t/.009))
  for(const [f,a,d] of modes){
   const phase=2*Math.PI*f*(t+(bat?.00012:.00037)*(1-Math.exp(-t/.002)))
   x+=a*Math.sin(phase)*Math.exp(-1000*t/d)
  }
  dry[i]=Math.tanh(x*.77)*Math.min(1,i/5)
 }
 // First reflections from floor and walls. A more diffuse return for distant impacts.
 const far=index>=2
 for(const [delay,gain] of [[0,1],[.0053,-.17],[.016,.26],[.027,-.17],[.046,.125],[.073,.093],[.109,-.061],[.194,.047]]){
  const offset=Math.round(delay*hz*(far?.85:1))
  for(let i=0;i<dry.length;i++)out[i+offset]+=dry[i]*gain*(delay&&far?1.38:1)
 }
 // Incommensurate delays with high frequency absorption and two all-pass diffusers.
 const tail=new Float32Array(hz)
 for(const delay of [977,1151,1279,1423,1613,1789,1987,2237]){
  let s=0
  const loop=new Float32Array(delay),feedback=Math.exp(-6.91*delay/(hz*1.16))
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
  out[i]=(out[i]+tail[i]*(far?.095:.068))*Math.min(1,(hz-i)/1100)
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
 function unlock(){
  if(!enabled)return
  try{
   if(!context){
    const Audio=window.AudioContext||window.webkitAudioContext
    context=new Audio({latencyHint:'interactive'})
    output=context.createGain();output.gain.value=.82;output.connect(context.destination)
   }
   if(context.state!=='running')context.resume().catch(()=>{})
   if(!buffers.length)buffers=strikes.map((_,i)=>{
    const samples=impact(i),buffer=context.createBuffer(1,samples.length,hz)
    buffer.getChannelData(0).set(samples);return buffer
   })
  }catch{enabled=false;display();button.disabled=true;button.title='Sonido no disponible'}
 }
 function cross(from,to){
  if(!enabled||!buffers.length||context.state!=='running')return
  strikes.forEach(([at],i)=>{
   if(from>=at||to<at)return
   const voice=context.createBufferSource()
   voice.buffer=buffers[i];voice.connect(output)
   voices.add(voice);voice.onended=()=>{voices.delete(voice);voice.disconnect()}
   voice.start()
  })
 }
 button.onclick=()=>{
  enabled=!enabled;display()
  try{localStorage.setItem('fronton.sonido',enabled?'on':'off')}catch{}
  if(enabled)unlock();else silence()
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()})
 display()
 return {unlock,cross}
}
