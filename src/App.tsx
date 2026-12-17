import { useEffect, useState, type CSSProperties } from 'react'
import './App.css'
import { perfil, contacto, certificadosUrl, content, type Lang } from './data'

// Enlaces que funcionan sin cliente de correo instalado:
const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${contacto.email}` +
  `&su=${encodeURIComponent('Contacto desde tu portfolio')}`
const telUrl = `tel:${contacto.telefono}`
const telTexto = '+595 991 523 642'
const waUrl = `https://wa.me/${contacto.whatsapp}` +
  `?text=${encodeURIComponent('Hola Josué, vi tu portfolio y me gustaría contactarte.')}`

const withBase = (file: string) =>
  file.startsWith('http') ? file : import.meta.env.BASE_URL + file
const fotoSrc = perfil.fotoUrl ? withBase(perfil.fotoUrl) : ''

// Íconos minimalistas (línea, monocromos, usan currentColor)
const MoonIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
)
const SunIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </svg>
)

// Retardo escalonado para animaciones (--d = índice)
const d = (i: number) => ({ '--d': i }) as CSSProperties

const SECTIONS = ['about', 'experience', 'projects', 'skills', 'certifications', 'contact']

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('light')
  const [lang, setLang] = useState<Lang>('es')

  useEffect(() => {
    setTheme((localStorage.getItem('theme') as 'dark' | 'light') || 'light')
    setLang((localStorage.getItem('lang') as Lang) || 'es')
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme])

  useEffect(() => {
    document.documentElement.setAttribute('lang', lang)
    localStorage.setItem('lang', lang)
  }, [lang])

  // Aparición al hacer scroll: .reveal -> .in
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })
    document.querySelectorAll('.reveal:not(.in)').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [lang])

  // Barra de progreso, botón "volver arriba" y sección activa del menú
  const [progress, setProgress] = useState(0)
  const [active, setActive] = useState('')
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement
      const max = h.scrollHeight - h.clientHeight
      setProgress(max > 0 ? h.scrollTop / max : 0)
      let current = ''
      for (const id of SECTIONS) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= 120) current = id
      }
      setActive(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Luz que sigue al cursor en las tarjetas
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const card = (e.target as HTMLElement).closest?.('.card') as HTMLElement | null
      if (!card) return
      const r = card.getBoundingClientRect()
      card.style.setProperty('--mx', `${e.clientX - r.left}px`)
      card.style.setProperty('--my', `${e.clientY - r.top}px`)
    }
    document.addEventListener('pointermove', onMove)
    return () => document.removeEventListener('pointermove', onMove)
  }, [])

  const t = content[lang]

  return (
    <>
      <div className="scroll-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
      <Nav
        t={t} theme={theme} lang={lang} active={active}
        onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        onToggleLang={() => setLang(lang === 'es' ? 'en' : 'es')}
      />
      <main>
        <Hero t={t} />
        <About t={t} />
        <Experience t={t} />
        <Projects t={t} />
        <Skills t={t} />
        <Certifications t={t} />
        <Education t={t} />
        <Contact t={t} />
      </main>
      <Footer t={t} />
      <a href="#top" className={`to-top ${progress > 0.15 ? 'show' : ''}`} aria-label="Volver arriba">↑</a>
    </>
  )
}

type T = (typeof content)['es']

function SectionHead({ k, title, action }: { k: string; title: string; action?: React.ReactNode }) {
  return (
    <div className="section-head reveal">
      <div className="section-kicker">{k}</div>
      <div className="section-title-row">
        <h2 className="section-title">{title}</h2>
        {action}
      </div>
    </div>
  )
}

