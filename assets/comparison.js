{
  const get=id=>document.getElementById(id)
  const chart=get('missing-bar')
  const toggle=chart.querySelector('button')
  toggle.onclick=()=>{
    const row=get('solo')
    row.hidden=!row.hidden
    toggle.setAttribute('aria-expanded',!row.hidden)
    toggle.textContent=row.hidden?'Show AI alone':'Hide AI alone'
    chart.querySelector('output').textContent=row.hidden?'With AI, I got 22 more tasks right.':'Together we got 84 right. The AI alone got 91.'
  }
  const angle=get('angle'), sweep=get('sweep'), robot=get('robot')
  const verdict=get('turn').querySelector('output')
  const stops=[...get('turn').querySelectorAll('[data-angle]')]
  let frame
  function draw(n){
    const c=Math.cos(n*Math.PI/180),s=Math.sin(n*Math.PI/180)
    const width=16*c+9*s,height=16*s+9*c,need=Math.max(width,height)
    const fits=need<=18+1e-9
    robot.setAttribute('transform','rotate('+n+')')
    angle.value=n
    angle.setAttribute('aria-valuetext',n+' degrees')
    get('angle-value').textContent=n+'°'
    get('extent').textContent=need.toFixed(2)+' in'
    get('fit').textContent=fits?'Fits here':'Crosses the tape'
    get('fit').classList.toggle('outside',!fits)
    stops.forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.angle)===n))
    const markers=get('over')
    markers.replaceChildren()
    for(const x of [-80,80])for(const y of [-45,45]){
      const X=x*c-y*s,Y=x*s+y*c
      if(Math.max(Math.abs(X),Math.abs(Y))<=90+1e-8)continue
      const dot=document.createElementNS(robot.namespaceURI,'circle')
      dot.setAttribute('cx',X);dot.setAttribute('cy',Y)
      dot.setAttribute('r',4);dot.setAttribute('stroke','white')
      markers.append(dot)
    }
    return fits
  }
  function stop(){
    cancelAnimationFrame(frame)
    sweep.textContent='Turn 90°'
    frame=null
  }
  function setAngle(n){
    stop()
    const fits=draw(n)
    verdict.textContent=fits?'At '+n+'° the robot fits. What happens on the way there?':'At '+n+'° the corners cross the tape. The full turn fails.'
  }
  stops.forEach(b=>b.onclick=()=>setAngle(Number(b.dataset.angle)))
  angle.oninput=()=>setAngle(angle.valueAsNumber)
  sweep.onclick=()=>{
    if(frame){setAngle(angle.valueAsNumber);return}
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){setAngle(29);return}
    const start=performance.now()
    sweep.textContent='Pause'
    verdict.textContent='Watch the corners, even before the halfway point.'
    function step(now){
      const n=Math.min(90,Math.round((now-start)/60))
      draw(n)
      if(n<90)frame=requestAnimationFrame(step)
      else{
        stop()
        verdict.textContent='It fits again at 90°. The corners stuck out farthest near 29° and 61°.'
      }
    }
    frame=requestAnimationFrame(step)
  }
  setAngle(45)
  const test=get('judgment')
  const buttons=[...test.querySelectorAll('.choices button')]
  const next=test.querySelector('.action')
  const cases=[
    ['Design a new shoe, describe a prototype and make the case for it. Did access to GPT-4 help the consultants finish faster?',0,'On the product-development tasks, consultants with AI took about 25% less time.'],
    ['Use interviews and a spreadsheet to recommend a business decision. Did access to GPT-4 help more consultants get it right?',1,'Consultants with AI were 19 percentage points less likely to get this particular decision right.']
  ]
  let i=0
  function question(){
    get('case-name').innerHTML='<small>Assignment '+(i+1)+' of 2</small>'+cases[i][0]
    buttons.forEach(b=>{b.disabled=false;b.setAttribute('aria-pressed',false)})
    next.hidden=true
    test.querySelector('output').textContent=''
  }
  buttons.forEach((b,k)=>b.onclick=()=>{
    buttons.forEach(btn=>{btn.disabled=true;btn.setAttribute('aria-pressed',btn===b)})
    test.querySelector('output').textContent=(k===cases[i][1]?'You’re right. ':'You’re wrong. ')+cases[i][2]
    next.textContent=i?'Try again':'Next assignment'
    next.hidden=false
  })
  next.onclick=()=>{i=1-i;question();buttons[0].focus({preventScroll:true})}
  question()
  const fields=[
    ['Redesign the robot so it can turn inside the starting square.','The square only matters before the match starts.','Check the path out of the square before cutting a new frame.'],
    ['Make the meeting scheduler pick the first time both calendars are free.','One attendee needs 20 minutes to get across campus.','Include travel time and test two meetings in different buildings.'],
    ['Generate ten harder practice questions.','I can solve the equations. I keep setting them up wrong.','Give me five word problems. Check only my setup before I do the arithmetic.'],
    ['Choose the promotion that sold the most units.','Half the orders from one promotion came back as returns.','Compare the money left after returns and shipping, then decide.']
  ]
  const tabs=[...get('fields').querySelectorAll('.choices button')]
  const reveal=get('fields').querySelector('.action')
  let field=0,shown=false
  function show(){
    const [prompt,detail,edit]=fields[field]
    get('scenario').innerHTML='<div><small>First request</small>'+prompt+'</div>'+(shown?'<div><small>What you know</small>'+detail+'</div><div><small>Better request</small>'+edit+'</div>':'')
    reveal.textContent=shown?'Hide the detail':'Reveal the missing detail'
    reveal.setAttribute('aria-expanded',shown)
    tabs.forEach((b,index)=>b.setAttribute('aria-pressed',index===field))
  }
  reveal.onclick=()=>{shown=!shown;show()}
  tabs.forEach((b,k)=>b.onclick=()=>{field=k;shown=false;show()})
  show()
}

const route = document.getElementById('route')
const routeButton = route.querySelector('button')
routeButton.onclick = () => {
  const moving = route.classList.toggle('started')
  routeButton.textContent = moving ? 'Reset robot' : 'Start the match'
}
