import { useEffect, useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { Briefcase, FolderCode, GraduationCap, Home, Mail, Sparkles, SquareTerminal, User, type LucideIcon } from 'lucide-react'

const items: { id: string; label: string; icon: LucideIcon }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'about', label: 'About', icon: User },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'projects', label: 'Projects', icon: FolderCode },
  { id: 'skills', label: 'Skills', icon: Sparkles },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'contact', label: 'Contact', icon: Mail },
]

type DockProps = { active: string; onActive: (id: string) => void; onTerminal: () => void }

export default function Dock({ active, onActive, onTerminal }: DockProps) {
  const mouse = useMotionValue(-9999)

  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && onActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    items.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) seen.observe(el)
    })
    return () => seen.disconnect()
  }, [onActive])

  return (
    <nav
      className="dock"
      aria-label="Sections"
      onPointerMove={(e) => e.pointerType === 'mouse' && mouse.set(e.clientX)}
      onPointerLeave={() => mouse.set(-9999)}
    >
      {items.map((item) => (
        <DockItem key={item.id} {...item} mouse={mouse} active={active === item.id} />
      ))}
      <button className="term-btn" aria-label="Open the terminal" onClick={onTerminal}>
        <SquareTerminal size={20} />
        <span className="tip">Terminal, Ctrl K</span>
      </button>
    </nav>
  )
}

type ItemProps = (typeof items)[number] & { mouse: MotionValue<number>; active: boolean }

function DockItem({ id, label, icon: Icon, mouse, active }: ItemProps) {
  const ref = useRef<HTMLAnchorElement>(null)
  const size = useTransform(mouse, (m) => {
    const r = ref.current?.getBoundingClientRect()
    if (!r) return 44
    const d = Math.abs(m - (r.left + r.width / 2))
    return 44 + Math.max(0, 1 - d / 130) * 24
  })
  const spring = useSpring(size, { stiffness: 320, damping: 24 })

  return (
    <motion.a
      ref={ref}
      href={`#${id}`}
      aria-label={label}
      aria-current={active ? 'true' : undefined}
      style={{ width: spring, height: spring }}
    >
      <Icon size={20} />
      <span className="tip">{label}</span>
    </motion.a>
  )
}