function Nav({ t, theme, lang, active, onToggleTheme, onToggleLang }: {
  t: T; theme: string; lang: Lang; active: string; onToggleTheme: () => void; onToggleLang: () => void
}) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  const links = [
    ['#about', t.ui.nav.about],
    ['#experience', t.ui.nav.experience],
    ['#projects', t.ui.nav.projects],
    ['#skills', t.ui.nav.skills],
    ['#certifications', t.ui.nav.certs],
    ['#contact', t.ui.nav.contact],
  ]
  return (
    <nav className="nav">
      <div className="container nav-inner">
        <a href="#top" className="nav-brand" onClick={close}>{perfil.nombre}</a>
        <div className="nav-right">
          <div className={`nav-links ${open ? 'open' : ''}`}>
            {links.map(([href, label]) => (
              <a key={href} href={href} onClick={close} className={active === href.slice(1) ? 'active' : ''}>{label}</a>
            ))}
          </div>
          <button className="lang-toggle" onClick={onToggleLang} aria-label="Change language">
            {lang === 'es' ? 'EN' : 'ES'}
          </button>
          <button className="theme-toggle" onClick={onToggleTheme} aria-label="Cambiar tema">
            {theme === 'light' ? <MoonIcon /> : <SunIcon />}
          </button>
          <button className="nav-burger" onClick={() => setOpen((o) => !o)} aria-label="Menu" aria-expanded={open}>
            {open ? '✕' : '☰'}
          </button>
        </div>
      </div>
    </nav>
  )
}

