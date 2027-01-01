import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, MeshPhongMaterial,
  MeshBasicMaterial, SphereGeometry, TorusGeometry, CylinderGeometry, TubeGeometry,
  CatmullRomCurve3, Vector3, DirectionalLight, HemisphereLight, MathUtils
} from 'three'

// The bow faces +Z. All dimensions are in hull radii.
function buildSub() {
  const body = new Group()
  const paint = (color, shininess = 35) => new MeshPhongMaterial({color, shininess, specular: 0x657987})
  const enamel = paint(0xffae16), ivory = paint(0xfff4cd), jet = paint(0x132838)
  const trim = paint(0x59788a), glass = paint(0x041824, 95)
  const led = new MeshBasicMaterial({color:0x82fffa})
  const lamp = new MeshBasicMaterial({color:0xfff6c7})
  const sphere = new SphereGeometry(1, 28, 18)
  function part(shape, material, x,y,z, parent=body) {
    const mesh = new Mesh(shape, material)
    mesh.position.set(x,y,z)
    parent.add(mesh)
    return mesh
  }
  function oval(material, x,y,z, w,h,d, parent) {
    const mesh = part(sphere,material,x,y,z,parent)
    mesh.scale.set(w,h,d)
    return mesh
  }
  function ring(material, radius, thickness, x,y,z) {
    return part(new TorusGeometry(radius, thickness, 10, 48),material,x,y,z)
  }
  oval(enamel, 0,0,-.12, 1,.9,1.47)
  ring(jet,.93,.045,0,0,-.5).scale.y=.9
  ring(ivory,.89,.085,0,0,-.7).scale.y=.9
  oval(ivory,0,0,.51,.99,.865,.73)
  ring(jet,.79,.075,0,0,.945).scale.y=.86
  ring(trim,.79,.018,0,0,1.014).scale.y=.86
  oval(glass,0,0,.99,.78,.665,.41)
  const eyes = []
  const rotors = []
  for (const side of [-1,1]) {
    eyes.push(oval(led,.285*side,.05,1.378,.064,.129,.027))
    oval(jet,.44*side,-.65,.84,.17,.17,.23)
    oval(lamp,.44*side,-.66,1.015,.112,.112,.078)
    oval(trim,.5*side,-.88,-.06,.085,.08,.83)
    const x = 1.025*side
    oval(jet,x,0,-.3,.35,.35,.65)
    ring(enamel,.325,.07,x,0,.09)
    ring(trim,.31,.032,x,0,.152)
    const rotor = new Group()
    rotor.position.set(x,0,.37)
    body.add(rotor)
    rotors.push(rotor)
    for (let j=0;j<5;j++) {
      const angle = j*Math.PI*2/5
      oval(trim,Math.sin(angle)*.17,Math.cos(angle)*.17,0,.056,.128,.022,rotor).rotation.z=-angle+.32
    }
    oval(enamel,x,0,.385,.08,.08,.076)
    for (let i=0; i<3; i++) oval(jet,side*.825,.26-i*.15,-.92,.038,.04,.15)
  }
  const smile = [-1,0,1].map(x=>new Vector3(x*.13,-.155+.05*x*x,1.39))
  part(new TubeGeometry(new CatmullRomCurve3(smile),16,.017,6),led,0,0,0)
  oval(jet,0,.88,-.18,.31,.105,.3)
  part(new CylinderGeometry(.04,.052,.32,12),trim,0,1.07,-.18)
  oval(enamel,0,1.23,-.18,.15,.08,.15)
  oval(lamp,0,1.32,-.18,.1,.1,.1)
  return {body,eyes,rotors,enamel}
}

