// Abyssal · run node Sound/render.mjs to regenerate this soundscape.
// Supply an optional output path for a 20-second default stereo preview.
// Four circular beds and six independently shuffled phrases. No samples or dependencies.
const seed = 0x41425953
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
const folder = fileURLToPath(new URL('../Resources/audio/', import.meta.url))
mkdirSync(folder, {recursive:true})
const sr = 16000, tau = Math.PI * 2
const sin = Math.sin, cos = Math.cos, exp = Math.exp, sqrt = Math.sqrt
let state = seed
function random() {
  state ^= state << 13; state ^= state >>> 17; state ^= state << 5
  return (state >>> 0) / 4294967296
}
const range = (a,b) => a + (b-a)*random()
const white = () => (random()+random()+random()-1.5)*2
const array = n => new Float32Array(n)
const stereo = n => [array(n),array(n)]
const samples = seconds => Math.round(seconds * sr)
const toDB = x => (20*Math.log10(x)).toFixed(1)

function wav(path, audio) {
  let n = audio[0].length, data = Buffer.alloc(44 + n*4)
  data.write('RIFF',0); data.writeUInt32LE(n*4+36,4); data.write('WAVEfmt ',8)
  data.writeUInt32LE(16,16); data.writeUInt16LE(1,20); data.writeUInt16LE(2,22)
  data.writeUInt32LE(sr,24); data.writeUInt32LE(sr*4,28)
  data.writeUInt16LE(4,32); data.writeUInt16LE(16,34)
  data.write('data',36); data.writeUInt32LE(n*4,40)
  for (let ch=0;ch<2;ch++) for (let i=0;i<n;i++) {
    let v = Math.round(audio[ch][i]*32768)
    if (Math.abs(v)>=32767 || !Number.isFinite(v)) throw Error(path+': invalid sample')
    data.writeInt16LE(v,44+4*i+2*ch)
    audio[ch][i]=v/32768
  }
  writeFileSync(path,data)
}

// Constant-peak bandpass, warmed up on the tail before filtering a loop.
function band(x,hz,q,wrap=false) {
  const w = tau*hz/sr, a = sin(w)/(2*q)
  const p = a/(1+a), k1 = 2*cos(w)/(1+a), k2 = (a-1)/(a+1)
  let x1=0,x2=0,y1=0,y2=0
  for(let i=wrap?-Math.min(x.length,samples(.65)):0;i<x.length;i++) {
    let j=i<0?i+x.length:i, v=x[j], y=p*(v-x2)+k1*y1+k2*y2
    x2=x1; x1=v; y2=y1; y1=y
    if(i>=0) x[j]=y
  }
}
function scale(x,target) {
  let sum=0
  for(let i=0;i<x.length;i++) sum+=x[i]*x[i]
  let gain=target/sqrt(sum/x.length)
  for(let i=0;i<x.length;i++) x[i]*=gain
}
function bed(audio, hz, q, amount, width, envelope) {
  let n=audio[0].length
  for(let channel=0; channel<3; channel++) {
    let x=array(n)
    for(let i=0;i<n;i++) x[i]=white()
    band(x,hz,q,true); band(x,hz,q*.72,true)
    scale(x, amount*(channel===2?sqrt(1-width*width):width))
    for(let i=0;i<n;i++){
      let v=x[i]*envelope(i/n)
      if(channel!==1) audio[0][i]+=v
      if(channel!==0) audio[1][i]+=v
    }
  }
}
// Each event is written into a circular buffer. The instrument keeps ringing
// at the head if it was struck near the end. Each sound has an independent pan and
// very short damped reflections.
function place(audio,x,time,amp,pan,room) {
  const n=audio[0].length
  for(let ch=0;ch<2;ch++){
    let p=(2*ch-1)*pan
    let offset=samples(time+.00031*(1-p))
    for(let k=0;k<4;k++){
      let delayed = k === 0 ? 0 : k === 1 ? .0083+.004*ch : k === 2 ? .024-.0031*ch : .047+.0067*ch
      let volume = amp * (k===0 ? sqrt(1+p) : room*[0,.34,.21,.125][k]*sqrt(1-.5*p))
      if(!volume) continue
      let j=(offset + samples(delayed)+n)%n, lp=0
      for(let i=0;i<x.length;i++){
        lp+=.36*(x[i]-lp)
        audio[ch][j]+=volume*(k===0 ? x[i] : lp)
        if(++j===n) j=0
      }
    }
  }
}
// Shape the attack and spectrum independently for brief, filtered transients.
function burst(x,hz,q,attack,decay,gain,delay=0) {
  let offset=samples(delay), l=Math.min(x.length-offset,samples(decay*7)), y=array(l)
  for(let i=0;i<l;i++) y[i]=white()
  band(y,hz,q); band(y,hz,Math.min(q,.95))
  scale(y,gain)
  for(let i=0;i<l;i++){
    const t=i/sr
    x[i+offset]+=y[i]*exp(-t/decay)*(1-exp(-t/attack))
  }
}
function ring(x,hz,attack,decay,gain,change=0,delay=0){
  let offset=samples(delay), l=Math.min(x.length-offset,samples(decay*8))
  for(let i=0;i<l;i++){
    let t=i/sr
    x[i+offset]+=gain*sin(tau*hz*(t+change*.016*(1-exp(-t/.016))))*exp(-t/decay)*(1-exp(-t/attack))
  }
}
function swell(...modes){
  const list=modes.map(([n,a])=>[tau*n,a,tau*random()])
  return t=>{let v=1;for(let i=0;i<list.length;i++) v+=list[i][1]*sin(list[i][0]*t+list[i][2]);return v}
}

