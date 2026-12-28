const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const $ = (selector, root = document) => root.querySelector(selector)
const all = (selector, root) => [...root.querySelectorAll(selector)]

function choices(root, selector, select, toggle=false) {
  const buttons = all(selector, root)
  let current
  function change(n) {
    current = n === current && toggle ? -1 : n
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',i===current))
    select(current)
  }
  buttons.forEach((button,i)=>button.onclick=()=>change(i))
  change(toggle?-1:0)
}

// Pause moving illustrations whenever they leave the viewport.
function animate(root, draw) {
  let frame, last
  function tick(now) {
    const dt = Math.min(.05, (now-last)/1000 || 0)
    last=now
    draw(dt)
    frame=requestAnimationFrame(tick)
  }
  new IntersectionObserver(([entry])=>{
    cancelAnimationFrame(frame)
    if (entry.isIntersecting) {
      last=0
      frame=requestAnimationFrame(tick)
    }
  }).observe(root)
}

const windows = $('#windows')
if (windows) {
  const notes = [
    'About 730 days passed between my uncle’s idea and the launch of SkipTheDishes.',
    'Roughly 30 days separated the launch video my friend filmed from Latent’s release.',
    'Less than a day separated Skydive’s launch from the first open-source alternative.'
  ]
  choices(windows,'button',i=>{
    $('.scale span',windows).style.width = [100,100*30/730,100/730][i]+'%'
    $('output',windows).textContent=notes[i]
  })
}

const population = $('#population')
if (population) {
  const grid = $('.waffle',population)
  grid.innerHTML='<i></i>'.repeat(1000)
  const instruction = $('output',population).textContent
  const notes = [
    '3 in 1,000 people build with coding agents.',
    '185 in 1,000 use generative AI in other ways.',
    '812 in 1,000 don’t use generative AI.'
  ]
  choices(population,'button',i=>{
    grid.dataset.selected=i
    $('output',population).textContent=notes[i]||instruction
  },true)
}

const chart = $('#adoption')
if (chart) {
  const svg=$('svg',chart), range=$('input',chart)
  const points=all('tbody tr',chart).map(row=>{
    const [date,val]=[...row.cells].map(c=>c.textContent)
    const [month,year] = date.split(' ')
    const elapsed = (Number(year)-2023)*12 + 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ').indexOf(month)
    const millions=parseFloat(val)*(val.includes('billion')?1000:1)
    return {date,val,x:10+elapsed*580/47,y:213-200*millions/1200}
  })
  const line=points.map(p=>`${p.x},${p.y}`).join(' ')
  svg.innerHTML=`<defs><linearGradient id="fill" x2="0" y2="1"><stop stop-color="var(--accent)" stop-opacity=".24"/><stop offset="1" stop-color="var(--accent)" stop-opacity=".01"/></linearGradient></defs>
    ${[13,63,113,163,213].map(y=>`<path d="M10 ${y}H590" stroke="var(--line)"/>`).join('')}
    <polygon fill="url(#fill)" points="10,213 ${line} 590,213"/>
    <polyline fill="none" stroke="var(--accent)" stroke-width="3.5" points="${line}"/>
    ${points.map(p=>`<circle cx="${p.x}" cy="${p.y}" r="5" fill="var(--paper)" stroke="var(--accent)" stroke-width="2"/>`).join('')}
    <line class="guide" y2="213" stroke="var(--ink)" stroke-dasharray="4 4"/>
    <circle class="dot" r="8" fill="var(--accent)" stroke="var(--paper)" stroke-width="2"/>`
  function show(index) {
    const p=points[index]
    range.value=index
    range.setAttribute('aria-valuetext',p.date+', '+p.val+' weekly users')
    $('.stat span',chart).textContent=p.date
    $('output',chart).textContent=p.val
    $('.dot',svg).setAttribute('cx',p.x)
    $('.dot',svg).setAttribute('cy',p.y)
    const guide=$('.guide',svg)
    guide.setAttribute('x1',p.x)
    guide.setAttribute('x2',p.x)
    guide.setAttribute('y1',p.y)
  }
  range.oninput=()=>show(Number(range.value))
  svg.onpointermove=svg.onpointerdown=e=>{
    const rect=svg.getBoundingClientRect()
    const x=(e.clientX-rect.left)*600/rect.width
    show(points.reduce((best,p,i)=>Math.abs(p.x-x)<Math.abs(points[best].x-x)?i:best,0))
  }
  show(points.length-1)
}

