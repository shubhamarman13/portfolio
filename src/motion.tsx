import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { MotionConfig, useReducedMotion } from 'framer-motion'

const Ctx = createContext({ still: false, asked: false, toggle: () => {} })
export const useMotion = () => useContext(Ctx)

// Follows the device's "reduce motion" setting, and lets a visitor switch motion back on for this site.
export function MotionProvider({ children }: { children: ReactNode }) {
  const asked = !!useReducedMotion()
  const [on, setOn] = useState(() => {
    try {
      return localStorage.getItem('motion') === 'on'
    } catch {
      return false
    }
  })
  const still = asked && !on

  useEffect(() => {
    document.documentElement.classList.toggle('still', still)
  }, [still])

  const toggle = () => {
    try {
      localStorage.setItem('motion', on ? 'off' : 'on')
    } catch {
      /* private mode: the choice lasts for this visit */
    }
    setOn(!on)
  }

  return (
    <Ctx.Provider value={{ still, asked, toggle }}>
      <MotionConfig reducedMotion={still ? 'always' : 'never'}>{children}</MotionConfig>
    </Ctx.Provider>
  )
}
