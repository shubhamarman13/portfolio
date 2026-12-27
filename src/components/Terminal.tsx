import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { portfolioData as d, youtube } from '../data/portfolioData'

const go = (id: string) => document.getElementById(id)?.scrollIntoView()
const sections = ['home', 'about', 'experience', 'projects', 'skills', 'education', 'contact']
const quick = ['help', 'whoami', 'tools', 'awards', 'scan', 'hire']

function run(raw: string): string {
  const [cmd, arg = ''] = raw.trim().toLowerCase().split(/\s+/)
  switch (cmd) {
    case 'help':
      return 'whoami    who I am\ntools     what I built at Accenture\nskills    what I work with\nawards    honours so far\nyoutube   channel numbers\nscan      check this visitor\ngoto X    jump to a section\nhire      write to me\nclear     empty the screen'
    case 'whoami':
      return `${d.name}\n${d.title}\nNetwork security, Palo Alto, Zscaler, automation.`
    case 'tools':
      return d.projects.filter((p) => ['ioc', 'firewall', 'health'].includes(p.id)).map((p) => `${p.title}\n  ${p.description}`).join('\n')
    case 'skills':
      return d.skills.map((s) => s.name).join(', ')
    case 'awards':
      return d.honors.join('\n')
    case 'youtube':
      return `${youtube.subscribers} subscribers, ${youtube.videos} videos, ${youtube.views} views`
    case 'scan':
      return 'Source: you\nReputation: curious\nRisk: low\nAction: allow, and say hello'
    case 'goto':
      if (!sections.includes(arg)) return `Try one of: ${sections.join(', ')}`
      go(arg)
      return `Opening ${arg}`
    case 'hire':
      go('contact')
      return 'Good choice. The form is open behind this window.'
    default:
      return `${cmd}: command not found. Type help.`
  }
}

export default function Terminal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const log = useRef<HTMLDivElement>(null)
  const [lines, setLines] = useState<{ cmd: string; out: string }[]>([{ cmd: 'whoami', out: run('whoami') }])
  const [text, setText] = useState('')
  const [back, setBack] = useState(0)

  useEffect(() => {
    if (open) {
      dialog.current?.showModal()
      input.current?.focus()
    } else dialog.current?.close()
  }, [open])
  useEffect(() => {
    log.current?.scrollTo(0, log.current.scrollHeight)
  }, [lines])

  const send = (cmd: string) => {
    if (!cmd.trim()) return
    setText('')
    setBack(0)
    setLines(cmd.trim() === 'clear' ? [] : [...lines, { cmd, out: run(cmd) }])
  }

  return (
    <dialog ref={dialog} className="terminal" aria-label="Terminal" onClose={onClose} onClick={(e) => e.target === dialog.current && onClose()}>
      <div className="term-in">
        <header>
          <span>shubham@portfolio</span>
          <button aria-label="Close terminal" onClick={onClose}><X size={20} /></button>
        </header>
        <div className="log" ref={log} aria-live="polite">
          {lines.map((l, i) => (
            <div key={i}>
              <b>$ {l.cmd}</b>
              <pre>{l.out}</pre>
            </div>
          ))}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); send(text) }}>
          <label htmlFor="term">$</label>
          <input
            id="term"
            ref={input}
            value={text}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder="Type help"
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'ArrowUp' || !lines.length) return
              e.preventDefault()
              const n = Math.min(lines.length, back + 1)
              setBack(n)
              setText(lines[lines.length - n].cmd)
            }}
          />
        </form>
        <div className="quick">
          {quick.map((q) => <button key={q} onClick={() => send(q)}>{q}</button>)}
        </div>
      </div>
    </dialog>
  )
}
