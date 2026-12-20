'use strict'
const $=id=>document.getElementById(id)
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
// Front elevation. The optical disk sits just behind the stationary grille.
$('fan').innerHTML=`<defs>
<linearGradient id="fanChrome" x2=".84" y2=".6">
<stop stop-color="#333"/><stop offset=".12" stop-color="#fff"/><stop offset=".23" stop-color="#686661"/><stop offset=".39" stop-color="#faf8eb"/><stop offset=".58" stop-color="#626467"/><stop offset=".69" stop-color="#fff"/><stop offset=".78" stop-color="#777"/><stop offset="1" stop-color="#ddd"/></linearGradient>
<linearGradient id="ivory"><stop stop-color="#9c947c"/><stop offset=".16" stop-color="#fffce5"/><stop offset=".69" stop-color="#ebe5cd"/><stop offset="1" stop-color="#a49e88"/></linearGradient>
<linearGradient id="blue" x2=".9" y2=".25"><stop stop-color="#04203c"/><stop offset=".5" stop-color="#245882"/><stop offset="1" stop-color="#042344"/></linearGradient>
</defs>
<ellipse cy="386" rx="172" ry="10" opacity=".16"/>
<g stroke="#272626" stroke-width="2" stroke-linejoin="round">
<path fill="#252525" d="M-152 361H152V383H-152Z"/>
<path fill="url(#ivory)" d="M-151 370H151V387H-151Z"/>
<path fill="url(#ivory)" d="M-115 298H115L152 369H-152Z"/>
<path fill="url(#blue)" d="M-109 300H109L143 365H-143Z"/>
<path fill="url(#fanChrome)" d="M-152 369H152V381H-152Z"/>
<rect x="-34" y="369" width="68" height="12" fill="#222"/>
<rect x="-31" y="370" width="11" height="10" fill="#ef4623" stroke="none"/>
<text x="-15" y="378.5" font-size="10" font-weight="900" stroke="none" fill="white">TOSHIBA</text>
<rect x="-37" y="302" width="74" height="26" rx="10" fill="url(#fanChrome)"/>
<path fill="url(#ivory)" d="M-23 184H23L30 313Q30 322 21 322H-21Q-30 322 -30 313Z"/>
<g transform="translate(0 275)">
  <path d="M46 4C87 52 98 -48 62 -83" fill="none" stroke="#121216" stroke-width="6"/>
  <rect x="-32" y="-19" width="76" height="38" rx="5" fill="#171722"/>
  <path d="M-29 -14H33M-29 14H33" stroke="#888697" stroke-width="1" stroke-dasharray="3 2"/>
  <rect x="-21" y="-9" width="27" height="18" fill="#090a0d" stroke="url(#fanChrome)" rx="3"/>
  <path d="M-13 -9V9" stroke="url(#fanChrome)" stroke-width="4"/>
  <rect x="13" y="-29" width="56" height="58" rx="6" fill="#21212d" stroke="url(#fanChrome)"/>
  <circle cx="41" r="24" fill="#121219" stroke="#06060b"/>
  ${repeat(21,i=>`<path transform="rotate(${i*13-130} 41 0)" d="M41 -26v${i%5?3:5}" stroke="#ffeabe" stroke-width="1.5"/>`)}
  <g id="knob">
    <circle cx="41" r="19" fill="url(#fanChrome)" stroke-dasharray="2 1"/>
    <circle cx="41" r="15" fill="#171721"/>
    <path d="M41 -18V-5" stroke="#ff713e" stroke-width="4"/>
    <circle cx="41" r="3" fill="#cebfab" stroke="none"/>
  </g>
</g>
<rect x="-114" y="332" width="111" height="26" rx="4" fill="url(#fanChrome)"/>
${repeat(4,i=>`<g transform="translate(${-106+i*25} 328)"><rect width="19" height="25" rx="3" fill="#eae5cc"/><rect class="switch" width="19" height="17" rx="3" fill="#171e2a"/></g>`)}
<ellipse cx="76" cy="346" rx="29" ry="13" fill="url(#fanChrome)"/>
<rect x="59" y="323" width="34" height="23" rx="5" fill="url(#fanChrome)"/>
<ellipse cx="76" cy="324" rx="17" ry="6" fill="#173454"/>
<path d="M76 324l10 -4" stroke="white"/>
<circle r="234" fill="none" stroke-width="10"/><circle r="234" fill="none" stroke="url(#fanChrome)" stroke-width="7"/>
${repeat(80,i=>`<path transform="rotate(${4.5*i})" d="M0 -211L4 -233" stroke="#414142" stroke-width="3"/>`)}
</g>`
// Overlay wires are kept separate so only the cutouts rotate.
const grille=$('fan').cloneNode(false)
grille.removeAttribute('id')
grille.style='position:absolute;inset:0;width:100%;height:100%'
grille.innerHTML=repeat(80,i=>`<g transform="rotate(${4.5*i})"><path d="M0 -52L0 -190L4 -232" stroke="#413d36" stroke-width="1.7" opacity=".63" fill="none"/><path d="M-.5 -52L-.5 -190L3.5 -232" stroke="#fffef2" stroke-width=".85" fill="none"/></g>`)+
'<circle r="59" fill="none" stroke="url(#fanChrome)" stroke-width="6"/>'
$('cap').before(grille)
let design=designs.dwg,uniform=new Set()
const designId=()=>Object.keys(designs).find(key=>designs[key]===design)
function localTemplates(){
  $('quick').replaceChildren(...Object.keys(designs).map(id=>new Option(t(id),id)))
  $('quick').value=designId()
  $('originalSize').textContent=t(harmony()?'defaultSize':'original')
  illuminate()
}
let holes=design.holes.slice(),rings=[],gear=2,rpm=654,ring=-1,held=null,ctx,engine
let light=1
const presets=[0,520,654,820]
const duty=()=>+$('width').value/100
function renderMode(){
  const custom=rings.length!==design.holes.length || rings.some((r,i)=>r.periods!==(design.periods||design.holes)[i]) || Math.abs(duty()-(design.duty||1/3))>1e-8
  $('mode').textContent=t(designId())+(custom?' · '+t('custom'):'')
}
function rebuild(){
  rings=tracks(holes.slice(0,+$('count').value),duty(),design,uniform)
  document.body.classList.toggle('harmony',harmony())
  for(const id of ['chordDeck','slotNote','drawNote'])$(id).hidden=!harmony()
  $('quick').value=designId()
  $('originalSize').textContent=t(harmony()?'defaultSize':'original')
  $('rings').querySelectorAll('label').forEach((label,i)=>{
    const r=rings[i],special=r.n!==r.periods
    label.classList.toggle('longSlot',special)
    label.title=special?'P ≈ '+(+r.periods.toFixed(3)):''
  })
  $('rotor').innerHTML=contour(rings,20,.2)
  const svg=$('rotor').firstChild
  // Punch the holes through one opaque rotating plate above the stationary lamp.
  const plate=svg.querySelector('path')
  plate.setAttribute('fill-rule','evenodd')
  plate.setAttribute('d','M20 0A20 20 0 1 1 -20 0A20 20 0 1 1 20 0Z'+plate.getAttribute('d'))
  svg.firstChild.remove()
  svg.setAttribute('stroke','none')
  svg.firstChild.remove()
  svg.insertAdjacentHTML('beforeend','<circle id="writeRing" fill="none" stroke="#6ddfff" opacity="0"/><circle id="focus" fill="none" stroke="#ff491c" opacity="0"/>')
  $('total').value=rings.length
  $('ratio').value=+($('width').valueAsNumber.toFixed(1))
  if(harmony()){
    $('rotor').insertAdjacentHTML('afterbegin','<svg id="lampRow" viewBox="-20 -20 40 40" aria-hidden="true"></svg>')
    restoreLED()
  }else $('ledGlow').replaceChildren()
  engine?.mount(harmony()?rings:null)
  warmChordAudio()
  renderMode()
  sense(-1)
  engine?.waveform(duty())
  tuneOptions()
}
function fields(){
  while(holes.length<+$('count').value)holes.push(defaultHoles(design,holes.length))
  for(const b of document.querySelectorAll('[data-count]'))b.setAttribute('aria-pressed',b.dataset.count===$('count').value)
  $('rings').innerHTML=repeat(+$('count').value,i=>`<label>${String(i+1).padStart(2,'0')}<input type="number" min="1" max="${MAX_HOLES}" required value="${holes[i]}"></label>`)
  $('rings').querySelectorAll('input').forEach((el,i)=>{
    el.oninput=()=>{if(el.validity.valid){holes[i]=+el.value;uniform.delete(i);rebuild()}}
    el.onchange=()=>el.value=holes[i]
  })
  rebuild()
}
function paint(el){
  el.style.setProperty('--fill',100*(el.value-el.min)/(+(el.max||100)-el.min)+'%')
}
function slider(id,fn){
  const el=$(id)
  el.oninput=()=>{paint(el);fn()}
  paint(el)
}
slider('count',fields)
slider('width',rebuild)
for(const b of document.querySelectorAll('[data-count]'))b.onclick=()=>{
  $('count').value=b.dataset.count
  $('count').oninput()
}
$('target').oninput=showTuning
$('destination').onchange=showTuning
$('applyHoles').onclick=()=>applyTuning(false)
$('applyPitch').onclick=()=>applyTuning(true)
setupEffects()
setupChords()
function resetDesign(){
  stop()
  holes=design.holes.slice()
  uniform=new Set()
  chord='C';lit=[]
  $('count').value=holes.length
  $('width').value=design.duty?100*design.duty:$('width').defaultValue
  for(const id of ['count','width'])paint($(id))
  fields()
}
$('reset').onclick=resetDesign
const drafts=new Map()
$('quick').onchange=()=>{$($('quick').value).click();$('quick').blur()}
for(const [id,next] of Object.entries(designs))$(id).onclick=()=>{
  if(next===design)return
  stop()
  drafts.set(design,{holes,chord,lit,uniform,count:$('count').value,width:$('width').value,radius:$('radius').value,bore:$('bore').value,
    addMounts:$('addMounts').checked,distance:$('distance').value,diameter:$('diameter').value})
  design=next
  for(const key of Object.keys(designs))$(key).setAttribute('aria-pressed',key===id)
  const draft=drafts.get(next)
  if(draft){
    holes=draft.holes
    chord=draft.chord
    lit=draft.lit
    uniform=draft.uniform
    for(const key of ['count','width','radius','bore','distance','diameter'])$(key).value=draft[key]
    $('addMounts').checked=draft.addMounts
    paint($('count'))
    paint($('width'))
    fields()
  }else{
    $('addMounts').checked=false
    for(const id of ['distance','diameter'])$(id).value=$(id).defaultValue
    $('radius').value=design.radius
    $('bore').value=design.bore
    resetDesign()
  }
}
// Warm the audio device and optical waves after a user chooses a disc.
let warmTimer
function warmChordAudio(){
  clearTimeout(warmTimer)
  if(!harmony() || (!ctx && !navigator.userActivation?.hasBeenActive))return
  warmTimer=setTimeout(()=>{
    if(!harmony())return
    if(!ctx)audio()
    engine.prepareBank()
  },80)
}
function audio(){
  if(!ctx){
    ctx=new AudioContext()
    engine=createEngine(ctx)
    engine.mount(harmony()?rings:null)
    engine.waveform(duty())
  }
  if(ctx.state==='suspended')ctx.resume()
}
function sound(){
  if(harmony()){harmonySound();return}
  $('freqLabel').textContent='FREQUENCY'
  $('freq').classList.remove('multi')
  const f=ring<0?0:rings[ring].n*rpm/60
  $('freq').value=f.toFixed(1)
  $('note').value=f?noteName(f):'--'
  $('track').textContent='RING '+(ring<0?'--':String(ring+1).padStart(2,'0'))
  $('level').value=$('volume').value
  displayLight()
  engine?.play(f,held!==null&&f>0,light,+$('volume').value/100)
}
function displayLight(){
  const idle=ring<0&&audition===null
  const percent=idle?0:Math.round(100*light)
  $('strength').value=idle?'--':percent+'%'
  $('lightBar').style.width=percent+'%'
  $('pick').style.setProperty('--glow',percent/10+'px')
}
function sense(i){
  ring=i
  const r=rings[i],focus=$('focus')
  focus.setAttribute('opacity',r?'.58':'0')
  if(r){
    focus.setAttribute('r',(r.inner+r.outer)/2)
    focus.setAttribute('stroke-width',r.outer-r.inner)
  }
  sound()
}
let displayTimer
function speed(show=false){
  rpm=gear?presets[gear]*+$('volt').value/200:0
  $('rpm').value=Math.round(rpm)
  tuneOptions()
  $('volts').value=+$('volt').value
  $('knob').setAttribute('transform',`rotate(${($('volt').value-200)*3.25} 41 0)`)
  $('readout').value=$('volts').value+' V'
  if(show){
    $('readout').classList.add('visible')
    clearTimeout(displayTimer)
    displayTimer=setTimeout(()=>$('readout').classList.remove('visible'),1100)
  }
  document.querySelectorAll('#keys button').forEach((b,i)=>{
    b.classList.toggle('active',gear===i)
    b.setAttribute('aria-pressed',gear===i)
    document.querySelectorAll('.switch')[i].setAttribute('fill',gear===i?'#fb542d':'#171e2a')
  })
  sound()
}
slider('volume',sound)
slider('volt',()=>speed(true))
document.querySelectorAll('#keys button').forEach((b,i)=>b.onclick=()=>{gear=i;speed()})
window.onkeydown=e=>{
  if(e.target.matches('input,select')||document.querySelector('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey)return
  if(/^[0-3]$/.test(e.key)){gear=+e.key;speed()}
}
const stage=$('stage')
$('lighting').onclick=()=>{
  const night=document.body.classList.toggle('night')
  $('lighting').setAttribute('aria-pressed',night)
  $('lighting').querySelector('span').textContent=night?t('dark'):t('bright')
  if(held===null)park()
  else sound()
}
let drag=null
$('dial').onpointerdown=e=>{
  if(e.button!==0||drag)return
  drag={id:e.pointerId,y:e.clientY,volts:+$('volt').value}
  $('dial').setPointerCapture(e.pointerId)
  speed(true)
}
$('dial').onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  $('volt').value=drag.volts+(drag.y-e.clientY)*.4
  $('volt').oninput()
}
$('dial').onlostpointercapture=()=>{drag=null}
stage.addEventListener('wheel',e=>{
  if(e.ctrlKey||!e.deltaY)return
  e.preventDefault()
  $('volt').value=+$('volt').value-Math.sign(e.deltaY)*(e.shiftKey ? .1 : 2)
  $('volt').oninput()
},{passive:false})
function place(x,y){
  $('pick').style.left=x+'px'
  $('pick').style.top=y+'px'
  const s=matchMedia('(max-width:900px)').matches ? .7 : 1
  const a=x+48*s,b=y+72*s
  $('lead').setAttribute('d',`M${a} ${b} C${a+62} ${b+90} ${stage.clientWidth*.66} ${stage.clientHeight*.83} ${stage.clientWidth*.9} ${stage.clientHeight+10}`)
}
function park(){
  place(stage.clientWidth*.82,stage.clientHeight*.632)
  sense(-1)
}
function move(e){
  if(held!==null&&held!==e.pointerId)return
  if(e.target.closest('#lighting,#dial')){
    if(held===null)park()
    return
  }
  const box=stage.getBoundingClientRect(),disk=$('machine').getBoundingClientRect()
  place(e.clientX-box.left,e.clientY-box.top)
  const r=Math.hypot(e.clientX-disk.left-disk.width/2,e.clientY-disk.top-disk.height*245/656)*20/(disk.width*.355)
  const i=r<rings[0].inner||r>rings.at(-1).outer?-1:Math.floor((r-rings[0].inner)/rings[0].pitch)
  if(harmony()){
    pickRadius=r
    pickAngle=Math.atan2(e.clientY-disk.top-disk.height*245/656,e.clientX-disk.left-disk.width/2)
    if(i!==ring)sense(i)
    else if(i>=0)sound()
    return
  }
  // Match the fixed bulb, measured in disc radii for consistent touch and mouse response.
  const distance=Math.hypot(e.clientX-disk.left-disk.width*.735,
    e.clientY-disk.top-disk.height*.107)/(disk.width*.355)
  light=document.body.classList.contains('night') ? .09+.91/(1+1.65*distance**2) : 1
  if(i!==ring)sense(i)
  else if(i>=0){
    displayLight()
    if(held!==null&&rpm)engine.pickup(light)
  }
}
function stop(){
  chordHolds.clear()
  if(audition!==null){audition=null;illuminate()}
  held=null
  $('pick').classList.remove('on')
  park()
}
stage.onpointermove=move
stage.onpointerdown=e=>{
  if(e.button!==0||held!==null||e.target.closest('#lighting,#dial'))return
  audio()
  held=e.pointerId
  stage.setPointerCapture(held)
  $('pick').classList.add('on')
  move(e)
  sound()
}
stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=e=>{
  if(held!==e.pointerId)return
  held=null
  $('pick').classList.remove('on')
  if(e.pointerType!=='mouse'||!stage.matches(':hover'))park()
  else sound()
}
stage.onpointerleave=()=>{if(held===null)park()}
window.onblur=stop
document.onvisibilitychange=stop
new ResizeObserver(stop).observe(stage)
fields()
speed()
const pen=$('wave').getContext('2d'),samples=new Float32Array(2048)
let last=0,angle=0
function frame(time){
  angle=(angle+Math.min(60,time-last)*rpm*.00003)%360
  last=time
  $('rotor').lastChild.style.transform='rotate('+angle+'deg)'
  engine?.analyser.getFloatTimeDomainData(samples)
  pen.clearRect(0,0,660,126)
  pen.strokeStyle='#caff90'
  pen.lineWidth=3
  pen.beginPath()
  for(let x=0;x<660;x++)pen.lineTo(x,63-samples[x]*220)
  pen.stroke()
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
const panels={play:'controls',edit:'design',tune:'tuner',fx:'effects'}
for(const id of Object.keys(panels))$(id).onclick=()=>{
  for(const [tab,panel] of Object.entries(panels)){
    $(panel).hidden=tab!==id
    $(tab).classList.toggle('selected',id===tab)
    $(tab).setAttribute('aria-pressed',id===tab)
  }
  highlightDestination()
}
$('help').onclick=()=>{stop();$('guide').showModal()}
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
function preview(){
  const R=+$('radius').value,D=+$('bore').value
  const enabled=$('addMounts').checked
  const distance=+$('distance').value,diameter=+$('diameter').value
  $('mountSizes').hidden=$('mountSizes').disabled=!enabled
  const maxBore=rings[0].inner*R/10
  const boreError=D>=maxBore?t('maxBore',fmt(maxBore)):''
  const conflict=enabled?mountError(distance,diameter,D,maxBore/2):''
  $('bore').setCustomValidity(boreError)
  $('distance').setCustomValidity(conflict)
  const baseValid=$('radius').validity.valid&&$('bore').validity.valid
  const valid=$('sizes').checkValidity()
  const mounts=valid&&enabled?mountPattern(distance,diameter):[]
  $('preview').innerHTML=baseValid?contour(rings,R,D,mounts):''
  $('detail').hidden=!mounts.length
  if(mounts.length){
    // The dashed construction circle only appears in the enlarged preview.
    const size=(distance+diameter/2)*1.3
    $('detail').innerHTML=`<svg viewBox="${-size} ${-size} ${2*size} ${2*size}" fill="none" stroke="currentColor" stroke-width="${size*.017}">
      <circle r="${distance}" stroke-dasharray="${size*.06}" opacity=".4"/>
      <circle r="${D/2}"/>
      ${mounts.map(({x,y,r})=>`<circle cx="${x}" cy="${-y}" r="${r}" stroke="var(--red)"/>`).join('')}
    </svg><small>${t('detail')}</small>`
  }
  for(const button of $('sizes').querySelectorAll('.black'))button.disabled=!valid
  $('summary').classList.toggle('error',!valid)
  $('summary').textContent=valid?
    t('summary',fmt(R*2),rings.length,rings.reduce((a,r)=>a+r.n,0))+(enabled?' · '+t('extra'):''):
    (!baseValid?boreError||t('badSize'):conflict||t('minimum'))
  return valid?{R,D,mounts}:null
}
$('export').onclick=()=>{stop();preview();$('drawing').showModal()}
$('sizes').oninput=preview
$('originalSize').onclick=()=>{
  $('radius').value=design.radius
  $('bore').value=design.bore
  preview()
}
$('sizes').onsubmit=e=>{
  e.preventDefault()
  const drawing=preview()
  if(!drawing)return
  const {R,D,mounts}=drawing
  const ext=e.submitter?.value||'dxf'
  const data=ext==='svg'?contour(rings,R,D,mounts):dxf(rings,R,D,mounts)
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([data],{type:ext==='svg'?'image/svg+xml':'application/dxf'}))
  const mounting=mounts.length?`-3x${+$('diameter').value}-at${+$('distance').value}`:''
  link.download=`FanHarp-${harmony()?designId():design===designs.book?'Wada':'Custom'}-R${R}-D${D}-${rings.length}rings${mounting}.${ext}`
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}

// Language is a display preference, independent of the instrument settings.
$('language').onchange=()=>{
  localize($('language').value)
  try{localStorage.setItem('fanHarp.locale',$('language').value)}catch{}
}
let initialLanguage='zh-CN'
try{initialLanguage=localStorage.getItem('fanHarp.locale')||initialLanguage}catch{}
localize(initialLanguage)

let noticeTimer
$('resetAll').onclick=()=>{
  stop()
  drag=null
  if(ctx){
    ctx.close()
    ctx=engine=null
    samples.fill(0)
  }
  clearTimeout(displayTimer)
  $('readout').classList.remove('visible')
  if(!document.body.classList.contains('night'))$('lighting').click()
  $('sizes').reset()
  $('mountSizes').disabled=$('mountSizes').hidden=true
  for(const id of ['bore','distance'])$(id).setCustomValidity('')
  drafts.clear()
  design=designs.dwg
  for(const id of Object.keys(designs))$(id).setAttribute('aria-pressed',id==='dwg')
  gear=2
  angle=0
  light=1
  for(const id of ['volume','volt']){
    $(id).value=$(id).defaultValue
    paint($(id))
  }
  $('target').value=$('target').defaultValue
  $('destination').value='0'
  $('tonePreset').selectedIndex=0
  $('restoreTone').click()
  resetDesign()
  speed()
  $('play').click()
  $('notice').textContent=t('done')
  clearTimeout(noticeTimer)
  noticeTimer=setTimeout(()=>$('notice').textContent='',2000)
}
