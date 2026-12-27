import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useMotion } from '../motion'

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

const vertex = /* glsl */ `
  attribute vec3 to;
  attribute float seed;
  uniform float mixv, time, size, wave;
  uniform vec2 mouse;
  varying float glow;
  void main() {
    float m = smoothstep(seed * .45, seed * .45 + .55, mixv);
    vec3 p = mix(position, to, m);
    float mid = sin(m * 3.1416);
    p += vec3(sin(seed * 91.), cos(seed * 57.), sin(seed * 33.)) * mid * 1.6;
    p.y += sin(time * 1.1 + p.x * .8 + p.z * .6) * mix(.03, .28, wave);
    vec4 world = modelMatrix * vec4(p, 1.);
    vec2 away = world.xy - mouse;
    float d = length(away);
    float push = smoothstep(1.7, 0., d);
    world.xy += away / max(d, .001) * push * 1.1;
    world.z += push * 1.2;
    vec4 view = viewMatrix * world;
    glow = push + smoothstep(-13., -7., view.z) * .75 + .15 + .25 * step(.96, seed) * (1. + sin(time * 3. + seed * 400.));
    gl_Position = projectionMatrix * view;
    gl_PointSize = size * (.7 + seed * .7 + push * 1.5) * (10. / -view.z);
  }
`
const fragment = /* glsl */ `
  uniform float alpha;
  varying float glow;
  void main() {
    float d = length(gl_PointCoord - .5);
    if (d > .5) discard;
    vec3 col = mix(vec3(.36, .52, .72), vec3(.86, .95, 1.), clamp(glow, 0., 1.));
    gl_FragColor = vec4(col, smoothstep(.5, .2, d) * alpha * clamp(glow, .2, 1.));
  }
`

export default function Scene({ section }: { section: string }) {
  const host = useRef<HTMLDivElement>(null)
  const go = useRef<(id: string) => void>(() => {})
  const current = useRef(section)
  const { still } = useMotion()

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
      return // no WebGL: the page works without the background
    }
    const small = window.innerWidth < 760
    const n = small ? 3200 : 7000
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    box.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 60)
    camera.position.z = 10

    const cache: Record<string, Float32Array> = {}
    const shape = (id: string) => (cache[id] ??= looks[id].make(n))
    const seeds = Float32Array.from({ length: n }, Math.random)
    const geo = new THREE.BufferGeometry()
    const from = new THREE.BufferAttribute(shape(current.current).slice(), 3)
    const to = new THREE.BufferAttribute(shape(current.current).slice(), 3)
    geo.setAttribute('position', from)
    geo.setAttribute('to', to)
    geo.setAttribute('seed', new THREE.BufferAttribute(seeds, 1))
    const u = {
      mixv: { value: 1 }, time: { value: 0 }, size: { value: 1 }, wave: { value: 0 }, alpha: { value: looks[current.current].alpha },
      mouse: { value: new THREE.Vector2(99, 99) },
    }
    const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false })
    const points = new THREE.Points(geo, mat)
    points.frustumCulled = false
    scene.add(points)

    let half = 1
    let fit = 1
    let look = looks[current.current]
    let rot = 0
    const mouse = new THREE.Vector2(99, 99)
    const tilt = new THREE.Vector2()

    const place = (k: number) => {
      const x = small ? look.x * 0.35 : look.x
      points.position.x += (x * half - points.position.x) * k
      points.position.y += (look.y - points.position.y) * k
      points.scale.setScalar(points.scale.x + (look.scale * fit - points.scale.x) * k)
      u.alpha.value += (look.alpha * (small && look !== looks.home ? 0.6 : 1) - u.alpha.value) * k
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
      u.size.value = (h / 860) * 3.1 * renderer.getPixelRatio()
      if (still) {
        place(1)
        render()
      }
    }

    go.current = (id) => {
      const next = looks[id]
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
      u.mixv.value = still ? 1 : 0
      if (still) {
        points.rotation.set(0, 0, 0)
        place(1)
        render()
      }
    }

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const x = (e.clientX / window.innerWidth) * 2 - 1
      const y = 1 - (e.clientY / window.innerHeight) * 2
      tilt.set(x, y)
      mouse.set(x * half, y * Math.tan((22.5 * Math.PI) / 180) * 10)
    }

    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      u.time.value += dt
      u.mixv.value = Math.min(1, u.mixv.value + dt / 1.5)
      if (look.spin) rot += dt * 0.16
      else rot += (Math.round(rot / (Math.PI * 2)) * Math.PI * 2 - rot) * Math.min(1, dt * 3)
      points.rotation.y = rot + tilt.x * 0.22
      points.rotation.x += (-tilt.y * 0.16 - points.rotation.x) * 0.06
      u.mouse.value.lerp(mouse, mouse.x > 90 ? 1 : 0.16)
      place(Math.min(1, dt * 3))
      render()
      raf = requestAnimationFrame(tick)
    }
    const visible = () => {
      cancelAnimationFrame(raf)
      last = performance.now()
      if (!document.hidden && !still) raf = requestAnimationFrame(tick)
    }

    size()
    place(1)
    render()
    visible()
    window.addEventListener('resize', size)
    window.addEventListener('pointermove', move)
    document.addEventListener('visibilitychange', visible)
    return () => {
      cancelAnimationFrame(raf)
      go.current = () => {}
      window.removeEventListener('resize', size)
      window.removeEventListener('pointermove', move)
      document.removeEventListener('visibilitychange', visible)
      geo.dispose()
      mat.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [still])

  return <div ref={host} className="scene" aria-hidden="true" />
}
