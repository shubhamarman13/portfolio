import { useEffect, useState } from 'react'

// Illustrations only: invented scores on addresses reserved for documentation.
const samples = [
  { ip: '192.0.2.14', scores: [96, 88, 91] },
  { ip: '198.51.100.7', scores: [0, 2, 0] },
  { ip: '203.0.113.52', scores: [41, 12, 55] },
  { ip: '198.51.100.90', scores: [78, 64, 83] },
]
const verdict = (s: number[]) => {
  const avg = s.reduce((a, b) => a + b, 0) / s.length
  return avg > 60 ? 'Block' : avg > 25 ? 'Review' : 'Allow'
}

export function IocDemo() {
  const total = samples.length * 3
  const [step, setStep] = useState(total)
  const running = step < total

  useEffect(() => {
    if (!running) return
    const t = setTimeout(() => setStep(step + 1), 130)
    return () => clearTimeout(t)
  }, [step, running])

  return (
    <div className="demo">
      <div className="scroll">
        <table>
          <thead>
            <tr><th>Address</th><th>Action</th><th>AbuseIPDB</th><th>VirusTotal</th><th>Cisco</th></tr>
          </thead>
          <tbody>
            {samples.map((s, r) => {
              const v = verdict(s.scores)
              return (
                <tr key={s.ip}>
                  <td>{s.ip}</td>
                  <td>{step >= r * 3 + 3 ? <b className={`tag ${v}`}>{v}</b> : '…'}</td>
                  {s.scores.map((n, c) => <td key={c}>{step > r * 3 + c ? n : '…'}</td>)}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <button className="btn primary" disabled={running} onClick={() => setStep(0)}>
        {running ? 'Checking' : 'Run the check'}
      </button>
      <p className="hint">Demo with made-up addresses and scores, not the real tool.</p>
    </div>
  )
}

const checks = ['Any source', 'Any destination', 'Any service', 'Logging off']
const levels = [
  { name: 'Low', tip: 'Keep the rule and look at it again in the next review.' },
  { name: 'Medium', tip: 'Tighten the open field to the addresses or ports in use.' },
  { name: 'High', tip: 'Restrict the rule and record who owns it.' },
  { name: 'Critical', tip: 'Disable the rule and replace it with specific ones.' },
]

export function FirewallDemo() {
  const [on, setOn] = useState([true, false, true, false])
  const level = Math.min(3, on.filter(Boolean).length)
  return (
    <div className="demo">
      <div className="mini-tabs" role="group" aria-label="Properties of the sample rule">
        {checks.map((c, i) => (
          <button key={c} aria-pressed={on[i]} onClick={() => setOn(on.map((v, j) => (i === j ? !v : v)))}>{c}</button>
        ))}
      </div>
      <output aria-live="polite">{levels[level].name} risk</output>
      <div className="meter" aria-hidden="true">
        {levels.map((l, i) => <i key={l.name} className={i <= level ? 'on' : ''} />)}
      </div>
      <p>{levels[level].tip}</p>
      <p className="hint">Simplified demo rule, not the real tool or its baseline.</p>
    </div>
  )
}

const firewalls = ['FW-01', 'FW-02', 'FW-03', 'FW-04']

export function HealthDemo() {
  const [job, setJob] = useState<'Healthy' | 'Backed up'>('Healthy')
  const [done, setDone] = useState(firewalls.length)
  const running = done < firewalls.length

  useEffect(() => {
    if (!running) return
    const t = setTimeout(() => setDone(done + 1), 280)
    return () => clearTimeout(t)
  }, [done, running])

  const start = (next: typeof job) => {
    setJob(next)
    setDone(0)
  }

  return (
    <div className="demo">
      <ul className="fleet">
        {firewalls.map((f, i) => (
          <li key={f} className={i < done ? 'ok' : ''}>
            <b>{f}</b> {i < done ? job : 'Waiting'}
          </li>
        ))}
      </ul>
      <div className="mini-tabs">
        <button disabled={running} onClick={() => start('Healthy')}>Check all</button>
        <button disabled={running} onClick={() => start('Backed up')}>Back up all</button>
      </div>
      <p className="hint">Demo with made-up firewalls.</p>
    </div>
  )
}