const loop=$('#loop')
if (loop) {
  const lines=['Trying fix #1…','Oops, broke something else.\n“So sorry! Let me fix that!”','Broke it again.\n“My apologies! Trying one more time!”','Two new failures.\n“I’m so sorry! Fixing it now!”']
  let paused = false, time=0
  const control=$('button',loop)
  control.onclick=()=>{
    paused=!paused
    $('.terminal',loop).hidden=paused
    $('.setup',loop).hidden=!paused
    control.textContent=paused?'Resume loop':'Hit stop'
    $('.actions span',loop).textContent=paused?'Same agent. Four things to check.':'Stop the agent to inspect its harness.'
    time=0
  }
  if (reduced) $('.log',loop).textContent=lines[1]
  else animate(loop, dt=>{
    if(paused) return
    time+=dt
    const text=lines[Math.floor(time/2.2)%lines.length]
    if($('.log',loop).textContent!==text) $('.log',loop).textContent=text
  })
}

for(const id of ['desk','noise']){
  const area=$('#'+id)
  if (!area) continue
  const buttons=all('button:not(.reset)',area)
  let remaining
  function render(){
    remaining=buttons.filter(b=>b.getAttribute('aria-pressed')!=='true')
    const n=remaining.length
    if(id==='desk'){
      $('.meter span',area).style.width=(4-n)*25+'%'
      $('output',area).textContent=n?`${n} distraction${n===1?'':'s'} left`:'Just you and the project.'
      $('.objects div',area).classList.toggle('active',n===0)
      $('.objects div small',area).textContent=n?'Sitting quietly nearby':'Ready to start'
      buttons.forEach(b=>b.classList.remove('active'))
    }else{
      $('.cloud strong',area).style.filter=`blur(${n*.75}px)`
      $('output',area).textContent=n?`${n} thought${n===1?'':'s'} competing for attention`:'Your goal is in focus.'
    }
  }
  const reset=()=>{
    buttons.forEach(b=>b.setAttribute('aria-pressed','false'))
    render()
  }
  buttons.forEach(b=>b.onclick=()=>{
    b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')
    render()
  })
  $('.reset',area).onclick=reset
  reset()
  if(id==='desk' && !reduced) {
    let t=0, index=0
    animate(area,dt=>{
      t+=dt
      if(t<1.7 || !remaining.length) return
      t=0
      buttons.forEach(b=>b.classList.remove('active'))
      remaining[index++%remaining.length].classList.add('active')
    })
  }
}

const wall=$('#wall')
if (wall) {
  const tasks=[
    ['Open the blank document','Write three terrible sentences for the opening','Keep going for five minutes'],
    ['Put on your running shoes','Stand on the porch looking vaguely athletic','Jog to the end of the block']
  ]
  const messages=['Small enough to start.','First step done.','You’ve got momentum.','You’re already in motion.']
  const checks=$('.checks',wall), bricks=$('.bricks',wall), action=$('.action',wall)
  function update() {
    $('output',wall).textContent=checks.hidden?'Where do you even start?':messages[all(':checked',checks).length]
    action.textContent=checks.hidden?'Break it down':'Reset task'
  }
  choices(wall,'.choices button',i=>{
    checks.hidden=true
    bricks.hidden=false
    bricks.textContent=all('.choices button',wall)[i].textContent
    checks.innerHTML=tasks[i].map(t=>`<label><input type="checkbox">${t}</label>`).join('')
    update()
  })
  action.onclick=()=>{
    bricks.hidden=checks.hidden
    checks.hidden=!checks.hidden
    for(const c of all('input',checks)) c.checked=false
    update()
  }
  checks.onchange=update
}

