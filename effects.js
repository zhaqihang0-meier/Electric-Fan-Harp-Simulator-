'use strict'
// The live preset emphasizes the third and fifth partials heard in the clip.
// Values are normalized controls, except portamento (ms).
const controls=[
  ['drive','过载失真',100,'%'],
  ['metal','金属共鸣',100,'%'],
  ['motor','电机杂音',100,'%'],
  ['harmonics','高次泛音',100,'%'],
  ['brightness','明亮度',100,'%'],
  ['glide','滑音时间',150,' ms'],
  ['vibrato','颤音深度',100,'%'],
  ['echo','延迟',100,'%'],
  ['room','混响',100,'%']
]
const tones={
  roar:[94,88,62,85,82,34,22,9,14],
  live:[38,0,0,76,78,24,13,12,18],
  dry:[0,0,0,0,100,0,0,0,0],
  fuzz:[92,0,0,48,56,8,6,4,6],
  space:[10,0,0,25,48,90,35,55,68]
}
const tone={}
function renderModified(){
  const values=tones[$('tonePreset').value]
  $('modified').textContent=controls.some(([id],i)=>tone[id]!==values[i])?t('modified'):''
}
function setupEffects(){
  $('sliders').innerHTML=controls.map(([id,label,max])=>
    `<div class="line"><label for="${id}" data-text="${id}">${label}</label><output id="${id}Value"></output></div>
     <input id="${id}" type="range" min="0" max="${max}">`).join('')
  function update(){
    controls.forEach(([id,,,unit])=>{
      tone[id]=+$(id).value
      $(id+'Value').value=tone[id]+unit
    })
    renderModified()
    engine?.configure()
  }
  function restore(){
    controls.forEach(([id],i)=>{
      $(id).value=tones[$('tonePreset').value][i]
      paint($(id))
    })
    update()
  }
  controls.forEach(([id])=>slider(id,update))
  $('tonePreset').onchange=restore
  $('restoreTone').onclick=restore
  restore()
}

// A short synthetic stereo room. No samples or external assets required.
function roomImpulse(context){
  const buffer=context.createBuffer(2,Math.round(context.sampleRate*1.55),context.sampleRate)
  for(let channel=0;channel<2;channel++){
    const data=buffer.getChannelData(channel)
    for(let i=0;i<data.length;i++){
      const t=i/context.sampleRate
      data[i]=(2*Math.random()-1)*Math.min(1,t*80)*Math.exp(-4.4*t)
    }
  }
  return buffer
}

// Fourier series of one turn. Every frequency is an integer multiple of the
// shaft speed, including on lanes with a long slot. Web Audio band-limits it.
function opticalWave(context,track){
  const real=new Float32Array(1025),imag=new Float32Array(1025)
  slots([track],(_,__,a,b)=>{
    const increment=track.n===track.periods?track.n:1
    for(let k=increment;k<real.length;k+=increment){
      real[k]+=(Math.sin(b*k)-Math.sin(a*k))/(Math.PI*k)
      imag[k]+=(Math.cos(a*k)-Math.cos(b*k))/(Math.PI*k)
    }
  })
  return context.createPeriodicWave(real,imag,{disableNormalization:true})
}

