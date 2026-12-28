const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const read = key => { try { return localStorage.getItem(key) } catch { return null } }
function store(key,value) {
  try { localStorage.setItem(key,value); return true } catch { return false }
}
const root = document.documentElement
const onIndex = !!$('#cards')
const dialogs = [$('#info'),$('#finder')]
for (const dialog of dialogs) {
  dialog.querySelector('.close').onclick = () => dialog.close()
  dialog.onclick = e => {
    const b = dialog.getBoundingClientRect()
    if (e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom) dialog.close()
  }
}
$('#about').onclick = () => $('#info').showModal()
function themeState(){
  $('#theme').setAttribute('aria-pressed',root.dataset.theme==='dark')
}
themeState()
$('#theme').onclick = () => {
  root.dataset.theme = root.dataset.theme==='dark' ? 'light' : 'dark'
  store('theme',root.dataset.theme)
  themeState()
}
const input = $('#finder input')
function search(){
  const words = input.value.toLowerCase().trim().split(/\s+/)
  for (const result of all('#results a')) result.hidden = !words.every(w=>result.dataset.text.includes(w))
  $('#results p').hidden = !!$('#results a:not([hidden])')
}
function openSearch(){
  input.value = ''
  search()
  $('#finder').showModal()
  input.focus()
}
$('#search').onclick = openSearch
input.oninput = search
input.onkeydown = e => {
  if(e.key==='Enter') $('#results a:not([hidden])')?.click()
}
document.addEventListener('keydown',e=>{
  if(!dialogs.some(d=>d.open) && (e.key==='/' || (e.key==='k' && (e.ctrlKey||e.metaKey)))){
    e.preventDefault()
    openSearch()
  }
})
let noticeTimer
function notify(message){
  $('#notice').textContent = message
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(()=>$('#notice').textContent='',2100)
}
const savedPage = onIndex && new URLSearchParams(location.search).has('saved')
const key = location.pathname.startsWith('/sample/') || $('#cards a[href^="/sample/"]') ? 'savedSamples' : 'savedArticles'
const loadSaved = () => { try{return new Set(JSON.parse(read(key)))}catch{return new Set()} }
let saved = loadSaved()
let topic = ''
const cards = all('#cards article')
function render(){
  for(const b of all('.bookmark')){
    const marked = saved.has(b.dataset.save)
    b.setAttribute('aria-pressed',marked)
    b.title = marked ? 'Remove from Saved' : 'Save for later'
  }
  if(!onIndex) return
  const eligible = cards.filter(c=>!savedPage || saved.has(c.dataset.slug))
  if (!eligible.some(c=>c.dataset.topic===topic)) topic=''
  for(const c of cards) c.hidden = !eligible.includes(c) || (topic!=='' && c.dataset.topic!==topic)
  for(const f of all('[data-filter]')){
    f.setAttribute('aria-pressed',f.dataset.filter===topic)
    f.hidden = !!f.dataset.filter && !eligible.some(c=>c.dataset.topic===f.dataset.filter)
  }
  for(const option of all('#topic option')) {
    option.hidden = !!option.value && !eligible.some(c=>c.dataset.topic===option.value)
  }
  $('#topic').value = topic
  $('.empty').hidden = eligible.length>0
  $('.toolbar').hidden = eligible.length===0
}
for(const button of all('.bookmark')){
  button.onclick = ()=>{
    const slug = button.dataset.save
    const remove = saved.has(slug)
    if (remove) saved.delete(slug)
    else saved.add(slug)
    const stored = store(key,JSON.stringify([...saved]))
    render()
    notify(!stored ? 'Storage unavailable in this browser' : remove ? 'Removed from Saved' : 'Saved for later')
  }
}
function layout(view){
  $('#cards').classList.toggle('list',view==='list')
  for(const b of all('[data-view]')) b.setAttribute('aria-pressed',b.dataset.view===view)
}
if(onIndex){
  if(savedPage) {
    document.title = 'Saved · Conan Yi'
    $('.home').removeAttribute('aria-current')
    $('.saved').setAttribute('aria-current','page')
    $('.hero h1').innerHTML = 'Saved<span>.</span>'
    $('.hero p').textContent = 'Your reading list, stored on this browser.'
  }
  $('#topic').onchange = e=>{ topic=e.target.value; render() }
  for(const b of all('[data-filter]')) b.onclick = ()=>{ topic=b.dataset.filter; render() }
  for(const b of all('[data-view]')) b.onclick = ()=>{ store('view',b.dataset.view);layout(b.dataset.view) }
  layout(read('view')==='list'?'list':'grid')
}
function refresh(){
  saved = loadSaved()
  render()
}
window.addEventListener('pageshow',refresh)
window.addEventListener('storage',refresh)
render()
