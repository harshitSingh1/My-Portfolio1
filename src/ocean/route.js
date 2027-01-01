export function track(top,span,viewport) {
  const clamp=x=>Math.max(0,Math.min(1,x))
  const start=viewport*.63
  const length=Math.max(1,span)
  const progress=clamp((start-top)/(length+viewport*.24))
  const distance=length*progress
  const y=top+distance
  const blend=Math.min(clamp((viewport*.9-top)/(viewport*.27)),clamp((top+length-viewport*.12)/(viewport*.27)))
  return {progress,distance,y,blend}
}
