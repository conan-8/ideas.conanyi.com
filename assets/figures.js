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
      $('output',area).textContent=n?`${n} distraction${n===1?'':'s'} left`:'Just you and question one.'
      $('.objects div',area).classList.toggle('active',n===0)
      $('.objects div small',area).textContent=n?'Question one':'Ready to start'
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
  const goals=['Fix the timer','Write the essay','Study for the SAT','Go for a run']
  const tasks=[
    ['Write a test that pauses the timer at 12:34','Run it and see 12:38 instead of 12:34','Make one change and rerun the test'],
    ['Write three terrible opening sentences','Read them back and pick one','Write the paragraph that follows it'],
    ['Try one SAT question without hints','Check the answer and find the first step you missed','Try another with different numbers'],
    ['Put on your running shoes','Stand on the porch looking vaguely athletic','Jog to the end of the block']
  ]
  const checks=$('.checks',wall), bricks=$('.bricks',wall), action=$('.action',wall)
  const progress=tasks.map(list=>list.map(()=>false))
  let chosen
  function update(){
    const [a,b]=[0,chosen].map(i=>progress[i].filter(Boolean).length)
    $('output',wall).textContent=checks.hidden?'Where do you even start?':
      a+b===6?'Both tasks done.':`Agent ${a}/3 · Me ${b}/3`
    action.textContent=checks.hidden?'Break it down':'Reset tasks'
    action.setAttribute('aria-expanded',!checks.hidden)
  }
  choices(wall,'.choices button',i=>{
    chosen=i+1
    $('span:last-child',bricks).textContent=goals[chosen]
    checks.replaceChildren()
    for(let row=0;row<3;row++){
      for(const col of [0,chosen]){
        const label=document.createElement('label')
        const input=document.createElement('input')
        input.type='checkbox'
        input.checked=progress[col][row]
        input.onchange=()=>{progress[col][row]=input.checked;update()}
        label.append(input,tasks[col][row])
        checks.append(label)
      }
    }
    update()
  })
  action.onclick=()=>{
    bricks.hidden=checks.hidden
    checks.hidden=!checks.hidden
    if(checks.hidden){
      progress.forEach(list=>list.fill(false))
      for(const c of all('input',checks)) c.checked=false
    }
    update()
  }
}

