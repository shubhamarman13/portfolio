import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { MotionConfig } from 'framer-motion'

const Ctx = createContext({ still: false, toggle: () => {} })
export const useMotion = () => useContext(Ctx)

// Motion is on for every visitor until they switch it off; the choice is remembered on their device.
export function MotionProvider({ children }: { children: ReactNode }) {
  const [on, setOn] = useState(() => {
    try {
      return localStorage.getItem('motion') !== 'off'
    } catch {
      return true
    }
  })
  const still = !on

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
    <Ctx.Provider value={{ still, toggle }}>
      <MotionConfig reducedMotion={still ? 'always' : 'never'}>{children}</MotionConfig>
    </Ctx.Provider>
  )
}
