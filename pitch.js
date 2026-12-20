'use strict'
const MAX_HOLES=192
const majorSteps=[2,4,5,7,9,10,11,12]
const justRatios=[9/8,5/4,4/3,3/2,5/3,16/9,15/8,2]

function defaultHoles(design,i){
  if(i<design.holes.length)return design.holes[i]
  const base=design.holes[7]*2**(Math.floor(i/8)-1)
  const ratio=design===designs.book?justRatios[i%8]:2**(majorSteps[i%8]/12)
  return Math.round(base*ratio)
}
function pitchHz(input){
  const s=input.trim().replace('♯','#').replace('♭','b').replace(',','.')
  const number=s.match(/^(\d+(?:\.\d*)?|\.\d+)\s*(?:hz)?$/i)
  if(number)return Number(number[1])
  const note=s.match(/^([A-G])([#b]?)(-?\d)$/i)
  if(!note)return NaN
  const natural={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[note[1].toUpperCase()]
  const delta=note[2]==='#'?1:note[2]?-1:0
  const midi=(1+Number(note[3]))*12+natural+delta
  return 440*2**((midi-69)/12)
}
function noteName(f){
  const midi=Math.round(69+12*Math.log2(f/440))
  return 'C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' ')[(midi%12+12)%12]+(Math.floor(midi/12)-1)
}
function solvePitch(hz,rpm,baseRpm){
  if(!(hz>0 && hz<=24000))return {error:t('badNote')}
  if(!rpm)return {error:t('stopped')}
  const ideal=hz*60/rpm
  // Geometric midpoint chooses the smaller error in cents.
  const lower=Math.floor(ideal)
  const n=Math.max(1,ideal>Math.sqrt(lower*(lower+1))?lower+1:lower)
  if(n>MAX_HOLES||ideal<.5)return {ideal,error:t('range')}
  const actual=n*rpm/60
  const voltage=Math.round(hz*60*2000/(n*baseRpm))/10
  return {ideal,n,actual,cents:1200*Math.log2(actual/hz),voltage}
}

function tuneOptions(){
  const select=$('destination')
  const selected=Math.min(+select.value,rings.length-1)
  select.replaceChildren(...rings.map(({n,periods},i)=>new Option(
    t('ringOption',i+1,n)+(periods!==n?' · P ≈ '+(+periods.toFixed(3))+' ✦':rpm?'　'+(n*rpm/60).toFixed(2)+' Hz':''),i)))
  select.value=selected
  showTuning()
}
function highlightDestination(){
  const track=rings[+$('destination').value]
  const marker=$('writeRing')
  marker.setAttribute('opacity',$('tuner').hidden?'0':'.56')
  marker.setAttribute('r',(track.inner+track.outer)/2)
  marker.setAttribute('stroke-width',track.outer-track.inner)
}
function showTuning(){
  highlightDestination()
  const hz=pitchHz($('target').value)
  const {error,n,ideal,actual,cents,voltage}=solvePitch(hz,rpm,presets[gear])
  const canTune=!error && voltage>=160 && voltage<=240
  $('tuneRpm').textContent=+rpm.toFixed(2)+' RPM'
  $('goal').textContent=hz>0&&hz<=24000?hz.toFixed(2)+' Hz':''
  $('best').value=error?'--':n
  $('actual').textContent=error?'':actual.toFixed(2)+' Hz'
  $('ideal').textContent=ideal?t('ideal',ideal.toFixed(2)):''
  $('offset').value=error?'':(cents>0?'+':'')+cents.toFixed(1)+' '+t('cents')
  $('applyHoles').disabled=!!error
  $('applyPitch').disabled=!canTune
  $('applyPitch').textContent=canTune?t('adjustTo',voltage.toFixed(1)):t('adjust')
  $('tuneStatus').textContent=error||(canTune?t('allRings'):t('voltageRange'))
}
function applyTuning(adjust){
  const i=+$('destination').value
  const {n,voltage,error}=solvePitch(pitchHz($('target').value),rpm,presets[gear])
  if(error)return
  holes[i]=n
  if(design.periods)uniform.add(i)
  fields()
  if(adjust){
    $('volt').value=voltage
    $('volt').oninput()
  }
  $('tuneStatus').textContent=t('applied',i+1,n,(rpm*n/60).toFixed(2))
}