const reward=$('#reward')
if(reward) {
  let human, paused, escaping, angle, prev, travel, time
  const action=$('.action',reward),pause=$('.reset',reward),pawn=$('.pawn',reward)
  const label=$('svg>text',reward)
  function paint(dt) {
    const seconds=paused?0:dt
    if(escaping) travel=Math.min(1,travel+seconds/2.4)
    else time+=seconds
    angle=time*1.6
    const x=124+61*Math.cos(angle),y=90+61*Math.sin(angle)
    pawn.setAttribute('transform',`translate(${x+(438-x)*travel},${y+(90-y)*travel})`)
    const points=Math.floor(angle*3/(2*Math.PI))*10
    const progress=Math.round(travel*100)
    if(prev!==points+'-'+progress){
      prev=points+'-'+progress
      $('.score',reward).innerHTML=`<span>${human?'Busywork':'Points'} <strong>${points}</strong></span><span>${human?'Real work':'Race progress'} <strong>${progress}%</strong></span>`
    }
    pause.hidden=travel===1
  }
  function reset() {
    time=travel=0
    prev=null
    paused=reduced
    escaping=false
    action.textContent=human?'Close the tab':'Break the loop'
    pause.textContent=paused?'Play':'Pause'
    paint(0)
  }
  choices(reward,'.choices button',i=>{
    human=i===1
    label.textContent=human?'Real work':'Finish line'
    const names=human?['Calendar','Folders','Note apps']:['+10','+10','+10']
    all('.boosts text',reward).forEach((t,i)=>t.textContent=names[i])
    $('path',pawn).setAttribute('d',human?'M-7-6H7V4H-7ZM-10 6H10V8H-10Z':'M-10 2H10L6 7H-6ZM-6 0H0V-9ZM2 0H7L2-7Z')
    reset()
  })
  pause.onclick=()=>{paused=!paused;pause.textContent=paused?'Play':'Pause'}
  action.onclick=()=>{
    if(escaping) return reset()
    escaping=true
    paused=false
    pause.textContent='Pause'
    action.textContent='Reset loop'
    if(reduced) travel=1
    paint(0)
  }
  animate(reward,dt=>{if(!paused && travel<1) paint(dt)})
}

const hill=$('#hill')
if(hill) {
  let easy, x, speed, energy, pushing, arrived
  const action=$('.action',hill)
  function paint() {
    const start=easy?56:142, delta=easy?86:-86
    $('.terrain',hill).setAttribute('d',`M15 ${start-delta*25/420}l470 ${delta*470/420}V172H15Z`)
    $('.slope',hill).setAttribute('d',`M15 ${start-delta*25/420}l470 ${delta*470/420}`)
    $('.goal',hill).setAttribute('transform',`translate(460 ${start+delta})`)
    $('.ball',hill).setAttribute('transform',`translate(${40+420*x} ${start-18+delta*x}) rotate(${1416*x})`)
    $('.score strong',hill).textContent=Math.round(energy)+'%'
    $('.meter span',hill).style.width=energy+'%'
    const msg=arrived?`You made it with ${Math.round(energy)}% energy left.`:
      easy?'Gravity is doing the work.':energy===0?'Out of energy. Try changing the slope.':'Hold or tap to push the ball uphill. Let go and watch.'
    if ($('output',hill).textContent!==msg) $('output',hill).textContent=msg
  }
  function reset(){
    x=easy && reduced?1:0
    speed=0
    energy=100
    arrived=x===1
    pushing=false
    action.hidden=easy
    paint()
  }
  choices(hill,'.choices button',i=>{easy=i===1;reset()})
  $('.reset',hill).onclick=reset
  function push(){
    if(!energy || arrived || pushing) return
    pushing=true
    speed=Math.max(speed,.29)
    energy=Math.max(0,energy-4)
  }
  action.onpointerdown=e=>{action.setPointerCapture(e.pointerId);push()}
  action.onlostpointercapture=action.onpointercancel=action.onpointerup=action.onblur=()=>pushing=false
  action.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();push()}}
  action.onkeyup=()=>pushing=false
  action.onclick=e=>{if(e.detail===0){push();pushing=false}}
  animate(hill,dt=>{
    if(arrived || (!easy && !pushing && !x && !speed)) return
    const effort=pushing && energy>0
    if(effort) energy=Math.max(0,energy-dt*32)
    speed=Math.min(.47,speed+dt*(easy ? .34 : effort ? .7 : -.46))
    x=Math.max(0,Math.min(1,x+speed*dt))
    if(x===0) speed=0
    arrived=x===1
    paint()
  })
}
