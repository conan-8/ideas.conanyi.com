import { readdirSync, readFileSync, writeFileSync, mkdirSync, cpSync, existsSync, rmSync } from 'node:fs'
import MarkdownIt from 'markdown-it'
import { parse } from 'yaml'
import { parse as parseDocument, parseFragment } from 'parse5'

const md = new MarkdownIt()
const files = folder => readdirSync(folder).filter(f => /\.(md|html)$/.test(f))
const demo = files('articles').length === 0
const source = demo ? 'samples' : 'articles'
const host = 'https://ideas.conanyi.com'
const esc = md.utils.escapeHtml
function readingText(node) {
  if (node.nodeName === '#text') return node.value
  if (['style','script','template','noscript','head','nav','svg'].includes(node.nodeName)
    || node.attrs?.some(a => a.name==='hidden')) return ''
  return (node.childNodes || []).map(readingText).join(' ')
}
const slugs = new Set()
const articles = files(source).map(file => {
  const slug = file.split('.')[0]
  if (!/^[a-z0-9-]+\.(html|md)$/.test(file) || slugs.has(slug) || ['assets','sample'].includes(slug))
    throw Error(`Invalid or duplicate article address in ${file}`)
  slugs.add(slug)
  const raw = readFileSync(`${source}/${file}`, 'utf8')
  const html = file.endsWith('.html')
  const parts = html ? null : raw.replace(/\r\n/g,'\n').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  if (!html && !parts) throw Error(`Check front matter in ${file}`)
  const {title, summary, topic, cover = 'mountains', date, layout='standalone'} =
    parse(html ? readFileSync(`${source}/${slug}.yml`, 'utf8') : parts[1])
  const standalone = html && layout==='standalone'
  if (html && !['standalone','reader'].includes(layout)) throw Error(`Unknown layout in ${slug}.yml`)
  const content = html ? raw : md.render(parts[2].trim())
  const body = readingText(standalone ? parseDocument(content) : parseFragment(content)).replace(/\s+/g,' ').trim()
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date) && new Date(date).toISOString().slice(0,10) === date
  if (![title, summary, topic, body].every(s => typeof s === 'string' && s.trim()) ||
    (!demo && !validDate) || !/^[a-z0-9-]+$/.test(cover) || !existsSync(`assets/${cover}.webp`))
    throw Error(`Check title, summary, topic, date, cover and body in ${file}`)
  return {slug, title, summary, topic, cover, date, body, content, standalone, url:`/${demo ? 'sample/' : ''}${slug}/`,
    minutes:Math.ceil(body.split(/\s+/).length/210)}
})
const order = ['computer','moon','marble','sea','stairs','pine']
articles.sort((a,b) => demo ? order.indexOf(a.cover)-order.indexOf(b.cover) : b.date.localeCompare(a.date))
rmSync('dist', {recursive:true,force:true})
cpSync('assets','dist/assets',{recursive:true})
for (const name of ['dm-sans','newsreader']) {
  const root = `node_modules/@fontsource-variable/${name}`
  cpSync(`${root}/files/${name}-latin-standard-normal.woff2`,`dist/assets/${name}.woff2`)
  cpSync(`${root}/LICENSE`,`dist/assets/${name}-license.txt`)
}
const icons = {
  search:'<circle cx="10.5" cy="10.5" r="7.6"/><path d="m16 16 5.1 5.1"/>',
  moon:'<path d="M20.9 14A9.1 9.1 0 0 1 10 3.1 9.1 9.1 0 1 0 20.9 14Z"/>',
  sun:'<circle cx="12" cy="12" r="4.2"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  book:'<path d="M5 21V4a1.5 1.5 0 0 1 1.5-1.5h11A1.5 1.5 0 0 1 19 4v17l-7-4.75Z"/>',
  grid:'<g fill="currentColor" stroke="none"><rect x="2" y="2" width="8.5" height="8.5" rx="1.6"/><rect x="13.5" y="2" width="8.5" height="8.5" rx="1.6"/><rect x="2" y="13.5" width="8.5" height="8.5" rx="1.6"/><rect x="13.5" y="13.5" width="8.5" height="8.5" rx="1.6"/></g>',
  list:'<path d="M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13" stroke-width="2.2"/>',
  close:'<path d="M5 5l14 14M5 19 19 5"/>',
  back:'<path d="M21 12H3m7-7-7 7 7 7"/>',
  arrow:'<path d="M3 12h18m-7-7 7 7-7 7"/>'
}
const icon = key => `<svg class="i-${key}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[key]}</svg>`
const brand = '<a class="brand" href="/"><img src="/assets/mark.svg" alt="" width="32" height="32">Conan Yi</a>'
const description = 'A collection of essays and notes on the things that make me curious.'
function layout(content, {title='Discoveries', summary=description, url='/', cover='mountains'}={}) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} · Conan Yi</title>
<meta name="description" content="${esc(summary)}">
${demo ? '<meta name="robots" content="noindex">' : ''}
<meta property="og:title" content="${esc(title)} · Conan Yi">
<meta property="og:description" content="${esc(summary)}">
<meta property="og:image" content="${host}/assets/${cover}.webp">
<link rel="canonical" href="${host}${url}">
<link rel="icon" href="/assets/mark.svg">
<link rel="preload" href="/assets/newsreader.woff2" as="font" type="font/woff2" crossorigin>
<script>try{if(localStorage.theme==='dark') document.documentElement.dataset.theme='dark'}catch{}</script>
<link rel="stylesheet" href="/assets/style.css">
<script src="/assets/app.js" defer></script>
</head>
<body><header><div class="wrap bar">${brand}
<nav aria-label="Main">
<a class="home" href="/" ${url==='/'?'aria-current="page"':''}>Discoveries</a>
<a class="saved" href="/?saved" aria-label="Saved articles">${icon('book')}<span>Saved</span></a>
<button id="about">About</button>
<span class="divider"></span>
<button id="search" aria-label="Search articles" title="Search (/)">${icon('search')}</button>
<button id="theme" aria-label="Toggle dark mode" title="Switch theme">${icon('moon')}${icon('sun')}</button>
</nav></div></header>
<main class="wrap">${content}</main>
<footer class="wrap"><span>© ${new Date().getUTCFullYear()} Conan Yi</span><a href="https://github.com/conan-8">GitHub ↗</a></footer>
<dialog id="info"><button class="close" aria-label="Close">${icon('close')}</button>
<img src="/assets/mark.svg" width="38" alt="">
<h2>About Discoveries</h2><p>A place for Conan Yi’s essays, open questions, and notes on things worth a closer look.</p>
${demo?'<p>The first essays are on their way. The pieces here are AI-written samples to try out the site.</p>':''}
<p>Use the bookmark on any article to keep it in Saved on this browser.</p><a href="https://github.com/conan-8">Find Conan on GitHub ↗</a></dialog>
<dialog id="finder"><label>${icon('search')}<input type="search" placeholder="Search articles…" aria-label="Search articles" autofocus></label><button class="close" aria-label="Close">${icon('close')}</button>
<section id="results" aria-live="polite">${articles.map(a=>`<a href="${a.url}" data-text="${esc([a.title,a.topic,a.summary,a.body].join(' ').toLowerCase())}"><span>${esc(a.title)}</span><small>${esc(a.topic)}</small></a>`).join('')}<p hidden>No articles found. Try another word.</p></section></dialog>
<div id="notice" role="status"></div>
</body></html>`
}
const bookmark = a => `<button class="bookmark" data-save="${a.slug}" aria-label="Save ${esc(a.title)}" aria-pressed="false">${icon('book')}</button>`
const meta = a => `<div class="meta"><strong>${esc(a.topic)}</strong><i></i>${demo?'Sample':`<time datetime="${a.date}">${new Date(a.date).toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'})}</time>`}<i></i>${a.minutes} min read</div>`
const picture = a => `<img class="cover" src="/assets/${a.cover}.webp" alt="">`
const intro = `<section class="hero"><div><h1>Discoveries<span>.</span></h1><p>${description}</p></div>
<img class="range" src="/assets/mountains.webp" alt="" fetchpriority="high"></section>`
const topics = [...new Set(articles.map(a=>a.topic))]
const controls = `<div class="toolbar"><div class="filters" role="group" aria-label="Filter by topic">
<button data-filter="" aria-pressed="true">All</button>
${topics.map(t=>`<button data-filter="${esc(t)}" aria-pressed="false">${esc(t)}</button>`).join('')}</div>
<select id="topic" aria-label="Choose a topic"><option value="">All topics</option>
${topics.map(t=>`<option value="${esc(t)}">${esc(t)}</option>`).join('')}</select>
<div class="views" role="group" aria-label="Layout"><button aria-label="Grid view" data-view="grid" aria-pressed="true">${icon('grid')}</button><button data-view="list" aria-pressed="false" aria-label="List view">${icon('list')}</button></div></div>`
const cards = articles.map(a=>`<article data-slug="${a.slug}" data-topic="${esc(a.topic)}">
<a href="${a.url}">${picture(a)}<div class="details">${meta(a)}<h2>${esc(a.title)}</h2><p>${esc(a.summary)}</p></div></a>${bookmark(a)}</article>`).join('')
const empty = `<section class="empty" hidden>${icon('book')}<h2>No saved articles yet</h2><p>Bookmark an article to find it here on this browser.</p><a href="/">Browse all articles ${icon('arrow')}</a></section>`
writeFileSync('dist/index.html',layout(`${intro}${controls}<div id="cards">${cards}</div>${empty}`))
for (const [i,a] of articles.entries()) {
  const next = articles[(i+1)%articles.length]
  const folder = `dist${a.url}`
  mkdirSync(folder,{recursive:true})
  if (a.standalone) {
    writeFileSync(folder+'index.html',a.content)
    continue
  }
  writeFileSync(folder+'index.html',layout(`<article class="reader">
  <a class="back" href="/">${icon('back')} Discoveries</a>
  <div class="byline">${meta(a)}${bookmark(a)}</div>
  <h1>${esc(a.title)}</h1><p class="deck">${esc(a.summary)}</p>
  ${demo?'<aside>AI-written sample for the site preview</aside>':''}
  ${picture(a)}<div class="prose">${a.content}</div>
  ${next===a?'':`<a class="next" href="${next.url}"><small>Read next</small><h2>${esc(next.title)} ${icon('arrow')}</h2></a>`}
  </article>`,a))
}
writeFileSync('dist/404.html',layout(`<section class="empty"><h1>Page not found</h1><a href="/">Back to Discoveries ${icon('arrow')}</a></section>`,{title:'Page not found',url:'/404.html'}))
console.log(`Built ${articles.length} ${demo?'samples':'articles'}.`)