function createEngine(context){
  const nodeGain=value=>{
    const node=context.createGain()
    node.gain.value=value
    return node
  }
  const smooth=(param,value,time=.012)=>param.setTargetAtTime(value,context.currentTime,time)
  const envelope=nodeGain(0),input=nodeGain(1),master=nodeGain(0),mono=nodeGain(1)
  mono.connect(envelope)
  envelope.connect(input)
  const lfo=context.createOscillator(), depth=nodeGain(0)
  lfo.frequency.value=5.4
  lfo.connect(depth)
  lfo.start()
  const voices=[1,3,5,.5].map(multiple=>{
    const osc=context.createOscillator(),level=nodeGain(0)
    if(multiple===.5)osc.type='sawtooth'
    depth.connect(osc.detune)
    osc.connect(level).connect(mono)
    osc.start()
    return {osc,level,multiple}
  })
  const clean=nodeGain(1),pre=nodeGain(1),saturated=nodeGain(0)
  const shape=context.createWaveShaper()
  shape.curve=Float32Array.from({length:4097},(_,i)=>Math.tanh(i/2048-1))
  shape.oversample='2x'
  const filter=context.createBiquadFilter()
  filter.type='lowpass'
  filter.Q.value=-3
  const presence=context.createBiquadFilter()
  presence.type='peaking'
  presence.frequency.value=2850
  presence.Q.value=.85
  input.connect(clean).connect(filter)
  input.connect(pre).connect(shape).connect(saturated).connect(filter)
  // Feed the motor into the signal before clipping so it breaks up the
  // note rather than adding an independent background hum.
  const mains=context.createOscillator(), ripple=nodeGain(0), flutter=nodeGain(0)
  mains.frequency.value=50
  mains.setPeriodicWave(context.createPeriodicWave(new Float32Array(4),Float32Array.of(0,1,.64,.25)))
  mains.connect(ripple).connect(input.gain)
  mains.connect(flutter)
  mains.start()
  const noise=context.createBufferSource()
  noise.buffer=context.createBuffer(1,context.sampleRate*2,context.sampleRate)
  const data=noise.buffer.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  noise.loop=true
  const jitter=context.createBiquadFilter(), drift=nodeGain(0)
  jitter.frequency.value=83
  noise.connect(jitter).connect(drift)
  for(const {osc} of voices){
    flutter.connect(osc.detune)
    drift.connect(osc.detune)
  }
  noise.start()

  // A parallel, overdriven resonator. The short feedback path and fixed
  // resonances mimic a ringing housing while the played pitch slides.
  const send=nodeGain(0), rasp=nodeGain(0), buzz=nodeGain(0)
  const comb=context.createDelay(.02), regen=nodeGain(.59)
  comb.delayTime.value=.0037
  const band=context.createBiquadFilter()
  band.type='bandpass'
  band.frequency.value=1860
  band.Q.value=.72
  input.connect(send)
  noise.connect(rasp).connect(envelope)
  send.connect(band)
  band.connect(comb).connect(regen).connect(band)
  const crunch=context.createWaveShaper(), boost=nodeGain(1)
  crunch.curve=Float32Array.from({length:4097},(_,i)=>{
    const x=i/2048-1
    return Math.tanh((x>0?6:3.5)*x)
  })
  crunch.oversample='4x'
  band.connect(boost).connect(crunch)
  const cabinet=context.createBiquadFilter()
  cabinet.type='highpass'
  cabinet.frequency.value=240
  crunch.connect(cabinet)
  let section=cabinet
  for(const [frequency,q,db] of [[1120,4,4],[2890,3,8],[4380,5,6]]){
    const peak=context.createBiquadFilter()
    peak.type='peaking'
    peak.frequency.value=frequency
    peak.Q.value=q
    peak.gain.value=db
    section.connect(peak)
    section=peak
  }
  section.connect(buzz).connect(filter)
  filter.connect(presence)
  const gate=nodeGain(0),trim=nodeGain(1)
  presence.connect(gate).connect(trim).connect(master)
  // Keep some motor growl below the cabinet peaks, even on the upper rings.
  const body=context.createBiquadFilter(), bodyMix=nodeGain(0)
  body.type='lowpass'
  body.frequency.value=720
  body.Q.value=1
  voices[3].level.connect(body).connect(bodyMix).connect(gate)
  const delay=context.createDelay(1), feedback=nodeGain(.31), echoes=nodeGain(0)
  delay.delayTime.value=.235
  trim.connect(delay).connect(feedback).connect(delay)
  delay.connect(echoes).connect(master)
  const room=context.createConvolver(), wet=nodeGain(0)
  room.buffer=roomImpulse(context)
  trim.connect(room).connect(wet).connect(master)
  const analyser=context.createAnalyser()
  analyser.fftSize=2048
  master.connect(analyser).connect(context.destination)
  let playing=false,lastHz=0
  let bank=[],layout=null,shaftSpeed=0
  function mount(next){
    if(layout===next)return
    layout=next
    for(const {osc,level} of bank){
      level.disconnect()
      depth.disconnect(osc.detune)
      drift.disconnect(osc.detune)
      flutter.disconnect(osc.detune)
      osc.stop()
    }
    bank=[]
    shaftSpeed=0
    mono.gain.value=layout?0:1
    configure()
  }
  function prepareBank(){
    if(!layout||bank.length)return
    bank=layout.map(track=>{
      const osc=context.createOscillator(),level=nodeGain(0)
      osc.frequency.value=0
      osc.setPeriodicWave(opticalWave(context,track))
      for(const mod of [depth,drift,flutter])mod.connect(osc.detune)
      osc.connect(level).connect(envelope)
      return {osc,level,weight:0}
    })
    const now=context.currentTime
    for(const v of bank)v.osc.start(now)
  }
  function chords(weights,rpm,volume){
    const intensity=Math.max(0,...weights)
    const active=intensity>0&&rpm>0
    if(active){
      prepareBank()
      const norm=Math.max(1,weights.reduce((s,w)=>s+w/intensity,0))
      bank.forEach((voice,i)=>{
        const {osc,level}=voice
        if(!shaftSpeed)osc.frequency.setValueAtTime(rpm/60,context.currentTime)
        else if(shaftSpeed!==rpm)smooth(osc.frequency,rpm/60,Math.max(.001,tone.glide/3000))
        const w=weights[i]/(norm*intensity)
        if(w!==voice.weight)smooth(level.gain,1.75*w,.004)
        voice.weight=w
      })
      shaftSpeed=rpm
    }
    if(!rpm)shaftSpeed=0
    if(active!==playing)smooth(envelope.gain,active?1:0,active ? .003 : .006)
    playing=active
    pickup(active?intensity:0)
    smooth(master.gain,volume*.2)
  }
  function waveform(duty){
    const real=new Float32Array(65),imag=new Float32Array(65)
    for(let k=1;k<65;k++)real[k]=2*Math.sin(Math.PI*k*duty)/(Math.PI*k)
    voices[0].osc.setPeriodicWave(context.createPeriodicWave(real,imag))
  }
  function configure(){
    const h=tone.harmonics/100,d=tone.drive/100
    const m=tone.metal/100, motor=tone.motor/100
    smooth(voices[0].level.gain,1-.48*h)
    smooth(voices[1].level.gain,.55*h)
    smooth(voices[2].level.gain,.47*h)
    smooth(voices[3].level.gain,motor*.51)
    smooth(bodyMix.gain,layout?0:1.5*m)
    smooth(ripple.gain,motor*.63)
    smooth(flutter.gain,motor*95)
    smooth(drift.gain,motor*390)
    smooth(rasp.gain,motor*.14)
    smooth(send.gain,m)
    smooth(boost.gain,.2+2.8*d*d)
    smooth(buzz.gain,m*.39)
    // Compensate the added parallel path before the delay and reverb sends.
    smooth(trim.gain,1-.29*m)
    smooth(depth.gain,tone.vibrato*.45)
    smooth(clean.gain,(1-d)*(1-.3*m))
    smooth(pre.gain,1+12*d*d)
    smooth(saturated.gain,.76*d*(1-.32*m))
    smooth(filter.frequency,Math.min(context.sampleRate*.45,600*32**(tone.brightness/100)))
    smooth(presence.gain,5*h*(1-.7*m))
    smooth(echoes.gain,tone.echo*.006)
    smooth(wet.gain,tone.room*.009)
  }
  function pickup(amount){
    smooth(gate.gain,amount,.009)
  }
  function play(hz,active,amount,volume){
    if(active&&(!playing||hz!==lastHz)){
      for(const {osc,multiple} of voices){
        const p=osc.frequency
        if(!playing)p.setValueAtTime(hz*multiple,context.currentTime)
        else smooth(p,hz*multiple,Math.max(.001,tone.glide/3000))
      }
      lastHz=hz
    }
    if(active!==playing)smooth(envelope.gain,active?1:0,active ? .003 : .006)
    playing=active
    pickup(active?amount:0)
    smooth(master.gain,volume*.20)
  }
  configure()
  return {waveform,configure,play,pickup,analyser,mount,chords,prepareBank}
}
