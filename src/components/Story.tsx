import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import { portfolioData, youtube } from '../data/portfolioData'

const img = (name: string) => `${import.meta.env.BASE_URL}images/${name}`

export function About() {
  const pile = useRef<HTMLDivElement>(null)
  const [top, setTop] = useState(1)
  const photos = [
    { src: 'at-work.webp', alt: 'Shubham at a desk in the office with a blue mug', w: 1000, h: 1041, r: -7 },
    { src: 'accenture-campus.webp', alt: 'Shubham standing with arms crossed outside the Accenture building', w: 1100, h: 1159, r: 4 },
  ]
  const paragraphs = portfolioData.about.description.split(/\n\s*\n/)
  const figures = [
    [portfolioData.about.highlights[0].replace(' at Accenture', ''), 'at Accenture'],
    [youtube.subscribers, 'YouTube subscribers'],
    [youtube.videos, 'videos published'],
    [youtube.views, 'total views'],
  ]

  return (
    <section id="about" className="band">
      <div className="wrap about">
        <div className="pile" ref={pile}>
          {photos.map((p, i) => (
            <motion.img
              key={p.src}
              src={img(p.src)}
              alt={p.alt}
              width={p.w}
              height={p.h}
              loading="lazy"
              draggable={false}
              drag
              dragConstraints={pile}
              dragElastic={0.25}
              onPointerDown={() => setTop(i)}
              initial={{ rotate: p.r }}
              whileHover={{ rotate: 0, scale: 1.04 }}
              whileDrag={{ scale: 1.07 }}
              style={{ zIndex: top === i ? 2 : 1 }}
              className={`photo p${i}`}
            />
          ))}
        </div>
        <div>
          <h2>I secure networks, automate the boring parts, and teach</h2>
          {paragraphs.map((t) => (
            <p key={t.slice(0, 20)}>{t.replace(/\s+/g, ' ')}</p>
          ))}
        </div>
      </div>
      <dl className="wrap figures">
        {figures.map(([n, l]) => (
          <div key={l}>
            <dt>{l}</dt>
            <dd>{n}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export function Experience() {
  const [open, setOpen] = useState(0)
  return (
    <section id="experience" className="band">
      <div className="wrap">
        <h2>Where I have worked</h2>
        <ul className="jobs">
          {portfolioData.experience.map((job, i) => {
            const on = open === i
            return (
              <li key={job.role + job.company} className={on ? 'on' : ''}>
                <button
                  aria-expanded={on}
                  aria-controls={`job-${i}`}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(i)}
                  onClick={() => setOpen(i)}
                >
                  <span className="who">{job.company}</span>
                  <span className="what">
                    {job.role}
                    <small>{job.duration}</small>
                  </span>
                  <Plus className="plus" aria-hidden="true" />
                </button>
                <motion.div
                  id={`job-${i}`}
                  initial={false}
                  animate={{ height: on ? 'auto' : 0, opacity: on ? 1 : 0, visibility: on ? 'visible' : 'hidden' }}
                  transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
                  style={{ overflow: 'hidden' }}
                >
                  <ul className="did">
                    {job.description.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </motion.div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

export function Education() {
  return (
    <section id="education" className="band">
      <div className="wrap">
        <h2>Education</h2>
        <ul className="schools">
          {portfolioData.education.map((e) => (
            <li key={e.degree}>
              <strong>{e.grade}</strong>
              <div>
                <h3>{e.degree}</h3>
                <p>
                  {e.institution}, {e.duration}
                </p>
              </div>
              <p className="more">{e.description}</p>
            </li>
          ))}
        </ul>
        <div className="two">
          <div>
            <h3>Certifications</h3>
            <ul className="plain">
              {portfolioData.certifications.map((c) => (
                <li key={c.name}>
                  <span>{c.name}</span>
                  <small>
                    {c.issuer}, {c.date}
                  </small>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Honours</h3>
            <ul className="plain">
              {portfolioData.honors.map((h) => (
                <li key={h}>
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
