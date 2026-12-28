import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'

test('first publication replaces the demo, search results and sample URLs', t => {
  const dir = mkdtempSync('./.test-')
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  for (const p of ['build.mjs','samples','assets','node_modules/@fontsource-variable']) cpSync(p,`${dir}/${p}`,{recursive:true})
  mkdirSync(`${dir}/articles`)
  function build() {
    execFileSync(process.execPath,['build.mjs'],{cwd:dir})
    return readFileSync(`${dir}/dist/index.html`,'utf8')
  }
  const preview = build()
  assert.match(preview,/noindex/)
  assert.match(preview,/href="\/sample\//)
  writeFileSync(`${dir}/articles/first.md`, `---
title: A & B
topic: Test
date: 2026-01-01
summary: First test
---
A **distinctive phrase**.`)
  const home = build()
  assert.doesNotMatch(home,/noindex|\/sample\/|AI-written|When Computers Felt Small/)
  assert.match(home,/A &amp; B/)
  assert.match(home,/distinctive phrase/)
  assert.equal(existsSync(`${dir}/dist/sample`), false)
  const post = readFileSync(`${dir}/dist/first/index.html`,'utf8')
  assert.match(post,/<strong>distinctive phrase<\/strong>/)
  assert.match(post,/https:\/\/ideas\.conanyi\.com\/first\//)
  assert.doesNotMatch(post,/Read next/)
})
