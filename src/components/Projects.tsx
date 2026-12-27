import { useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { ArrowUpRight, Github } from 'lucide-react'
import { useMotion } from '../motion'
import { portfolioData, youtube } from '../data/portfolioData'
import { FirewallDemo, HealthDemo, IocDemo } from './SecurityDemos'

const units = [
  { name: 'Weight', from: 'kg', to: 'lb', max: 120, start: 65, fn: (v: number) => v * 2.20462 },
  { name: 'Distance', from: 'km', to: 'mi', max: 100, start: 42, fn: (v: number) => v * 0.621371 },
  { name: 'Heat', from: '°C', to: '°F', max: 100, start: 37, fn: (v: number) => v * 1.8 + 32 },
]

function Converter() {
  const [u, setU] = useState(0)
  const [v, setV] = useState(units[0].start)
  const unit = units[u]
  return (
    <div className="demo">
      <div className="mini-tabs" role="group" aria-label="Unit type">
        {units.map((x, i) => (
          <button key={x.name} aria-pressed={u === i} onClick={() => { setU(i); setV(x.start) }}>
            {x.name}
          </button>
        ))}
      </div>
      <output htmlFor="convert">
        {v} {unit.from} <span>=</span> {unit.fn(v).toFixed(1)} {unit.to}
      </output>
      <input id="convert" type="range" min={0} max={unit.max} value={v} onChange={(e) => setV(+e.target.value)} aria-label={`Value in ${unit.from}`} />
    </div>
  )
}

function Atm() {
  const [pin, setPin] = useState('')
  const open = pin.length === 4
  return (
    <div className="demo atm">
      <div className="screen" aria-live="polite">
        {open ? 'Welcome. Demo balance ₹5,000' : pin ? '•'.repeat(pin.length).padEnd(4, '–') : 'Enter any 4 digits'}
      </div>
      <div className="keys">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Clear', '0'].map((k) => (
          <button key={k} onClick={() => setPin(k === 'Clear' ? '' : open ? k : pin + k)}>
            {k}
          </button>
        ))}
      </div>
    </div>
  )
}

// Least-squares fit that updates as points are added.
function FitLine() {
  const seed = [[30, 118], [70, 96], [110, 104], [160, 70], [210, 62], [260, 36]]
  const [pts, setPts] = useState(seed)
  const n = pts.length
  const mx = pts.reduce((s, p) => s + p[0], 0) / n
  const my = pts.reduce((s, p) => s + p[1], 0) / n
  const den = pts.reduce((s, p) => s + (p[0] - mx) ** 2, 0) || 1
  const m = pts.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / den
  const at = (x: number) => my + m * (x - mx)
  return (
    <div className="demo">
      <svg
        viewBox="0 0 300 150"
        role="img"
        aria-label="Sample scatter plot with a line fitted to the points"
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          const p = [((e.clientX - r.left) / r.width) * 300, ((e.clientY - r.top) / r.height) * 150]
          setPts([...pts.slice(-14), p])
        }}
      >
        <motion.line x1={0} x2={300} animate={{ y1: at(0), y2: at(300) }} initial={false} stroke="var(--ice-deep)" strokeWidth={4} />
        {pts.map((p, i) => (
          <circle key={i} cx={p[0]} cy={p[1]} r={6} fill="var(--text)" />
        ))}
      </svg>
      <p className="hint">
        Sample data. Tap to add a point and the line refits.{' '}
        <button className="textlink" onClick={() => setPts(seed)}>Reset</button>
      </p>
    </div>
  )
}

const demos: Record<string, React.ReactNode> = {
  ioc: <IocDemo />,
  firewall: <FirewallDemo />,
  health: <HealthDemo />,
  converter: <Converter />,
  atm: <Atm />,
  ml: <FitLine />,
  youtube: (
    <div className="demo big">
      <strong>{youtube.views}</strong>
      <span>views across {youtube.videos} videos</span>
    </div>
  ),
}

function Card({ p }: { p: (typeof portfolioData.projects)[number] }) {
  const { still } = useMotion()
  const mx = useMotionValue(0.5)
  const my = useMotionValue(0.5)
  const rx = useSpring(useTransform(my, [0, 1], [5, -5]), { stiffness: 200, damping: 20 })
  const ry = useSpring(useTransform(mx, [0, 1], [-5, 5]), { stiffness: 200, damping: 20 })
  const glare = useTransform([mx, my], ([a, b]: number[]) => `radial-gradient(420px circle at ${a * 100}% ${b * 100}%, rgb(155 209 255 / .22), transparent 70%)`)
  const code = p.githubLink !== '#' && p.githubLink !== portfolioData.socials.github ? p.githubLink : ''
  const live = p.liveLink && p.liveLink !== '#' ? p.liveLink : ''

  return (
    <motion.article
      className={`card ${p.id}`}
      initial={{ y: 50, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
      style={still ? undefined : { rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        mx.set((e.clientX - r.left) / r.width)
        my.set((e.clientY - r.top) / r.height)
      }}
      onPointerLeave={() => { mx.set(0.5); my.set(0.5) }}
    >
      <motion.div className="glare" style={{ background: glare }} />
      <div className="card-text">
        <h3>{p.title}</h3>
        <p>{p.description}</p>
        <p className="tech">{p.tech.join(', ')}</p>
        {(code || live) && (
          <div className="links">
            {live && <a href={live} target="_blank" rel="noopener noreferrer">Visit <ArrowUpRight size={18} /></a>}
            {code && <a href={code} target="_blank" rel="noopener noreferrer"><Github size={18} /> Code</a>}
          </div>
        )}
      </div>
      {demos[p.id]}
    </motion.article>
  )
}

export default function Projects() {
  return (
    <section id="projects" className="band">
      <div className="wrap">
        <h2>Projects, some you can try right here</h2>
        <div className="cards">
          {portfolioData.projects.map((p) => (
            <Card key={p.id} p={p} />
          ))}
        </div>
      </div>
    </section>
  )
}
