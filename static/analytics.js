// Keep analytics independent of React, including on the static recruiter page.
(() => {
  if (location.origin !== 'https://harshit-singh-portfolio1.vercel.app' ||
      navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return
  if (!['/', '/index.html', '/recruiter.html'].includes(location.pathname)) return

  window.va = window.va || function () {
    (window.vaq = window.vaq || []).push(arguments)
  }
  window.va('beforeSend', event => ({
    ...event, url: location.origin + (location.pathname === '/recruiter.html' ? '/recruiter.html' : '/')
  }))
  const script = document.createElement('script')
  script.src = '/_vercel/insights/script.js'
  script.async = true
  document.head.appendChild(script)
})()
