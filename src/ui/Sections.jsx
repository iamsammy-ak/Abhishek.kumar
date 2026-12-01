import { useEffect, useState } from 'react'
import { ArrowUpRight, Download, Mail, MapPin, Menu, X } from 'lucide-react'
import { TextGlitch } from './Effects.jsx'
import {
  person, heroStats, workStats, agentSystems, hackathonBuilds, moreSystems,
  portfolios, stackRows, tools, experience, hackathons, universityProjects, education, leadership, certifications,
  about, skills, principles, shippingSteps,
} from '../content.js'

// lucide-react no longer ships brand marks, so these two are drawn here.
const GitHubMark = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.13v3.16c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" /></svg>
const LinkedInMark = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.32 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13ZM7.1 20.45H3.54V9H7.1v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" /></svg>

export function Header() {
  // On phones and small tablets the links live in a panel opened by the menu button.
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return undefined
    const onKey = event => { if (event.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return <header className="site-header">
    <a className="brand" href="#top" data-build="type" data-label="logo">{person.brand[0]}<i>.</i>{person.brand[1]}</a>
    <nav id="site-nav" className={open ? 'is-open' : ''} aria-label="Main navigation" data-build="type" data-label="nav" onClick={() => setOpen(false)}>
      <a href="#work">Work</a><a href="#portfolios">Portfolios</a><a href="#stack">Stack</a><a href="#record">Record</a><a href="#about">About</a><a href="#contact">Contact</a>
    </nav>
    <div className="header-actions">
      <a className="btn btn-ghost btn-small" href={person.links.cv} download data-build="pop" data-label="button"><Download size={15} aria-hidden="true" />Download CV</a>
      <button type="button" className="menu-button" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(value => !value)} data-build="pop" data-label="button">
        {open ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
        <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
      </button>
    </div>
  </header>
}

export function Hero() {
  return <section id="top" className="hero">
    <div className="hero-word" data-build="wipe" aria-hidden="true">PORTFOLIO</div>
    <div className="hero-figure" data-build="pop" data-label="photo" data-wf-dim="">
      <img src="./headshot.webp" alt="Abhishek Kumar in a pinstripe suit" width="950" height="1980" fetchPriority="high" />
    </div>
    <div className="hero-intro">
      <p className="hello" data-build="type">Hello, I’m</p>
      <h1 data-build="type" data-label="h1">Abhishek<br />Kumar</h1>
      <p className="role" data-build="wipe" data-label="role"><span className="sr-only">Software, AI and management engineer</span><TextGlitch words={person.roles} /></p>
      <p className="bio" data-build="type">{person.bio}</p>
      <a className="btn" href="#work" data-build="pop" data-label="button">View work</a>
      <p className="based" data-build="type"><MapPin size={14} aria-hidden="true" />Based in {person.city}</p>
    </div>
    <ul className="hero-stats">
      {heroStats.map(stat => <li key={stat.label} data-build="pop" data-label="stat"><strong>{stat.value}</strong><span>{stat.label}</span></li>)}
    </ul>
  </section>
}

function Card({ project }) {
  return <article className="card" data-build="pop" data-wf-solid="">
    <p className="card-kind">{project.place && <span className="place">{project.place}</span>}{project.kind}</p>
    <h4>{project.name}</h4>
    <p className="card-summary">{project.summary}</p>
    <ul>{project.points.map(point => <li key={point}>{point}</li>)}</ul>
    <div className="chips">{project.tech.map(item => <span className="chip" key={item}>{item}</span>)}</div>
    {project.href && <a className="card-link" href={project.href} target="_blank" rel="noreferrer">Code on GitHub<ArrowUpRight size={16} aria-hidden="true" /><span className="sr-only"> for {project.name}</span></a>}
  </article>
}

export function Work() {
  return <section id="work" className="section">
    <div className="section-head">
      <h2 className="display" data-build="wipe" data-label="h2">Work that ships</h2>
      <div className="section-aside">
        <p data-build="type">Agent systems and machine learning, engineered to run in practice and to be measured. Every figure below comes from a benchmark in the repository or a result achieved in competition.</p>
        <ul className="mini-stats">
          {workStats.map(stat => <li key={stat.value} data-build="pop" data-label="stat"><strong>{stat.value}</strong><span>{stat.label}</span></li>)}
        </ul>
      </div>
    </div>

    <div className="group-head"><h3 data-build="type">Agent systems</h3><p data-build="type">The building blocks of a dependable agent: orchestration, retrieval, tooling, durability, evaluation and memory.</p></div>
    <div className="cards">{agentSystems.map(project => <Card key={project.slug} project={project} />)}</div>

    <div className="group-head"><h3 data-build="type">Machine learning under time pressure</h3><p data-build="type">Three podium finishes from six hackathons in 2026.</p></div>
    <div className="cards">{hackathonBuilds.map(project => <Card key={project.name} project={project} />)}</div>

    <div className="group-head"><h3 data-build="type">Further projects</h3><p data-build="type">Retrieval, security, tooling and applied assistants.</p></div>
    <div className="more">
      {moreSystems.map(item => <a className="more-row" key={item.slug} href={item.href} target="_blank" rel="noreferrer" data-build="pop" data-label="row">
        <strong>{item.name}</strong><ArrowUpRight size={17} aria-hidden="true" /><span>{item.text}</span>
      </a>)}
    </div>
    <a className="btn btn-ghost all-repos" href={person.links.github} target="_blank" rel="noreferrer" data-build="pop" data-label="button"><GitHubMark />All repositories on GitHub</a>
  </section>
}

export function Portfolios() {
  return <section id="portfolios" className="section">
    <div className="section-head">
      <h2 className="display" data-build="wipe" data-label="h2">Portfolios</h2>
      <div className="section-aside"><p data-build="type">Three earlier portfolios, each an experiment in a different way to present the same work. Select one to open the live site.</p></div>
    </div>
    <div className="folios">
      {portfolios.map(item => <a className="folio" key={item.href} href={item.href} target="_blank" rel="noreferrer" data-build="pop" data-label="site" data-wf-solid="">
        <img src={item.image} alt={`Preview of the portfolio: ${item.name}`} width="1260" height="600" decoding="async" />
        <div className="folio-body">
          <h3>{item.name}</h3>
          <p>{item.text}</p>
          <div className="chips">{item.tech.map(name => <span className="chip" key={name}>{name}</span>)}</div>
          <span className="card-link">Open the site<ArrowUpRight size={16} aria-hidden="true" /></span>
        </div>
      </a>)}
    </div>
  </section>
}

function Marquee({ items, alt, seconds }) {
  return <div className={`marquee${alt ? ' alt' : ''}`} data-build="wipe" data-label="marquee" data-wf-quiet="" style={{ '--dur': `${seconds}s` }}>
    <div className="marquee-track">
      {[0, 1].map(copy => <ul className="marquee-group" key={copy} aria-hidden={copy === 1 || undefined}>
        {items.map(item => <li className="marquee-item" key={item}>{item}</li>)}
      </ul>)}
    </div>
  </div>
}

export function Stack() {
  return <section id="stack" className="stack">
    <div className="stack-head">
      <h2 className="display" data-build="wipe" data-label="h2">The stack</h2>
      <p data-build="type">The languages, frameworks and platforms I work with. Hover a row to pause it.</p>
    </div>
    <Marquee items={stackRows[0]} seconds={58} />
    <Marquee items={stackRows[1]} seconds={84} alt />
    <div className="tools-wrap">
      <div className="group-head"><h3 data-build="type">Tools I use</h3><p data-build="type">The products and platforms behind my day-to-day work.</p></div>
      <div className="tools">
        {tools.map(group => <div className="tool-group" key={group.title} data-build="pop" data-label="tools" data-wf-solid="">
          <h4>{group.title}</h4>
          <div className="chips">{group.items.map(item => <span className="chip" key={item}>{item}</span>)}</div>
        </div>)}
      </div>
    </div>
  </section>
}

function Timeline({ items }) {
  return <ol className="timeline">
    {items.map(item => <li className={`t-item${item.place ? ' is-podium' : ''}`} key={item.title} data-build="pop" data-label="entry">
      <p className="t-date">{item.date}</p>
      <span className="t-rail" aria-hidden="true" />
      <div className="t-body">
        <h4>{item.title}<span>{item.org}</span>{item.place && <span className="place">{item.place}</span>}{item.tag && <span className="t-tag">{item.tag}</span>}</h4>
        <p>{item.text}</p>
      </div>
    </li>)}
  </ol>
}

export function Record() {
  return <section id="record" className="section">
    <div className="section-head">
      <h2 className="display" data-build="wipe" data-label="h2">The record</h2>
      <div className="section-aside"><p data-build="type">Professional experience, hackathons, university projects, education and certifications, most recent first.</p></div>
    </div>

    <div className="group-head"><h3 data-build="type">Work experience</h3></div>
    <Timeline items={experience} />

    <div className="group-head"><h3 data-build="type">Hackathons</h3><p data-build="type">Six in 2026, including three podium finishes.</p></div>
    <Timeline items={hackathons} />

    <div className="group-head"><h3 data-build="type">University projects</h3><p data-build="type">Coursework and challenges at Politecnico di Torino.</p></div>
    <div className="cards cards-two">{universityProjects.map(project => <Card key={project.name} project={project} />)}</div>

    <div className="group-head"><h3 data-build="type">Education</h3></div>
    <Timeline items={education} />

    <div className="group-head"><h3 data-build="type">Leadership and volunteering</h3></div>
    <Timeline items={leadership} />

    <div className="group-head"><h3 data-build="type">Licenses and certifications</h3></div>
    <ul className="certs">
      {certifications.map(item => <li className="cert" key={item.name} data-build="pop" data-label="cert">
        <strong>{item.name}</strong><span>{item.issuer}, {item.date}</span>
      </li>)}
    </ul>
  </section>
}

export function About() {
  return <section id="about" className="section">
    <div className="section-head">
      <h2 className="display" data-build="wipe" data-label="h2">About</h2>
    </div>
    <div className="about-grid">
      <div className="portrait" data-build="pop" data-label="photo" data-wf-solid=""><img src="./portrait.webp" alt="Abhishek Kumar, smiling" width="960" height="1130" decoding="async" /></div>
      <div className="about-text">{about.map(paragraph => <p key={paragraph} data-build="type">{paragraph}</p>)}</div>
    </div>
    <div className="skills">
      {skills.map(group => <div key={group.title} data-build="pop" data-label="skills"><h3>{group.title}</h3><ul>{group.items.map(item => <li key={item}>{item}</li>)}</ul></div>)}
    </div>
    <div className="group-head"><h3 data-build="type">Four principles I work by</h3></div>
    <div className="principles">
      {principles.map(item => <div key={item.title} data-build="pop" data-label="principle" data-wf-solid=""><h4>{item.title}</h4><p>{item.text}</p></div>)}
    </div>
    <div className="group-head"><h3 data-build="type">From idea to production</h3><p data-build="type">How I take a product from a first idea to a working release.</p></div>
    <ol className="steps">
      {shippingSteps.map(item => <li className="step" key={item.title} data-build="pop" data-label="step"><h4>{item.title}</h4><p>{item.text}</p></li>)}
    </ol>
  </section>
}

export function Contact() {
  return <section id="contact" className="section contact">
    <div className="cta" data-build="pop" data-label="cta" data-wf-solid="">
      <div>
        <h2>Let’s build something that ships.</h2>
        <p>Tell me about the agent, retrieval or machine learning challenge you are working on.</p>
        <a className="btn btn-dark" href={`mailto:${person.email}`}><Mail size={17} aria-hidden="true" />Email me</a>
      </div>
      <ul className="cta-links">
        <li><a href={`mailto:${person.email}`}><span>{person.email}</span><ArrowUpRight size={18} aria-hidden="true" /></a></li>
        <li><a href={person.links.github} target="_blank" rel="noreferrer"><span><GitHubMark />GitHub</span><ArrowUpRight size={18} aria-hidden="true" /></a></li>
        <li><a href={person.links.linkedin} target="_blank" rel="noreferrer"><span><LinkedInMark />LinkedIn</span><ArrowUpRight size={18} aria-hidden="true" /></a></li>
        <li><a href={person.links.cv} download><span><Download size={18} aria-hidden="true" />Download CV</span><ArrowUpRight size={18} aria-hidden="true" /></a></li>
      </ul>
    </div>
    <footer className="site-footer">
      <p data-build="type">{person.name}, {person.city}</p>
      <p data-build="type">Built live on screen by robot cursors. Press T to watch it again.</p>
    </footer>
  </section>
}
