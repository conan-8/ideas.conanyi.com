const root = document.documentElement
const theme = document.querySelector('#theme')
theme.setAttribute('aria-pressed',root.dataset.theme==='dark')
theme.onclick = () => {
  root.dataset.theme = root.dataset.theme==='dark' ? 'light' : 'dark'
  try { localStorage.theme = root.dataset.theme } catch {}
  theme.setAttribute('aria-pressed',root.dataset.theme==='dark')
}
const progress = document.querySelector('#progress')
if (progress) {
  function update() {
    const distance = document.querySelector('.prose').getBoundingClientRect().bottom + scrollY - innerHeight
    progress.style.transform = `scaleX(${Math.min(1,Math.max(0,scrollY/Math.max(1,distance)))})`
  }
  for (const event of ['scroll','resize','load']) window.addEventListener(event,update,{passive:true})
  new ResizeObserver(update).observe(document.body)
  update()
}