const reward=$('#reward')
if(reward) {
  const boat=$('.race-scene svg',reward), busy=$('.busy-scene',reward)
  const action=$('.action',reward),pause=$('.reset',reward)
  const caption=$('figcaption span',reward), original=caption.textContent
  const coin=$('.coin',boat),effect=$('.pickup',boat),pawn=$('.vessel',boat)
  const trails=all('.wake path',boat), waves=$('.ripples',boat)
  const spray=Array.from({length:18},()=>{
    const dot=document.createElementNS(boat.namespaceURI,'circle')
    $('.spray',boat).append(dot)
    return dot
  })
  const tau=2*Math.PI
  const radius=87, spin=1.45, finish=550
  let human, paused, escaping, arrived, angle, points, time, collectedAt, x, y, heading, history
  let pointsEl, progressEl
  function pose(t){
    return {x:167+radius*Math.cos(t),y:151+radius*Math.sin(t),heading:t+Math.PI/2}
  }
  function renderWake(){
    // Use the boat’s recent positions so the foam follows the turn.
    const indexAt=d=>history[Math.min(history.length-1,d)]
    const p=(index,side)=>{
      const h=indexAt(index)
      const spread=side*(7+index*.7)
      return [(h.x-Math.sin(h.heading)*spread).toFixed(1),(h.y+Math.cos(h.heading)*spread).toFixed(1)]
    }
    for(const [i,side] of [0,-1,1,0].entries()){
      const line=Array.from({length:16},(_,n)=>p(n+4,side))
      trails[i].setAttribute('d','M'+line.join('L'))
    }
    spray.forEach((dot,i)=>{
      const f=(i/18+time*1.26)%1
      const [cx,cy]=p(5+Math.floor(f*15),(i%2?1:-1)*(.8+.5*Math.sin(i*7)))
      dot.setAttribute('cx',cx)
      dot.setAttribute('cy',cy)
      dot.setAttribute('r',2.8-f*2.4)
      dot.setAttribute('opacity',1-f)
    })
    waves.setAttribute('transform',`translate(${12*Math.sin(time*.52)} ${3*Math.cos(time)})`)
  }
  function paint(){
    if(human){
      $('.worker',busy).setAttribute('transform',`translate(${x} ${y})`)
    } else {
      pawn.setAttribute('transform',`translate(${x} ${y}) rotate(${heading*360/tau})`)
      const age=time-collectedAt
      const scale=Math.max(0,Math.min(1,(age-1.1)/.3))
      coin.setAttribute('transform',`translate(0 ${1.5*Math.sin(time*3)}) scale(${scale})`)
      effect.setAttribute('opacity',Math.max(0,Math.min(1,2-2*age)))
      if(age<1){
        $('circle',effect).setAttribute('r',20+age*30)
        $('text',effect).setAttribute('y',-20-26*age)
      }
      $('.wake',boat).setAttribute('opacity',arrived?0:1)
      $('.spray',boat).setAttribute('opacity',arrived?0:1)
      if(!arrived) renderWake()
    }
    const pct=arrived?100:Math.max(0,Math.floor((x-254)*100/(finish-254)))
    if(progressEl.textContent!==pct+'%') progressEl.textContent=pct+'%'
    if(pointsEl.textContent!==String(points)) pointsEl.textContent=points
  }
  function reset(){
    escaping=arrived=false
    paused=reduced
    points=time=0
    collectedAt=-10
    angle=Math.PI
    ;({x,y,heading}=pose(angle))
    history=Array.from({length:20},(_,i)=>pose(angle-i*4/radius))
    $('.score',reward).innerHTML=`<span>${human?'Busywork':'Points'} <strong>0</strong></span><span>${human?'Real work':'Race progress'} <strong>0%</strong></span>`
    ;[pointsEl,progressEl]=all('.score strong',reward)
    caption.textContent=human?'You’ve checked on your agents again. How much homework have you done?':original
    action.textContent=human?'Try question one':'Break the loop'
    pause.hidden=false
    pause.textContent=paused?'Play':'Pause'
    paint()
  }
  choices(reward,'.choices button',i=>{
    human=i===1
    boat.style.display=human?'none':'block'
    busy.style.display=human?'block':'none'
    reset()
  })
  pause.onclick=()=>{paused=!paused;pause.textContent=paused?'Play':'Pause'}
  function finishRace(){
    x=finish
    y=151
    heading=0
    arrived=true
    pause.hidden=true
    caption.textContent=human?'One question done. Your agents kept working, too.':`Across the line. The score stayed at ${points} while progress went from 0 to 100%.`
  }
  action.onclick=()=>{
    if(escaping) return reset()
    escaping=true
    paused=false
    pause.textContent='Pause'
    action.textContent='Reset loop'
    if(reduced) finishRace()
    paint()
  }
  animate(reward,dt=>{
    if(paused||arrived) return
    time+=dt
    if(!escaping){
      // The top of the circle holds the only coin. Score once per crossing.
      const offset=1.5*Math.PI
      const lap=Math.floor((angle-offset)/tau)
      angle+=dt*spin
      if(Math.floor((angle-offset)/tau)>lap){
        points+=10
        collectedAt=time
      }
      ;({x,y,heading}=pose(angle))
    } else {
      // Turn toward the finish with a bounded turn rate, then accelerate.
      const desired=Math.atan2(151-y,finish-x)
      const delta=Math.atan2(Math.sin(desired-heading),Math.cos(desired-heading))
      heading+=Math.max(-4*dt,Math.min(4*dt,delta))
      const speed=135+56*Math.cos(delta)
      x+=Math.cos(heading)*speed*dt
      y+=Math.sin(heading)*speed*dt
      if(x>=finish-1) finishRace()
    }
    if(!human){
      const last=history[0]
      if(Math.hypot(x-last.x,y-last.y)>=4){
        history.unshift({x,y,heading})
        history.pop()
      }
    }
    paint()
  })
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
