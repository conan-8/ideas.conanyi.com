{
  const auction = document.querySelector('#checkout')
  const toggle=auction.querySelector('button'), bids=auction.querySelector('#bids')
  const stores=[...bids.querySelectorAll('input')]
  toggle.onclick=()=>{
    bids.hidden=!bids.hidden
    toggle.setAttribute('aria-expanded',!bids.hidden)
    toggle.textContent=bids.hidden?'See what the store pays':'Hide commissions'
  }
  function bid(){
    const amounts=stores.map(s=>s.valueAsNumber)
    const high=Math.max(...amounts), tied=amounts[0]===amounts[1]
    stores.forEach((input,i)=>{
      const label=input.parentElement
      label.classList.toggle('winning',!tied && amounts[i]===high)
      label.querySelector('strong').textContent=input.value+'%'
      label.querySelector('span').textContent='$'+(amounts[i]*1.2).toFixed(2)
      input.setAttribute('aria-valuetext',input.value+' percent')
    })
    bids.querySelector('output').textContent=tied?'Identical bids. The agent needs another way to choose.':
      'Store '+(amounts[0]===high?'A':'B')+' wins the order and pays the agent $'+(high*1.2).toFixed(2)+'. You still pay $120.'
  }
  stores.forEach(s=>s.oninput=bid)
  bid()

  const week=document.querySelector('#inbox'), jobs=[...week.querySelectorAll('.tp-jobs button')]
  const all=week.querySelector('.action')
  const active=button=>button.getAttribute('aria-pressed')==='true'
  function calculate(){
    let hours=0
    for(const job of jobs){
      const cost=Number(active(job)?job.dataset.review:job.dataset.hours)
      hours+=cost
      job.querySelector('strong').textContent=cost+' h'
    }
    const count=jobs.filter(active).length
    week.querySelector('.meter span').style.width=hours/40*100+'%'
    week.querySelector('output').textContent=hours+' hours left for you. '+(40-hours)+' saved.'
    all.textContent=count===5?'Reset week':'Delegate all'
  }
  all.onclick=()=>{
    const target=!jobs.every(active)
    jobs.forEach(j=>j.setAttribute('aria-pressed',target))
    calculate()
  }
  jobs.forEach(j=>j.onclick=()=>{j.setAttribute('aria-pressed',!active(j));calculate()})
  const platform=document.querySelector('#doors'), rules=[...platform.querySelectorAll('button')]
  rules.forEach(b=>b.onclick=()=>{
    b.setAttribute('aria-pressed',!active(b))
    const [defaulted,fee,blocked]=rules.map(active)
    const card=platform.querySelector('[aria-live]')
    card.querySelector('strong').textContent=blocked?'Blocked':fee?'Paid access':defaulted?'Extra step':'Booked'
    card.querySelector('span').textContent=blocked?'You must add the meeting yourself.':(defaulted?'Open the other app first. ':'One request. ')+(fee?'The developer pays a fee.':'No extra fee.')
  })
  const route=document.querySelector('#ad-route')
  const modes=[...route.querySelectorAll('button')]
  function showRoute(index){
    modes.forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
    const steps=index?['Ask agent','Agent picks','Receipt']:['Search','Sponsored link','I pick','Receipt']
    route.querySelector('#shop-path').innerHTML=steps.map(t=>'<span>'+t+'</span>').join('')
    route.querySelector('.money strong').textContent=index?'AI company':'Ad platform'
    route.querySelector('output').textContent=index?'The store pays the AI company a commission for sending it the order.':'The store pays the ad platform for my click, even if I leave without buying.'
  }
  modes.forEach((b,i)=>b.onclick=()=>showRoute(i))
  showRoute(0)
  const scale=document.querySelector('#scale')
  const inputs=[...scale.querySelectorAll('input')]
  const money=n=>'$'+n.toFixed(2)
  const big=n=>{
    const value=Math.abs(n)
    return (n<0?'−':'')+'$'+(value>=1000?(value/1000).toLocaleString('en-US',{maximumFractionDigits:5})+' billion':value?value.toLocaleString('en-US',{maximumFractionDigits:3})+' million':'0')
  }
  function update(){
    const [spend,buyers,rate,cost]=inputs.map(i=>i.valueAsNumber)
    const fee=spend*rate/100
    const gross=fee*buyers*12, expenses=cost*100*12
    const balance=gross-expenses
    const labels=['$'+spend,buyers+' million',rate+'%',money(cost),money(fee),big(gross),big(expenses),big(balance)]
    scale.querySelectorAll('strong').forEach((el,i)=>el.textContent=labels[i])
    inputs.forEach((el,i)=>el.setAttribute('aria-valuetext',labels[i]))
    scale.querySelector('output').textContent=!cost?'Operating cost is set to zero.':(!rate||!buyers)?'There are no commissions to cover the costs.':'To break even, each buyer would need to spend '+money(cost*10000/(buyers*rate))+' per month through the agent.'
  }
  inputs.forEach(i=>i.oninput=update)
  scale.querySelector('button').onclick=()=>{inputs.forEach(i=>i.value=i.defaultValue);update()}
  update()
  const day=document.querySelector('#split'), times=[...day.querySelectorAll('button')]
  const scenes=[
    'My agent caught the meeting across town and got it moved to three. I would’ve missed it.',
    'It ordered my shoes while I was on the train. They’ll be here Friday.',
    'I found out the store paid to get my order. Somehow that detail didn’t make it onto my receipt.',
    'I just asked it to cancel the order and buy from the store with free returns. It took eleven seconds.'
  ]
  times.forEach((b,i)=>b.onclick=()=>{
    times.forEach(other=>other.setAttribute('aria-pressed',other===b))
    day.querySelector('output').textContent=scenes[i]
  })
  times[0].click()
}
