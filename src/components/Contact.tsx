import { useState } from 'react'
import { Github, Instagram, Linkedin, Loader2, Send, Youtube } from 'lucide-react'
import { portfolioData } from '../data/portfolioData'

const WEB3FORMS_KEY = '68b96877-535f-47ac-b76b-253cb6e84165'

const socials = [
  { icon: Linkedin, label: 'LinkedIn', href: portfolioData.socials.linkedin },
  { icon: Github, label: 'GitHub', href: portfolioData.socials.github },
  { icon: Youtube, label: 'YouTube', href: portfolioData.socials.youtube },
  { icon: Instagram, label: 'Instagram', href: portfolioData.socials.instagram },
]

export default function Contact() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    setStatus('sending')

    const formData = new FormData(form)
    formData.append('access_key', WEB3FORMS_KEY)
    formData.append('from_name', 'Portfolio Contact Form')
    formData.set('subject', `Portfolio Contact: ${formData.get('subject')}`)

    try {
      const response = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: formData })
      const data = await response.json()
      if (data.success) {
        setStatus('success')
        form.reset()
      } else {
        setStatus('error')
        setErrorMsg(data.message || 'The message was not sent. Please try again.')
      }
    } catch {
      setStatus('error')
      setErrorMsg('Could not reach the server. Check your connection and try again.')
    }
  }

  return (
    <section id="contact" className="band contact">
      <div className="wrap two">
        <div>
          <h2>Have a project or a role in mind? Write to me</h2>
          <a className="mail" href={`mailto:${portfolioData.email}`}>{portfolioData.email}</a>
          {portfolioData.phone && <a className="mail" href={`tel:${portfolioData.phone.replace(/\s/g, '')}`}>{portfolioData.phone}</a>}
          <p>{portfolioData.location}</p>
          <div className="socials">
            {socials.map(({ icon: Icon, label, href }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer">
                <Icon size={20} /> {label}
              </a>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <input type="checkbox" name="botcheck" tabIndex={-1} aria-hidden="true" style={{ display: 'none' }} />
          <label htmlFor="c-name">Name</label>
          <input id="c-name" name="name" autoComplete="name" required />
          <label htmlFor="c-email">Email</label>
          <input id="c-email" type="email" name="email" autoComplete="email" required />
          <label htmlFor="c-subject">Subject</label>
          <input id="c-subject" name="subject" required />
          <label htmlFor="c-message">Message</label>
          <textarea id="c-message" name="message" rows={5} required />
          <button className="btn primary" disabled={status === 'sending'}>
            {status === 'sending' ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
            {status === 'sending' ? 'Sending' : 'Send message'}
          </button>
          <p role="status" className="status">
            {status === 'success' && 'Message sent. I will get back to you soon.'}
            {status === 'error' && errorMsg}
          </p>
        </form>
      </div>
      <footer className="wrap">© {new Date().getFullYear()} Shubham Arman</footer>
    </section>
  )
}