function stats(audio) {
  let peak=0,squares=0,mean=0
  for(let x of audio) for(let i=0;i<x.length;i++){
    peak=Math.max(peak,Math.abs(x[i])); squares+=x[i]*x[i]; mean+=x[i]
  }
  let n=audio.length*audio[0].length
  let rms=sqrt(squares/n)
  return {peak,rms,mean:mean/n}
}
function report(name,a){
  let {peak,rms,mean}=stats(a)
  console.log(name, a[0].length/sr+' s', 'peak', toDB(peak),'rms',toDB(rms),'dBFS, DC',mean.toFixed(7))
}
function bake(name,layer,rms,knee){
  let gain=rms/stats(layer).rms
  for(let x of layer) for(let i=0;i<x.length;i++) x[i]=knee*Math.tanh(gain*x[i]/knee)
  wav(folder+name+'.wav',layer)
  report(name,layer)
  return layer
}

// Gentle multi-tap diffusion. Alternating arrival directions soften the image
// and give even the longest voices a smooth tail at the wrap point.
function scatter(a,x,at,level,pan,size=1,damping=.39) {
  place(a,x,at,level,pan,.42)
  const wet=x.slice()
  for (let i=0;i<14;i++) {
    let s=0
    if(i%3===0) for(let j=0;j<wet.length;j++) wet[j]=s+=.39*(wet[j]-s)
    let delay=(.041+i*.048+.009*i*i)*size*range(.94,1.06)
    place(a,wet,at+delay,level*damping*exp(-i*.19)*range(.7,1.18),range(-.8,.8),0)
  }
}

function render(beds,events) {
  const tracks=beds.map(([name,generate,rms,knee])=>bake(name,generate(),rms,knee))
  let top=0
  for(let n=0;n<events.length;n++){
    const a=events[n]()
    wav(folder+'echo-'+(n+1)+'.wav',a)
    top=Math.max(top,stats(a).peak)
    report('echo-'+(n+1),a)
    if(n===0) tracks.push(a)
  }
  const bound=tracks.slice(0,4).reduce((sum,t)=>sum+stats(t).peak,top)
  console.log('Upper bound at full volume',toDB(bound),'dBFS')
  if(!(bound<.985)) throw Error('Rebalance peak headroom before release.')
  if(process.argv[2]){
    let a=stereo(samples(20))
    for(let j=0;j<tracks.length;j++) for(let ch=0;ch<2;ch++){
      let y=a[ch],x=tracks[j][ch],gain=j<2?.38:.50,offset=j===4?samples(5.7):0
      for(let i=offset;i<y.length;i++){
        if(j===4 && i>=offset+x.length)break
        let v=Math.min(1,i/samples(1.3),(y.length-i)/samples(.6))
        y[i]+=v*v*(3-2*v)*x[(i-offset)%x.length]*gain
      }
    }
    wav(process.argv[2],a)
    report('preview',a)
  }
}

