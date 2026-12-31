import { useEffect, useRef } from 'react'
import * as THREE from 'three'

type Draw = (c: CanvasRenderingContext2D) => void
type Look = { x: number; y: number; scale: number; alpha: number; spin?: boolean; make: (n: number) => Float32Array }

const rand = (a: number, b: number) => a + Math.random() * (b - a)

function globe(n: number) {
  const out = new Float32Array(n * 3)
  const v = new THREE.Vector3()
  const point = () => new THREE.Vector3().randomDirection()
  const arcs = Array.from({ length: 22 }, () => [point(), point()])
  const shell = Math.floor(n * 0.7)
  for (let i = 0; i < n; i++) {
    if (i < shell) {
      const y = 1 - (2 * (i + 0.5)) / shell
      const r = Math.sqrt(1 - y * y)
      const t = i * Math.PI * (3 - Math.sqrt(5))
      v.set(Math.cos(t) * r, y, Math.sin(t) * r).multiplyScalar(3)
    } else {
      const [a, b] = arcs[i % arcs.length]
      const t = Math.random()
      v.copy(a).lerp(b, t).normalize().multiplyScalar(3 + Math.sin(t * Math.PI) * 0.9)
    }
    v.toArray(out, i * 3)
  }
  return out
}

function helix(n: number) {
  const out = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    const t = rand(-1, 1)
    const a = t * 7
    const rung = i % 4 === 0
    const r = rung ? rand(-1, 1) * 1.5 : i % 2 ? 1.5 : -1.5
    out.set([Math.cos(a) * r + rand(-0.06, 0.06), t * 4, Math.sin(a) * r + rand(-0.06, 0.06)], i * 3)
  }
  return out
}

function waves(n: number) {
  const out = new Float32Array(n * 3)
  const cols = Math.ceil(Math.sqrt(n * 2.4))
  const rows = Math.ceil(n / cols)
  for (let i = 0; i < n; i++) {
    const x = ((i % cols) / cols - 0.5) * 18
    const z = (Math.floor(i / cols) / rows - 0.5) * 9
    out.set([x, Math.sin(x * 0.9) * 0.45 + Math.cos(z * 1.1 + x * 0.3) * 0.5, z], i * 3)
  }
  return out
}

// Turns any 2D drawing into a cloud of points with a little depth.
const drawn = (draw: Draw) => (n: number) => {
  const size = 240
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const c = canvas.getContext('2d', { willReadFrequently: true })!
  c.fillStyle = c.strokeStyle = '#fff'
  c.lineJoin = c.lineCap = 'round'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  draw(c)
  const px = c.getImageData(0, 0, size, size).data
  const hits: number[] = []
  for (let i = 0; i < size * size; i++) if (px[i * 4 + 3] > 128) hits.push(i)
  const out = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    const h = hits[Math.floor(Math.random() * hits.length)]
    out.set([((h % size) / size - 0.5) * 7 + rand(-0.02, 0.02), (0.5 - Math.floor(h / size) / size) * 7, rand(-0.35, 0.35)], i * 3)
  }
  return out
}

const shield = drawn((c) => {
  c.lineWidth = 13
  c.beginPath()
  c.moveTo(120, 22)
  c.bezierCurveTo(150, 44, 180, 52, 206, 54)
  c.bezierCurveTo(210, 130, 180, 190, 120, 220)
  c.bezierCurveTo(60, 190, 30, 130, 34, 54)
  c.bezierCurveTo(60, 52, 90, 44, 120, 22)
  c.stroke()
  c.lineWidth = 17
  c.beginPath()
  c.moveTo(82, 120)
  c.lineTo(110, 148)
  c.lineTo(162, 92)
  c.stroke()
})

const code = drawn((c) => {
  c.lineWidth = 18
  c.beginPath()
  c.moveTo(72, 66); c.lineTo(20, 120); c.lineTo(72, 174)
  c.moveTo(168, 66); c.lineTo(220, 120); c.lineTo(168, 174)
  c.moveTo(140, 48); c.lineTo(100, 192)
  c.stroke()
})

