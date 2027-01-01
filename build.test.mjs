import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'

test('Markdown builds a single essay with an escaped title and a canonical URL', t => {
  const dir = mkdtempSync('./.test-')
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  for (const p of ['build.mjs','assets','node_modules/@fontsource-variable']) cpSync(p,`${dir}/${p}`,{recursive:true})
  mkdirSync(`${dir}/articles`)
  function build() {
    execFileSync(process.execPath,['build.mjs'],{cwd:dir})
    return readFileSync(`${dir}/dist/index.html`,'utf8')
  }
  writeFileSync(`${dir}/articles/first.md`, `---
title: A & B
topic: Test
date: 2026-01-01
summary: First test
---
A **distinctive phrase**.`)
  const home = build()
  assert.doesNotMatch(home,/noindex|\/sample\/|AI-written|When Computers Felt Small/)
  assert.match(home,/<title>Ideas · Conan Yi<\/title>/)
  assert.doesNotMatch(home,/undefined\.webp|<section class="hero">[^]*?<img[^]*?<\/section>/)
  assert.ok(home.includes('<h1>Ideas</h1><p>from conan yi</p>'))
  assert.ok(home.includes('<p class="subtitle">My ideas, brought to you with AI</p>'))
  assert.match(home,/A &amp; B/)
  assert.equal(existsSync(`${dir}/dist/sample`), false)
  const post = readFileSync(`${dir}/dist/first/index.html`,'utf8')
  assert.match(post,/<strong>distinctive phrase<\/strong>/)
  assert.match(post,/https:\/\/ideas\.conanyi\.com\/first\//)
  assert.doesNotMatch(post,/Read next/)
})

test('standalone and reader HTML are ordered by publication date', t => {
  const dir = mkdtempSync('./.test-')
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  for (const p of ['build.mjs','assets','node_modules/@fontsource-variable']) cpSync(p,`${dir}/${p}`,{recursive:true})
  mkdirSync(`${dir}/articles`)
  function add(slug,date,layout,html) {
    writeFileSync(`${dir}/articles/${slug}.html`,html)
    writeFileSync(`${dir}/articles/${slug}.yml`,`title: ${slug}
summary: Test summary
topic: Test
date: ${date}
layout: ${layout}`)
  }
  const original = '<!doctype html><title>Example</title><style>/* styleskip */</style><main>Nested <b>phrase</b></main><script>const privateTestString = 1</script>'
  add('earlier','2026-11-25','standalone',original)
  add('later','2026-12-23','reader','<details><summary>Open</summary>Answer</details>')
  execFileSync(process.execPath,['build.mjs'],{cwd:dir})
  const page = slug=>readFileSync(`${dir}/dist/${slug}index.html`,'utf8')
  const home = page('')
  assert.match(home,/Dec 23, 2026[\s\S]+Nov 25, 2026/)
  assert.doesNotMatch(home,/privateteststring|styleskip|noindex|\/sample\//i)
  assert.equal(page('earlier/'), original)
  assert.match(page('later/'), /class="reader"[\s\S]+<details>/)
})