// Inside the habitat. The four harmonics of a slow rotor share one angular
// position and the compressor breathes gently against a layer of air.
function air(){
  const duration=37.871,a=stereo(samples(duration))
  const flow=swell([1,.13],[4,.06],[7,.035],[22,.021])
  const fan=swell([3,.07],[8,.05],[17,.06],[923,.06])
  for(const [f,q,level,width] of [
    [64,1.5,.39,.29],[85,2,.29,.32],[116,5,.39,.21],[165,2.2,.34,.52],
    [235,.87,.39,.59],[344,.94,.24,.6],[454,2.3,.18,.59],[702,.8,.19,.63],
    [1134,.91,.092,.7],[1810,1.4,.052,.74],[2900,1.6,.009,.6]
  ])bed(a,f,q,level,width,f<220?fan:flow)
  const cycles=Math.round(54.99*duration)
  for(let i=0;i<a[0].length;i++){
    const t=i/a[0].length
    const phase=tau*cycles*t+.23*sin(5*tau*t)+.07*cos(12*tau*t)
    const pulse=.88+.12*cos(tau*9*t)+.053*cos(tau*183*t)
    const v=.36*sin(phase)+.156*sin(2*phase+.7)+.072*sin(3*phase)+.055*sin(5*phase)
    a[0][i]+=pulse*(v+.056*sin(2*phase-t*tau*21))
    a[1][i]+=pulse*(v+.056*sin(2*phase+t*tau*21))
  }
  return a
}
function hull(){
  const length=46.919,a=stereo(samples(length))
  bed(a,57,1.28,.21,.26,swell([1,.34],[3,.12],[6,.15]))
  bed(a,110,2.41,.09,.34,swell([1,.25],[5,.21],[19,.035]))
  for(const [when,side] of [[3.2,.39],[15,-.45],[24.6,.49],[38.22,-.52]]){
    let x=array(samples(6))
    const f=range(.79,1.11)
    burst(x,125*f,1.7,.26,1.18,1.12)
    burst(x,330*f,.86,.41,.63,.68,.223)
    burst(x,810,1.25,.34,.62,.34,.12)
    ring(x,83*f,.172,.94,1.2,-.14)
    ring(x,165*f,.11,.87,.54,-.13,.13)
    let y=array(samples(5))
    for(let k=0;k<3;k++){
      let z=array(y.length)
      for(let i=0;i<z.length;i++)z[i]=white()
      band(z,[180,316,498][k]*f,44)
      scale(z,1)
      for(let i=0;i<z.length;i++){
        let t=i/sr
        y[i]+=z[i]*sin(Math.PI*i/z.length)**2*(.35+.076*cos(tau*t*4.4))/(1+k)
      }
    }
    place(a,y,when-.6,.47,-side,.32)
    place(a,x,when,range(.59,.82),side,.36)
  }
  return a
}
// Outside the porthole. Each depth band has its own irregular period.
function drift(){
  const a=stereo(samples(54.661))
  let tide=swell([1,.18],[3,.18],[6,.09],[11,.03])
  let foam=swell([1,.16],[4,.13],[8,.27],[13,.19],[31,.06])
  let deep=swell([2,.17],[3,.19],[7,.16],[12,.09])
  for(const [f,q,level,width] of [
    [43,1.08,.42,.29],[68,1.2,.54,.35],[103,1.44,.38,.42],[157,.88,.47,.58],
    [230,1.04,.38,.75],[315,1.11,.36,.74],[510,.77,.23,.76],[845,1.24,.118,.8],
    [1310,.98,.082,.79],[2110,.87,.033,.8],[3700,.8,.01,.83]
  ])bed(a,f,q,level,width,f<140?deep:f<340?tide:foam)
  return a
}
function hydrophone(){
  let d=43.017,a=stereo(samples(d))
  bed(a,248,.96,.14,.76,swell([1,.38],[5,.17],[9,.18],[22,.13]))
  bed(a,520,.93,.07,.83,swell([3,.35],[11,.22],[17,.15]))
  bed(a,1250,.98,.038,.71,swell([3,.33],[8,.14],[19,.26]))
  // Small clusters of rising bubbles and irregular distant shrimp clicks.
  for(let j=0;j<23;j++){
    let start=(j+random())*d/23, pan=range(-.79,.79), f=range(240,1110)
    const gain=range(.35,.89)
    for(let k=0;k<8;k++){
      let x=array(samples(.38)),b=f*range(.71,1.4)
      ring(x,b,.004,.043,.54,-.4)
      ring(x,b*1.54,.003,.017,.2,-.45)
      burst(x,b*1.7,1.2,.007,.035,.31)
      place(a,x,start,gain*range(.3,1),pan,.82)
      start+=range(.047,.261)
    }
  }
  for(let j=0;j<151;j++){
    let x=array(samples(.13))
    burst(x,range(780,1630),1.28,.001,.007,.38)
    burst(x,2470,1.15,.001,.003,.2)
    place(a,x,random()*d,range(.17,.43),range(-.87,.87),.78)
  }
  return a
}
// A little pitch drift, airy harmonics and long low-passed reflections give
// each synthetic contact a distinct depth. These are imagined animals.
function song(notes){
  const a=stereo(samples(10.8))
  for(let [start,duration,base,rise,bend,level,pan] of notes){
    let x=array(samples(duration)), phase=random()*tau
    for(let i=0;i<x.length;i++){
      const t=i/sr,u=i/x.length,v=sin(Math.PI*u)
      let hz=base+rise*(u*u*(3-2*u))+bend*v+.8*sin(t*11.6)+.74*sin(t*6)+.12*sin(31*t)
      phase+=tau*hz/sr
      let shimmer=.82+.11*cos(t*4.56)+.05*sin(t*15.92)
      let voice=sin(phase)+(.15+.05*sin(t*2))*sin(2*phase)+.12*v*sin(3*phase-.31)
      x[i]=voice*shimmer*v**1.63
    }
    scatter(a,x,start,level*1.38,pan,1.13,.33)
  }
  return a
}
function sounding(){
  let a=stereo(samples(7.9))
  for(let j=0;j<3;j++){
    let x=array(samples(3.84))
    const f=437.8-j*1.7
    for(let i=0;i<x.length;i++){
      let t=i/sr
      let phase=tau*f*(.84*t+.16*.44*(1-exp(-t/.44)))
      x[i]=(sin(phase)+.084*sin(phase*2.006))*exp(-t/.48)*(1-exp(-t/.082))
    }
    scatter(a,x,[.19,.99,2.22][j],[.047,.018,.009][j],[-.27,.38,-.18][j],.79,.4)
  }
  return a
}
render([
  ['air',air,.033,.19],
  ['hull',hull,.015,.152],
  ['drift',drift,.05,.283],
  ['hydrophone',hydrophone,.012,.125]
],[
  ()=>song([[.15,3.4,212,29,24,.031,-.29],[2.57,3.76,214,-46,8,.024,.37],[4.88,2.12,328,-34,18,.009,-.14]]),
  ()=>song([[.1,3.91,157,-29,3,.042,.38],[3.93,2.77,186,-16,17,.026,-.15]]),
  ()=>song([[.35,1.63,327,17,-18,.014,.23],[1.96,3.76,288,-48,7,.022,.23]]),
  ()=>song([[.04,4.76,127,34,24,.046,-.3],[4.33,1.96,207,12,-14,.016,.46]]),
  ()=>song([[.3,3.71,213,1,-16,.028,.45],[2.53,3.26,320,-13,-20,.013,-.34]]),
  sounding
])