const cap = drawn((c) => {
  c.beginPath()
  c.moveTo(120, 52); c.lineTo(226, 100); c.lineTo(120, 148); c.lineTo(14, 100)
  c.fill()
  c.lineWidth = 12
  c.beginPath()
  c.moveTo(60, 134); c.lineTo(60, 172)
  c.quadraticCurveTo(120, 214, 180, 172)
  c.lineTo(180, 134)
  c.moveTo(212, 106); c.lineTo(212, 178)
  c.stroke()
})

const at = drawn((c) => {
  c.font = '700 230px Arial, sans-serif'
  c.fillText('@', 120, 118)
})

const looks: Record<string, Look> = {
  home: { x: 0, y: 0.5, scale: 1.12, alpha: 0.95, spin: true, make: globe },
  about: { x: 0.92, y: 0, scale: 1, alpha: 0.32, spin: true, make: helix },
  experience: { x: 0.62, y: 0.2, scale: 1, alpha: 0.3, make: shield },
  projects: { x: 0.62, y: 1.4, scale: 0.9, alpha: 0.6, make: code },
  skills: { x: 0, y: -1.6, scale: 1, alpha: 0.75, make: waves },
  education: { x: 0.62, y: 1, scale: 0.95, alpha: 0.4, make: cap },
  contact: { x: -0.5, y: -1.2, scale: 0.8, alpha: 0.5, make: at },
}

// The opening film tells what Shubham does: security first, then automation, then the globe.
const tall = window.innerWidth < window.innerHeight * 0.9
const film: Record<string, Look> = {
  shield: { x: 0, y: tall ? 0.6 : 1, scale: tall ? 1.15 : 0.88, alpha: 1, make: shield },
  code: { x: 0, y: tall ? 0.6 : 1, scale: tall ? 1.15 : 1, alpha: 1, make: code },
}
const page = document.documentElement
declare global {
  interface Window {
    endIntro?: () => void
    introTimer?: number
  }
}

const vertex = /* glsl */ `
  attribute vec3 to;
  attribute float seed;
  uniform float mixv, time, size, wave, reach, scan;
  uniform vec2 mouse;
  uniform vec3 shock; // where a tap landed, and seconds since
  varying float glow;
  void main() {
    float m = smoothstep(seed * .45, seed * .45 + .55, mixv);
    vec3 p = mix(position, to, m);
    float mid = sin(m * 3.1416);
    p += vec3(sin(seed * 91.), cos(seed * 57.), sin(seed * 33.)) * mid * 1.6;
    float beam = exp(-pow((p.y - scan) / .3, 2.)); // light that scans the shape in the opening
    p.z += beam * .5;
    p.y += sin(time * 1.1 + p.x * .8 + p.z * .6) * mix(.03, .28, wave);
    vec4 world = modelMatrix * vec4(p, 1.);
    vec2 away = world.xy - mouse;
    float d = length(away);
    float push = smoothstep(reach, 0., d);
    world.xy += away / max(d, .001) * push * reach * .65;
    world.z += push * reach * .7;
    vec2 off = world.xy - shock.xy;
    float far = length(off);
    float ring = exp(-pow((far - shock.z * reach * 4.) / (reach * .4), 2.)) * exp(-shock.z * 1.5);
    world.xy += off / max(far, .001) * ring * reach * .6;
    world.z += ring * reach * .6;
    vec4 view = viewMatrix * world;
    glow = beam * .8 + push * .5 + ring * .7 + smoothstep(-13., -7., view.z) * .75 + .15 + .25 * step(.96, seed) * (1. + sin(time * 3. + seed * 400.));
    gl_Position = projectionMatrix * view;
    gl_PointSize = size * (.7 + seed * .7 + push * .8 + ring * .8 + beam * .9) * (10. / -view.z);
  }
`
const fragment = /* glsl */ `
  uniform float alpha;
  varying float glow;
  void main() {
    float d = length(gl_PointCoord - .5);
    if (d > .5) discard;
    vec3 col = mix(vec3(.38, .62, .95), vec3(.86, .95, 1.), clamp(glow, 0., 1.));
    gl_FragColor = vec4(col, smoothstep(.5, .2, d) * alpha * clamp(glow, .2, 1.));
  }
`

