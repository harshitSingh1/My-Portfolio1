import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import test from 'node:test'
import assert from 'node:assert/strict'

const read = file => readFileSync(new URL('../'+file, import.meta.url),'utf8')
const origin = 'https://harshit-singh-portfolio1.vercel.app'

test('both entry points expose canonical URLs, social cards and structured data without rendering React', () => {
  for (const [file,path] of [['index.html','/'],['static/recruiter.html','/recruiter.html']]) {
    const html = read(file)
    assert.ok(html.includes('rel="canonical" href="'+origin+path+'"'))
    assert.ok(html.includes('property="og:url" content="'+origin+path+'"'))
    assert.ok(html.includes('property="og:image" content="'+origin+'/social.jpg"'))
    assert.match(html,/name="twitter:card" content="summary_large_image"/)
    assert.ok(read('static/sitemap.xml').includes('<loc>'+origin+path+'</loc>'))
    const profile = JSON.parse(html.split('application/ld+json">')[1].split('</script>')[0])
    assert.equal(profile.url,origin+path)
    assert.equal(profile.mainEntity.name,'Harshit Singh')
  }
  assert.ok(read('static/robots.txt').includes(origin+'/sitemap.xml'))
})

function loadAnalytics(host, preferences = {}, pathname = '/') {
  const scripts = []
  const window = {}
  const document = {createElement:()=>({}),head:{appendChild:node=>scripts.push(node.src)}}
  runInNewContext(read('static/analytics.js'), {
    document, window, navigator:preferences, location:{origin:host,pathname},
  })
  return {scripts,window}
}

test('analytics skips previews, unknown routes and privacy opt-outs', () => {
  for (const args of [['http://localhost'],[origin,{doNotTrack:'1'}],[origin,{globalPrivacyControl:true}],[origin,{},'/private']]) {
    assert.deepEqual(loadAnalytics(...args).scripts,[])
  }
})

test('production analytics strips search and hash values from page URLs', () => {
  const {scripts,window} = loadAnalytics(origin,{},'/recruiter.html')
  assert.deepEqual(scripts,['/_vercel/insights/script.js'])
  const [name,filter] = window.vaq[0]
  assert.equal(name,'beforeSend')
  assert.equal(filter({url:origin+'/recruiter.html?email=private#contact'}).url,origin+'/recruiter.html')
})
