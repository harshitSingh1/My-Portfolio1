import { lazy, Suspense, useEffect, useRef, useState } from 'react'

const MarineLife = lazy(()=>import('../components'))

// Keep scenery off the initial request path. The section itself is always navigable.
export default function SceneArt({ small, large, zone }) {
  const frame = useRef(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (!window.IntersectionObserver) {
      setReady(true)
      return
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setReady(true)
      observer.disconnect()
    }, { rootMargin: "0px 0px -2px 0px" })
    observer.observe(frame.current)
    return () => observer.disconnect()
  }, [])
  return <><div className="scene-art" aria-hidden="true" ref={frame}>
    {ready && <picture><source media="(max-width: 600px)" srcSet={small} /><img src={large} srcSet={small+' 840w, '+large+' 1672w'} sizes="100vw"
      alt="" decoding="async" onError={e => {e.currentTarget.hidden = true}} /></picture>}
  </div>
    {ready && zone && <Suspense fallback={null}><MarineLife zone={zone}/></Suspense>}
  </>
}
