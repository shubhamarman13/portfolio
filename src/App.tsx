import { lazy, Suspense, useEffect, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import Dock from './components/Dock'
import Hero from './components/Hero'
import { About, Education, Experience } from './components/Story'
import Projects from './components/Projects'
import SkillField from './components/SkillField'
import Contact from './components/Contact'
import Terminal from './components/Terminal'

const Scene = lazy(() => import('./components/Scene'))

export default function App() {
  const [section, setSection] = useState('home')
  const [terminal, setTerminal] = useState(false)

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setTerminal((t) => !t)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])

  return (
    <MotionConfig reducedMotion="never">
      <Suspense fallback={null}>
        <Scene section={section} />
      </Suspense>
      <main>
        <Hero />
        <About />
        <Experience />
        <Projects />
        <SkillField />
        <Education />
        <Contact />
      </main>
      <Dock active={section} onActive={setSection} onTerminal={() => setTerminal(true)} />
      <Terminal open={terminal} onClose={() => setTerminal(false)} />
    </MotionConfig>
  )
}
