import { useEffect, useLayoutEffect, useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { FileText, Mail } from 'lucide-react'
import { portfolioData } from '../data/portfolioData'

const chips = [
  { label: 'Palo Alto', x: 9, y: 48, depth: 34 },
  { label: 'Python', x: 19, y: 61, depth: 60 },
  { label: 'Zscaler', x: 77, y: 46, depth: 48 },
  { label: 'Automation', x: 71, y: 60, depth: 70 },
  { label: 'Firewalls', x: 85, y: 56, depth: 26 },
]

// Letters widen and get heavier as the pointer comes close (variable font axes).
function Stretchy({ text, className }: { text: string; className: string }) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) return
    const letters = Array.from(ref.current!.children) as HTMLElement[]
    let raf = 0
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const near = letters.map((l) => {
          const r = l.getBoundingClientRect()
          const d = Math.hypot(e.clientX - (r.left + r.width / 2), (e.clientY - (r.top + r.height / 2)) * 0.7)
          return Math.max(0, 1 - d / (window.innerWidth * 0.24))
        })
        letters.forEach((l, i) => {
          l.style.fontVariationSettings = `"wdth" ${76 + near[i] * 44}, "wght" ${800 + near[i] * 100}`
        })
      })
    }
    window.addEventListener('pointermove', move)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', move)
    }
  }, [])

  return (
    <span ref={ref} className={className} aria-hidden="true">
      {text.split('').map((c, i) => (
        <span key={i}>{c}</span>
      ))}
    </span>
  )
}

export default function Hero() {
  const hero = useRef<HTMLElement>(null)
  const copy = useRef<HTMLDivElement>(null)
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const x = useSpring(px, { stiffness: 60, damping: 18 })
  const y = useSpring(py, { stiffness: 60, damping: 18 })

  // Tells the CSS how tall the text block is, so the surname always sits above it.
  useLayoutEffect(() => {
    const measure = () => hero.current!.style.setProperty('--copy', `${copy.current!.offsetHeight}px`)
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(copy.current!)
    return () => watch.disconnect()
  }, [])

  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    px.set(e.clientX / window.innerWidth - 0.5)
    py.set(e.clientY / window.innerHeight - 0.5)
  }

  return (
    <section id="home" ref={hero} className="hero" onPointerMove={move}>
      <motion.div className="hero-light" style={{ x: useTransform(x, (v) => v * 500), y: useTransform(y, (v) => v * 300) }} />

      <h1 aria-label={portfolioData.name}>
        <motion.span className="layer back" style={{ x: useTransform(x, (v) => v * -40), y: useTransform(y, (v) => v * -20) }}>
          <Stretchy text="Shubham" className="word" />
        </motion.span>

        <motion.span className="layer person" style={{ x: useTransform(x, (v) => v * 24), y: useTransform(y, (v) => 6 + v * 10) }}>
          <motion.img
            src={`${import.meta.env.BASE_URL}images/hero-cutout.webp`}
            alt=""
            width={900}
            height={1068}
            draggable={false}
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
          />
        </motion.span>

        <motion.span className="layer front" style={{ x: useTransform(x, (v) => v * 56), y: useTransform(y, (v) => v * 26) }}>
          <Stretchy text="Arman" className="word" />
        </motion.span>
      </h1>

      <div className="hero-chips" aria-hidden="true">
        {chips.map((c, i) => (
          <Chip key={c.label} {...c} i={i} mx={x} my={y} />
        ))}
      </div>

      <div ref={copy} className="hero-copy">
        <p>
          Associate Software Engineer at Accenture, working in network security and building the tools that automate it. Founder
          of The Upcoming Programmer.
        </p>
        <div className="actions">
          <a className="btn primary" href="#contact">
            <Mail size={18} /> Get in touch
          </a>
          <a className="btn line" href={portfolioData.resumeLink} download>
            <FileText size={18} /> Resume
          </a>
        </div>
      </div>
    </section>
  )
}

type ChipProps = (typeof chips)[number] & {
  i: number
  mx: ReturnType<typeof useSpring>
  my: ReturnType<typeof useSpring>
}

function Chip({ label, x, y, depth, i, mx, my }: ChipProps) {
  return (
    <motion.div
      className="chip-spot"
      style={{ left: `${x}%`, top: `${y}%`, x: useTransform(mx, (v) => v * depth), y: useTransform(my, (v) => v * depth) }}
    >
      <motion.div
        animate={{ y: [0, -12, 0] }}
        transition={{ duration: 4 + i * 0.7, repeat: Infinity, ease: 'easeInOut' }}
      >
        <motion.div
          className="chip"
          drag
          dragSnapToOrigin
          whileHover={{ scale: 1.12, rotate: i % 2 ? 4 : -4 }}
          whileDrag={{ scale: 1.2 }}
        >
          {label}
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
