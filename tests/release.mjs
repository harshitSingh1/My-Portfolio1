// Run against a freshly built dist or pass the deployed HTTPS origin as an argument.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'

const origin = process.argv[2]
const dist = new URL('../dist/', import.meta.url)

async function asset(path, type) {
  if (!origin) return readFile(new URL(path, dist))
  const url = new URL(path, origin)
  assert.equal(url.protocol, 'https:')
  assert.equal(url.origin, new URL(origin).origin)
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) })
  assert.equal(response.status, 200, url.href)
  assert.match(response.headers.get('content-type') || '', type, url.href)
  return Buffer.from(await response.arrayBuffer())
}

const home = (await asset(origin ? '/' : 'index.html', /text\/html/)).toString()
assert.match(home, /href="\.\/recruiter.html"/, 'This release requires the recruiter fallback')
assert.match(home, /property="og:image"/)
const entry = home.match(/<script [^>]*src="\/?(assets\/index-[^"]+\.js)"/)?.[1]
assert.ok(entry, 'Missing application entry point')
const js = await asset(entry, /javascript/)
assert.ok(gzipSync(js).length < 85000, 'Gzipped entry exceeds the release budget')
const css = home.match(/href="\/?(assets\/index-[^"]+\.css)"/)?.[1]
assert.ok(css, 'Missing application styles')
assert.match((await asset(css, /text\/css/)).toString(), /\.surface-actions/)
assert.match((await asset('recruiter.html', /text\/html/)).toString(), /Harshit-Singh-Resume.pdf/)
assert.equal((await asset('Harshit-Singh-Resume.pdf', /application\/pdf/)).subarray(0,5).toString(), '%PDF-')
assert.equal((await asset('social.jpg', /image\/jpeg/)).readUInt16BE(), 0xffd8)
assert.match((await asset('sitemap.xml', /xml/)).toString(), /<loc>[^<]+recruiter.html<\/loc>/)
assert.match((await asset('robots.txt', /text\/plain/)).toString(), /Sitemap:/)
assert.match((await asset('analytics.js', /javascript/)).toString(), /_vercel\/insights/)
console.log('PASS', origin || 'dist', entry, gzipSync(js).length, 'gzip bytes')
