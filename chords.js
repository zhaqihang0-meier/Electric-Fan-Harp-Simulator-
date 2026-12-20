'use strict'
// Relative chord shapes, with G on the innermost lane. Fold inversions
// into a lower octave when the player shortens the disc.
const voicings={C:[5,9,12],G:[0,4,7],F:[10,14,17],Am:[2,5,9],Em:[9,12,16]}
const shortcuts=['KeyZ','KeyX','KeyC','KeyV','KeyB']
const chordHolds=new Map()
const ledAngle=-Math.PI*.29
const laneId=i=>String(i+1).padStart(2,'0')
let chord='C',lit=[],audition=null,pickRadius=-1,pickAngle=0
const harmony=()=>!!design.periods
function shapeOf(name){
  const shape=voicings[name].map(i=>i>=rings.length&&i>=12?i-12:i)
  return shape.every(i=>i<rings.length)?shape.sort((a,b)=>a-b):[]
}
function chooseChord(name){
  if(!shapeOf(name).length)return
  chord=name
  lit=shapeOf(name)
  illuminate()
  sound()
}
function restoreLED(){
  if(!harmony())return
  if(chord){
    lit=shapeOf(chord)
    if(!lit.length){chord='';lit=[0]}
  }else lit=lit.filter(i=>i<rings.length)
  $('ledKeys').innerHTML=rings.map((_,i)=>`<button type="button" data-lane="${i}">${laneId(i)}</button>`).join('')
  $('ledKeys').style.setProperty('--lanes',rings.length)
  illuminate()
}
function illuminate(){
  if(!harmony())return
  const on=new Set(lit)
  const deck=$('chordDeck')
  deck.classList.toggle('sounding',audition!==null)
  $('selectedLED').textContent=(chord||t('custom'))+'  ·  '+(lit.length>6? t('rings',lit.length):lit.map(laneId).join(' + ')||'—')
  for(const b of deck.querySelectorAll('[data-shape]')){
    b.disabled=!shapeOf(b.dataset.shape).length
    b.setAttribute('aria-pressed',chord===b.dataset.shape)
  }
  $('strum').disabled=!lit.length
  $('strum').setAttribute('aria-pressed',audition!==null)
  for(const b of $('ledKeys').children){
    const i=+b.dataset.lane
    b.setAttribute('aria-pressed',on.has(i))
    b.title=t('ringOption',i+1,rings[i].n)
    b.setAttribute('aria-label','LED '+b.title)
  }
  // A fixed radial row behind the disc. The front plate masks it as it spins.
  const axis=ledAngle*360/tau
  let lamps='<rect x="5.4" y="-.68" width="14.6" height="1.36" rx=".2" fill="#49404a"/>',bloom=''
  for(const r of rings){
    const x=(r.inner+r.outer)/2
    lamps+=`<circle cx="${x}" r="${Math.min(r.pitch*.37,.38)}" fill="#191623"/>`
  }
  for(const i of lit){
    const r=rings[i],mid=(r.inner+r.outer)/2,w=r.outer-r.inner
    lamps+=`<circle r="${mid}" stroke="url(#ledField)" stroke-width="${r.pitch*.99}" fill="none"/>
      <circle cx="${mid}" r="${w*.84}" fill="#ffffe6"/>`
    bloom+=`<circle cx="${mid}" r="${Math.min(3.2,r.pitch*3.6)}" fill="url(#halo)"/>
      <circle cx="${mid}" r="${Math.min(.24,w*.32)}" fill="#fffde0"/>`
  }
  $('lampRow').innerHTML=`<defs><linearGradient id="ledField" x1="0" x2="1">
    <stop stop-color="#95521a"/><stop offset=".58" stop-color="#ed8737"/>
    <stop offset=".91" stop-color="#ffd477"/><stop offset="1" stop-color="#fffde2"/>
    </linearGradient></defs><g transform="rotate(${axis})">${lamps}</g>`
  $('ledGlow').innerHTML=`<defs><radialGradient id="halo"><stop stop-color="#fffac0" stop-opacity=".94"/>
    <stop offset=".27" stop-color="#ffba51" stop-opacity=".53"/><stop offset="1" stop-color="#ff8417" stop-opacity="0"/>
    </radialGradient></defs><g transform="rotate(${axis})">${bloom}</g>`
  $('ledGlow').style.opacity=lit.length>6?'.56':'1'
}
function harmonySound(){
  const all=audition!==null
  const dark=document.body.classList.contains('night')
  const weights=rings.map((r,i)=>{
    if(!lit.includes(i))return 0
    if(all)return 1
    if(ring<0)return 0
    // Finite pickup aperture. Keep a dark lane silent at its centre.
    const mid=(r.inner+r.outer)/2
    const radial=Math.abs(pickRadius-mid)/r.pitch
    if(radial>=.84)return 0
    const beam=dark ? .065+.935/(1+6*(mid/20)**2*(1-Math.cos(pickAngle-ledAngle))) : 1
    return beam*Math.cos(radial*Math.PI/1.68)**2
  })
  light=Math.max(...weights)
  const heard=weights.flatMap((v,i)=>v>0?[i]:[])
  const target=all?lit:heard
  const previous=$('ledKeys').querySelector('.sensed')
  const current=all?null:$('ledKeys').children[ring]
  if(previous!==current){
    previous?.classList.remove('sensed')
    current?.classList.add('sensed')
  }
  const f=i=>rings[i].periods*rpm/60
  const approximate=target.some(i=>rings[i].n!==rings[i].periods)
  $('track').textContent=all?'LED '+(lit.length<=5?lit.map(laneId).join('·'):lit.length):'RING '+(ring<0?'--':laneId(ring))
  $('freqLabel').textContent=all?'CHORD':'FREQUENCY'
  $('freq').value=rpm&&target.length?(approximate?'≈':'')+target.slice(0,3).map(i=>f(i).toFixed(1)).join(' / ')+(target.length>3?' …':''):'0.0'
  $('freq').classList.toggle('multi',target.length>1)
  $('note').value=rpm&&target.length?(all?(chord||'LED'):noteName(f(target[0]))):'--'
  $('level').value=$('volume').value
  displayLight()
  engine?.chords(all||held!==null?weights:[],rpm,+$('volume').value/100)
}
function pressChord(token,name){
  if(!harmony())return
  if(name&&!shapeOf(name).length)return
  if(name){chord=name;lit=shapeOf(name)}
  if(!lit.length)return
  audio()
  chordHolds.set(token,name)
  audition=token
  illuminate()
  sound()
}
function releaseChord(token){
  chordHolds.delete(token)
  if(audition===null||token!==audition)return
  audition=Array.from(chordHolds.keys()).at(-1)??null
  const previous=chordHolds.get(audition)
  if(previous&&shapeOf(previous).length){chord=previous;lit=shapeOf(previous)}
  illuminate()
  sound()
}
function setupChords(){
  const panel=$('chordKeys')
  for(const [i,name] of Object.keys(voicings).entries()){
    const b=document.createElement('button')
    b.dataset.shape=name
    b.innerHTML=name+'<kbd>'+shortcuts[i].slice(-1)+'</kbd>'
    panel.append(b)
  }
  panel.insertAdjacentHTML('beforeend','<button id="strum"><span data-text="strum"></span><kbd>SPACE</kbd></button>')
  for(const b of panel.children){
    b.onpointerdown=e=>{
      if(e.button!==0)return
      e.preventDefault()
      b.setPointerCapture(e.pointerId)
      pressChord(e.pointerId,b.dataset.shape)
    }
    b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>releaseChord(e.pointerId)
    b.oncontextmenu=e=>e.preventDefault()
    b.onclick=e=>{if(e.detail===0&&b.dataset.shape)chooseChord(b.dataset.shape)}
  }
  $('ledKeys').onclick=e=>{
    const b=e.target.closest('[data-lane]')
    if(!b)return
    const i=+b.dataset.lane
    chord=''
    lit=lit.includes(i)?lit.filter(j=>j!==i):[...lit,i].sort((a,b)=>a-b)
    if(!lit.length){audition=null;chordHolds.clear()}
    illuminate()
    sound()
  }
  $('clearLED').onclick=()=>{
    chord='';lit=[];audition=null;chordHolds.clear()
    illuminate();sound()
  }
  window.addEventListener('keydown',e=>{
    if(!harmony()||e.ctrlKey||e.altKey||e.metaKey||document.querySelector('dialog[open]')||e.target.matches('input[type=number],input[type=text],select'))return
    if(e.code==='Escape'){stop();return}
    const i=shortcuts.indexOf(e.code)
    if(i<0&&e.code!=='Space'&&!(e.code==='Enter'&&e.target.id==='strum'))return
    e.preventDefault()
    if(!e.repeat)pressChord(e.code,Object.keys(voicings)[i])
  })
  window.addEventListener('keyup',e=>releaseChord(e.code))
}