function Hero({ t }: { t: T }) {
  const { linkedin, github } = contacto
  const cvSrc = t.cvUrl ? withBase(t.cvUrl) : ''
  return (
    <header id="top" className="hero">
      <div className="hero-bg" aria-hidden="true"><span /><span /><span /></div>
      <div className="container">
        <div className={`hero-monogram enter ${fotoSrc ? 'has-photo' : ''}`} style={d(0)}>
          {fotoSrc ? <img src={fotoSrc} alt={perfil.nombre} /> : perfil.iniciales}
        </div>
        <div className="hero-badge enter" style={d(1)}><span className="dot" />{t.disponibilidad}</div>
        <h1 className="hero-name enter" style={d(2)}>{perfil.nombre}</h1>
        <p className="hero-role enter" style={d(3)}>{t.rol}</p>
        <p className="hero-summary enter" style={d(4)}>{t.resumen}</p>
        <div className="hero-meta enter" style={d(5)}>
          <span>{t.ubicacion}</span>
          <a href={gmailUrl} target="_blank" rel="noreferrer">{contacto.email}</a>
          {linkedin && <a href={linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}
          <a href={telUrl}>{telTexto}</a>
          <a href={waUrl} target="_blank" rel="noreferrer">WhatsApp</a>
          {github && <a href={github} target="_blank" rel="noreferrer">GitHub</a>}
        </div>
        <div className="hero-actions enter" style={d(6)}>
          <a className="btn btn-primary" href={gmailUrl} target="_blank" rel="noreferrer">{t.ui.actions.contact}<span className="btn-arrow">→</span></a>
          <a className="btn" href="#projects">{t.ui.actions.projects}</a>
          {cvSrc && <a className="btn" href={cvSrc} target="_blank" rel="noreferrer" download>{t.ui.actions.downloadCv}</a>}
        </div>
      </div>
    </header>
  )
}

function About({ t }: { t: T }) {
  return (
    <section id="about" className="section">
      <div className="container">
        <SectionHead k={t.ui.sections.about.k} title={t.ui.sections.about.t} />
        <div className="about-text reveal">
          {t.sobreMi.map((p, i) => <p key={i}>{p}</p>)}
        </div>
        <div className="two-col reveal" style={{ marginTop: 36 }}>
          <div>
            <div className="mini-title">{t.ui.labels.idiomas}</div>
            {t.idiomas.map((i) => (
              <div className="list-row" key={i.idioma}>
                <span className="list-main">{i.idioma}</span>
                <span className="list-meta">{i.nivel}</span>
              </div>
            ))}
          </div>
          <div>
            <div className="mini-title">{t.ui.labels.soft}</div>
            <ul className="soft-list">
              {t.habilidadesBlandas.map((h) => <li key={h}>{h}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

function Experience({ t }: { t: T }) {
  return (
    <section id="experience" className="section">
      <div className="container">
        <SectionHead k={t.ui.sections.experience.k} title={t.ui.sections.experience.t} />
        {t.experiencia.map((e, i) => (
          <div className={`exp-item reveal ${i === 0 ? 'current' : ''}`} key={i} style={d(i)}>
            <div className="exp-periodo">{e.periodo}</div>
            <div>
              <div className="exp-puesto">{e.puesto}</div>
              <div className="exp-empresa">{e.empresa}</div>
              <ul className="exp-detalles">
                {e.detalles.map((x, j) => <li key={j}>{x}</li>)}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function Projects({ t }: { t: T }) {
  return (
    <section id="projects" className="section">
      <div className="container">
        <SectionHead k={t.ui.sections.projects.k} title={t.ui.sections.projects.t} />
        <div className="grid grid-2">
          {t.proyectos.map((p, i) => (
            <div className="card reveal" key={i} style={d(i)}>
              <div className="proj-title">
                {p.nombre}
                <span className="proj-links">
                  {p.repo && <a href={p.repo} target="_blank" rel="noreferrer">{t.ui.labels.code}</a>}
                  {p.link && <a href={p.link} target="_blank" rel="noreferrer">{t.ui.labels.demo}</a>}
                </span>
              </div>
              <p className="proj-desc">{p.descripcion}</p>
              <div className="proj-tags">
                {p.tecnologias.map((tec) => <span className="chip" key={tec}>{tec}</span>)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Skills({ t }: { t: T }) {
  return (
    <section id="skills" className="section">
      <div className="container">
        <SectionHead k={t.ui.sections.skills.k} title={t.ui.sections.skills.t} />
        <div className="grid grid-2">
          {t.skills.map((g, i) => (
            <div className="card reveal" key={g.categoria} style={d(i)}>
              <div className="skill-cat">{g.categoria}</div>
              <div className="skill-list">
                {g.items.map((s) => <span className="chip" key={s}>{s}</span>)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Certifications({ t }: { t: T }) {
  return (
    <section id="certifications" className="section">
      <div className="container">
        <SectionHead
          k={t.ui.sections.certs.k} title={t.ui.sections.certs.t}
          action={<a className="head-link" href={certificadosUrl} target="_blank" rel="noreferrer">{t.ui.labels.verCerts}</a>}
        />
        {t.certificaciones.map((c, i) => (
          <div className="list-row reveal" key={i} style={d(i)}>
            <div>
              <div className="list-main">{c.titulo}</div>
              <div className="list-sub">{c.emisor}</div>
            </div>
            <div className="list-right">
              <div className="list-meta">{c.fecha}</div>
              <a className="list-link" href={c.link || certificadosUrl} target="_blank" rel="noreferrer">{t.ui.labels.ver}</a>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function Education({ t }: { t: T }) {
  return (
    <section id="education" className="section">
      <div className="container">
        <SectionHead k={t.ui.sections.education.k} title={t.ui.sections.education.t} />
        {t.educacion.map((ed, i) => (
          <div className="list-row reveal" key={i} style={d(i)}>
            <div>
              <div className="list-main">{ed.titulo}</div>
              <div className="list-sub">{ed.institucion}</div>
              <div className="list-note">{ed.periodo}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function Contact({ t }: { t: T }) {
  const { linkedin, github } = contacto
  const cvSrc = t.cvUrl ? withBase(t.cvUrl) : ''
  return (
    <section id="contact" className="section">
      <div className="container">
        <SectionHead k={t.ui.sections.contact.k} title={t.ui.sections.contact.t} />
        <p className="reveal" style={{ color: 'var(--text-soft)', maxWidth: 560, marginBottom: 24 }}>
          {t.ui.labels.contactText}
        </p>
        <div className="contact-links reveal">
          <a className="btn btn-primary" href={gmailUrl} target="_blank" rel="noreferrer">{t.ui.labels.sendEmail}</a>
          <a className="btn" href={telUrl}>{telTexto}</a>
          <a className="btn" href={waUrl} target="_blank" rel="noreferrer">WhatsApp</a>
          {linkedin && <a className="btn" href={linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}
          {github && <a className="btn" href={github} target="_blank" rel="noreferrer">GitHub</a>}
          {cvSrc && <a className="btn" href={cvSrc} target="_blank" rel="noreferrer" download>{t.ui.actions.downloadCv}</a>}
        </div>
      </div>
    </section>
  )
}

function Footer({ t }: { t: T }) {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <span>© {new Date().getFullYear()} {perfil.nombre}</span>
        <span>{t.ui.labels.footer}</span>
      </div>
    </footer>
  )
}