export default function Scene({ section }: { section: string }) {
  const host = useRef<HTMLDivElement>(null)
  const go = useRef<(id: string) => void>(() => {})
  const current = useRef(section)

  useEffect(() => {
    current.current = section
    go.current(section)
  }, [section])

  useEffect(() => {
    const box = host.current!
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, powerPreference: 'low-power' })
    } catch {
      window.endIntro?.()
      return // no WebGL: the page works without the background
    }
    const small = window.innerWidth < 760
    const n = small ? 4200 : 7000
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    box.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 60)
    camera.position.z = 10

    const cache: Record<string, Float32Array> = {}
    const shape = (id: string) => (cache[id] ??= (film[id] ?? looks[id]).make(n))
    // Seconds into the film; null once it is over or when the page has already appeared.
    let opening: number | null = page.classList.contains('intro') ? 0 : null
    const seeds = Float32Array.from({ length: n }, Math.random)
    const geo = new THREE.BufferGeometry()
    const dust = () => Float32Array.from({ length: n * 3 }, (_, i) => rand(-1, 1) * [tall ? 4 : 7, tall ? 7 : 4, 2][i % 3])
    const from = new THREE.BufferAttribute(opening === null ? shape(current.current).slice() : dust(), 3)
    const to = new THREE.BufferAttribute(shape(opening === null ? current.current : 'shield').slice(), 3)
    geo.setAttribute('position', from)
    geo.setAttribute('to', to)
    geo.setAttribute('seed', new THREE.BufferAttribute(seeds, 1))
    const u = {
      mixv: { value: opening === null ? 1 : 0 }, scan: { value: 99 }, time: { value: 0 }, size: { value: 1 }, wave: { value: 0 }, alpha: { value: looks[current.current].alpha },
      mouse: { value: new THREE.Vector2(99, 99) }, shock: { value: new THREE.Vector3(0, 0, 99) }, reach: { value: 1.7 },
    }
    const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false })
    const points = new THREE.Points(geo, mat)
    points.frustumCulled = false
    scene.add(points)

    let half = 1
    let fit = 1
    let look = opening === null ? looks[current.current] : film.shield
    let rot = 0
    let spin = 0 // speed left over from a swipe
    let held: { id: number; x: number; far: number; at: number } | null = null
    const mouse = new THREE.Vector2(99, 99)
    const tilt = new THREE.Vector2()

    const place = (k: number) => {
      const upright = camera.aspect < 0.9
      const x = upright ? look.x * 0.35 : look.x
      points.position.x += (x * half - points.position.x) * k
      points.position.y += (look.y - points.position.y) * k
      points.scale.setScalar(points.scale.x + (look.scale * fit - points.scale.x) * k)
      // On an upright screen the shape is small and sits behind the text, so it needs more light, not less.
      u.alpha.value += ((upright ? Math.max(0.48, look.alpha) : look.alpha) - u.alpha.value) * k
      u.wave.value += ((look === looks.skills ? 1 : 0) - u.wave.value) * k
    }

    const render = () => renderer.render(scene, camera)
    const size = () => {
      const w = box.clientWidth
      const h = box.clientHeight
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      half = Math.tan((22.5 * Math.PI) / 180) * 10 * camera.aspect
      fit = Math.min(1, Math.max(0.55, camera.aspect * 0.85))
      u.size.value = Math.max(3, (h / 860) * 3.1) * renderer.getPixelRatio()
    }

    const morph = (id: string) => {
      const next = film[id] ?? looks[id]
      if (!next || next === look) return
      look = next
      const f = from.array as Float32Array
      const t = to.array as Float32Array
      for (let i = 0; i < n; i++) {
        const s = seeds[i] * 0.45
        let m = Math.min(1, Math.max(0, (u.mixv.value - s) / 0.55))
        m = m * m * (3 - 2 * m)
        for (let k = i * 3; k < i * 3 + 3; k++) f[k] += (t[k] - f[k]) * m
      }
      t.set(shape(id))
      from.needsUpdate = to.needsUpdate = true
      u.mixv.value = 0
    }

    go.current = (id) => opening === null && morph(id)

    const skips = ['pointerdown', 'keydown', 'wheel'] as const
    const finish = () => {
      if (opening === null) return
      opening = null
      u.scan.value = 99
      window.endIntro?.()
      skips.forEach((e) => window.removeEventListener(e, finish))
      morph(current.current)
    }
    if (opening !== null) {
      clearTimeout(window.introTimer)
      window.introTimer = window.setTimeout(finish, 6000) // e.g. opened in a background tab
      skips.forEach((e) => window.addEventListener(e, finish, { passive: true }))
      page.classList.add('film-on', 'film-1')
    }
    // Shield, scanned from the top at 0.8 s; code from 1.4 s, scanned at 2 s; the page's own shape from 2.4 s.
    const play = (dt: number) => {
      const before = opening!
      const now = (opening = before + dt)
      const at = (t: number) => before < t && now >= t
      const start = now < 1.6 ? 0.8 : 2
      u.scan.value = now < 0.8 ? 99 : 3.6 - ((now - start) / 0.5) * 7.2
      if (at(1.4)) {
        morph('code')
        page.classList.replace('film-1', 'film-2')
      }
      if (at(2.4)) {
        morph(current.current)
        u.shock.value.set(0, 0.6, 0)
        page.classList.remove('film-2')
      }
      if (now >= 2.95) finish()
    }

    const spot = (e: PointerEvent) => {
      const h = box.clientHeight
      const unit = (2 * Math.tan((22.5 * Math.PI) / 180) * 10) / h
      return [(e.clientX - box.clientWidth / 2) * unit, (h / 2 - e.clientY) * unit] as const
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') tilt.set((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2)
      else if (held?.id !== e.pointerId) return
      mouse.set(...spot(e))
      if (held?.id !== e.pointerId) return
      const turn = ((e.clientX - held.x) / Math.min(window.innerWidth, 700)) * Math.PI * 1.3
      const dt = Math.max(8, e.timeStamp - held.at) / 1000
      rot += turn
      spin += (turn / dt - spin) * 0.4
      held = { id: held.id, x: e.clientX, far: held.far + Math.abs(e.clientX - held.x), at: e.timeStamp }
    }
    // A tap sends a wave through the shape, a sideways swipe spins it. Controls keep their own gestures.
    const down = (e: PointerEvent) => {
      if (e.button || (e.target as Element).closest?.('a, button, input, textarea, select, label, dialog, .chip, .field, .cards')) return
      if (e.pointerType === 'mouse' && !(e.target as Element).closest('.hero')) return
      held = { id: e.pointerId, x: e.clientX, far: 0, at: e.timeStamp }
      spin = 0
      const [x, y] = spot(e)
      mouse.set(x, y)
      if (e.pointerType !== 'mouse') u.mouse.value.copy(mouse)
    }
    const up = (e: PointerEvent) => {
      if (held?.id !== e.pointerId) return
      if (e.timeStamp - held.at > 90) spin = 0
      if (e.type === 'pointerup' && held.far < 8) u.shock.value.set(...spot(e), 0)
      held = null
      if (e.pointerType !== 'mouse') mouse.set(99, 99)
    }

    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      u.time.value += dt
      u.mixv.value = Math.min(1, u.mixv.value + dt / (opening === null ? 1.5 : 0.75))
      if (opening !== null) play(dt)
      u.shock.value.z += dt
      u.reach.value = points.scale.x * 1.5
      if (!held) {
        rot += spin * dt
        spin *= Math.exp(-dt * 1.4)
      }
      if (look.spin) rot += dt * 0.16
      else if (!held && Math.abs(spin) < 2) rot += (Math.round(rot / (Math.PI * 2)) * Math.PI * 2 - rot) * Math.min(1, dt * 3)
      points.rotation.y = rot + tilt.x * 0.22
      points.rotation.x += (-tilt.y * 0.16 - points.rotation.x) * 0.06
      u.mouse.value.lerp(mouse, mouse.x > 90 ? 1 : 0.16)
      place(Math.min(1, dt * 3))
      render()
      raf = requestAnimationFrame(tick)
    }

    size()
    place(1)
    render()
    // Always start: browsers pause this by themselves in the background, and some iPhone
    // in-app browsers report the page as hidden while it is opening.
    raf = requestAnimationFrame(tick)
    window.addEventListener('resize', size)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      cancelAnimationFrame(raf)
      go.current = () => {}
      skips.forEach((e) => window.removeEventListener(e, finish))
      window.removeEventListener('resize', size)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      geo.dispose()
      mat.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return <div ref={host} className="scene" aria-hidden="true" />
}