export function mountSub(canvas, context, state) {
  const renderer = new WebGLRenderer({canvas,context,alpha:true,antialias:true})
  const scene = new Scene()
  const camera = new PerspectiveCamera(32,1.35,.1,30)
  const {body,eyes,rotors,enamel} = buildSub()
  scene.add(body, new HemisphereLight(0xf2fcff,0x24749a,1.65))
  const key = new DirectionalLight(0xffedc4,2.6)
  key.position.set(-4,6,3)
  const rim = new DirectionalLight(0x78eeff,3.4)
  rim.position.set(2,3,-4)
  scene.add(key,rim)
  let frame, last = 0, time = 0, stopped = false
  // Keep a stable drawing buffer during scroll. Reallocation on every frame
  // stalls the GPU. Only switch resolutions at the docking threshold.
  let pixels = 0
  let slowFrames = 0
  let onDemand = false
  function draw(now) {
    frame = null
    if (stopped || document.hidden || context.isContextLost()) return
    const {still,dive,progress,x,y,inspect} = state
    enamel.color.setHex(state.paint ?? 0xffae16)
    enamel.transparent=state.paint===0x98f4ff
    enamel.opacity=enamel.transparent ? .56:1
    enamel.shininess=state.paint===0xffd447?100:35
    const idle = still || (dive > 0 && !inspect && !state.travelling)
    if (last && now-last < 32) {
      frame = requestAnimationFrame(draw)
      return
    }
    // Slow GPUs can still track input without sustaining a constant render loop.
    if (!idle && !onDemand && last) {
      slowFrames = now - last > 90 ? slowFrames + 1 : 0
      if (slowFrames >= 3) onDemand = true
    }
    const dt = Math.min(.064,(now-last)/1000)
    last = now
    const width = dive > .87 ? 140 : Math.min(onDemand ? 260 : 520,Math.round(innerWidth*.78))
    if (pixels !== width) {
      pixels = width
      renderer.setSize(width, Math.round(width/1.35), false)
    }
    if (!idle) time += dt
    const bob = still ? 0 : Math.sin(time*1.7)
    const yaw = -.63 + (still ? 0 : .35*x+.12*Math.sin(time))
    body.rotation.y = onDemand ? yaw : MathUtils.damp(body.rotation.y,yaw,6,dt)
    body.rotation.x = .1 + (still ? 0 : y*.22 + bob*.05 + .24*Math.sin(dive*Math.PI))
    body.rotation.z = still ? 0 : -.07*bob
    if (state.aim && !still) {
      // Project the +Z bow along the screen-space bearing, keeping the eyes visible.
      const {x:ax,y:ay} = state.aim
      body.rotation.set(Math.atan2(ay,Math.hypot(ax,.55)),Math.atan2(ax,.55),0,'YXZ')
    }
    body.position.y = bob*.058
    const mood = still ? '' : state.mood
    eyes.forEach((eye,i) => {
      eye.userData.origin ??= eye.position.x
      eye.position.x = eye.userData.origin + (still ? 0 : x*.052)
      eye.position.y = .05 - (still ? 0 : y*.036)
      const closed = mood==='sleep' || (!idle && time%4.8>4.65)
      eye.scale.y = closed ? .014 : mood==='panic' ? .18 : .129
      eye.scale.x = mood==='panic' ? .095 : .064
      eye.rotation.z = mood==='dizzy' ? (i ? .85 : -.85) : 0
    })
    rotors.forEach((rotor,i) => {rotor.rotation.z = time*(i ? 1 : -1)*6})
    // Dolly toward the bow on entry, then orbit as the viewer descends.
    const arc = still ? 0 : Math.sin(dive*Math.PI)
    camera.position.set(.65*arc, .32-.65*arc, 5.85-.58*arc)
    camera.lookAt(0,.12,0)
    rim.intensity = 3.4+progress*1.5
    renderer.render(scene,camera)
    if (!idle && !onDemand) frame = requestAnimationFrame(draw)
  }
  body.rotation.y = -.63
  function wake() {
    if (frame == null && !document.hidden) frame = requestAnimationFrame(draw)
  }
  document.addEventListener('visibilitychange',wake)
  draw(performance.now())
  return {
    wake,
    dispose() {
      stopped = true
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange',wake)
      const resources = new Set()
      body.traverse(node => {
        if (node.isMesh) {resources.add(node.geometry); resources.add(node.material)}
      })
      resources.forEach(resource => resource.dispose())
      renderer.dispose()
    }
  }
}
