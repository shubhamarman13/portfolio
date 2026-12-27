import { useEffect, useRef, useState } from 'react'
import { useMotion } from '../motion'
import { portfolioData } from '../data/portfolioData'

type Body = { x: number; y: number; vx: number; vy: number; w: number; h: number; held: boolean }

// Skill chips that drift, bump into each other, dodge the pointer and can be thrown.
export default function SkillField() {
  const field = useRef<HTMLUListElement>(null)
  const chips = useRef<(HTMLLIElement | null)[]>([])
  const gravity = useRef(false)
  const [dropped, setDropped] = useState(false)
  const [category, setCategory] = useState('all')
  const { still } = useMotion()

  useEffect(() => {
    const box = field.current
    if (!box || still) return

    let W = box.clientWidth
    let H = box.clientHeight
    const cols = Math.max(2, Math.floor(W / 190))
    const bodies: Body[] = chips.current.map((el, i) => {
      const w = el!.offsetWidth
      const h = el!.offsetHeight
      const rows = Math.ceil(chips.current.length / cols)
      return {
        x: Math.min(W - w, ((i % cols) / cols) * W + 8),
        y: (Math.floor(i / cols) / rows) * (H - h) + 8,
        vx: Math.cos(i * 2.4) * 0.5,
        vy: Math.sin(i * 2.4) * 0.5,
        w,
        h,
        held: false,
      }
    })

    const mouse = { x: -999, y: -999 }
    let held: Body | null = null
    let grab = { x: 0, y: 0 }
    let raf = 0

    const step = () => {
      for (const b of bodies) {
        if (b.held) continue
        const cx = b.x + b.w / 2
        const cy = b.y + b.h / 2
        const dx = cx - mouse.x
        const dy = cy - mouse.y
        const d = Math.hypot(dx, dy) || 1
        if (!held && d < 120) {
          const push = (1 - d / 120) * 0.9
          b.vx += (dx / d) * push
          b.vy += (dy / d) * push
        }
        if (gravity.current) {
          b.vy += 0.45
          b.vx *= 0.985
        } else {
          const speed = Math.hypot(b.vx, b.vy) || 0.01
          const target = speed > 0.6 ? 0.975 : 1.02
          b.vx *= target
          b.vy *= target
        }
        b.x += b.vx
        b.y += b.vy
        const bounce = gravity.current ? 0.4 : 0.9
        if (b.x < 0) { b.x = 0; b.vx = Math.abs(b.vx) * bounce }
        if (b.x > W - b.w) { b.x = W - b.w; b.vx = -Math.abs(b.vx) * bounce }
        if (b.y < 0) { b.y = 0; b.vy = Math.abs(b.vy) * bounce }
        if (b.y > H - b.h) { b.y = H - b.h; b.vy = -Math.abs(b.vy) * bounce }
      }

      // Push overlapping chips apart along the shallower axis.
      for (let i = 0; i < bodies.length; i++) {
        for (let j = i + 1; j < bodies.length; j++) {
          const a = bodies[i]
          const b = bodies[j]
          const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)
          const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y)
          if (ox <= 0 || oy <= 0) continue
          const axis = ox < oy ? 'x' : 'y'
          const v = axis === 'x' ? 'vx' : 'vy'
          const size = axis === 'x' ? 'w' : 'h'
          const sign = a[axis] + a[size] / 2 < b[axis] + b[size] / 2 ? 1 : -1
          const shift = Math.min(ox, oy) / 2
          if (!a.held) a[axis] -= sign * shift * (b.held ? 2 : 1)
          if (!b.held) b[axis] += sign * shift * (a.held ? 2 : 1)
          const va = a[v]
          a[v] = b[v] * 0.8
          b[v] = va * 0.8
        }
      }

      bodies.forEach((b, i) => {
        const el = chips.current[i]
        if (el) el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0)`
      })
      raf = requestAnimationFrame(step)
    }

    const at = (e: PointerEvent) => {
      const r = box.getBoundingClientRect()
      return { x: e.clientX - r.left, y: e.clientY - r.top }
    }
    const down = (e: PointerEvent) => {
      const i = chips.current.findIndex((el) => el?.contains(e.target as Node))
      if (i < 0) return
      const p = at(e)
      held = bodies[i]
      held.held = true
      grab = { x: p.x - held.x, y: p.y - held.y }
      box.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      const p = at(e)
      if (e.pointerType === 'mouse') Object.assign(mouse, p)
      if (!held) return
      const x = Math.max(0, Math.min(W - held.w, p.x - grab.x))
      const y = Math.max(0, Math.min(H - held.h, p.y - grab.y))
      held.vx = (x - held.x) * 0.6
      held.vy = (y - held.y) * 0.6
      held.x = x
      held.y = y
    }
    const up = () => {
      if (held) held.held = false
      held = null
    }
    const leave = () => Object.assign(mouse, { x: -999, y: -999 })

    box.addEventListener('pointerdown', down)
    box.addEventListener('pointermove', move)
    box.addEventListener('pointerup', up)
    box.addEventListener('pointercancel', up)
    box.addEventListener('pointerleave', leave)

    const resize = new ResizeObserver(() => {
      W = box.clientWidth
      H = box.clientHeight
      bodies.forEach((b, i) => {
        b.w = chips.current[i]?.offsetWidth ?? b.w
        b.h = chips.current[i]?.offsetHeight ?? b.h
      })
    })
    resize.observe(box)

    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf)
      if (entry.isIntersecting) raf = requestAnimationFrame(step)
    })
    seen.observe(box)

    return () => {
      cancelAnimationFrame(raf)
      chips.current.forEach((el) => el && (el.style.transform = ''))
      resize.disconnect()
      seen.disconnect()
      box.removeEventListener('pointerdown', down)
      box.removeEventListener('pointermove', move)
      box.removeEventListener('pointerup', up)
      box.removeEventListener('pointercancel', up)
      box.removeEventListener('pointerleave', leave)
    }
  }, [still])

  return (
    <section id="skills" className="band">
      <div className="wrap">
        <div className="head-row">
          <div>
            <h2>Skills you can throw around</h2>
            <p className="lede">{still ? 'Pick a group to highlight it.' : 'Drag a chip, chase it with your cursor, or let them all fall.'}</p>
          </div>
          {!still && (
            <button
              className="btn light"
              aria-pressed={dropped}
              onClick={() => {
                gravity.current = !dropped
                setDropped(!dropped)
              }}
            >
              {dropped ? 'Let them float' : 'Turn on gravity'}
            </button>
          )}
        </div>

        <div className="filters" role="group" aria-label="Highlight a skill group">
          {portfolioData.skillCategories.map((c) => (
            <button key={c.key} aria-pressed={category === c.key} onClick={() => setCategory(c.key)}>
              {c.label}
            </button>
          ))}
        </div>

        <ul ref={field} className={still ? 'field still' : 'field'}>
          {portfolioData.skills.map((s, i) => (
            <li
              key={s.name}
              ref={(el) => {
                chips.current[i] = el
              }}
              className={category === 'all' ? '' : category === s.category ? 'lit' : 'dim'}
            >
              {s.name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
