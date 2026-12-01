import { useCallback, useEffect, useRef, useState } from 'react'
import { createEngine } from './agents/engine.js'
import { createTour } from './agents/tour.js'
import Dock from './ui/Dock.jsx'
import { WordFlow } from './ui/Effects.jsx'
import { flowWords } from './content.js'
import { Header, Hero, Work, Portfolios, Stack, Record, About, Contact } from './ui/Sections.jsx'

// The inline script in index.html decides these before the first paint.
const startWithAgents = Boolean(window.__agents)
const tourRequested = Boolean(window.__tour)
try { sessionStorage.removeItem('tour') } catch { /* storage can be blocked */ }
if (tourRequested) {
  history.scrollRestoration = 'manual'
  window.scrollTo(0, 0)
}

const BOOT_MIN = 1100 // milliseconds the boot loader stays up, so it never just flickers

function dismissBoot() {
  window.__booted = true
  const boot = document.getElementById('boot')
  if (!boot) return
  boot.classList.add('out')
  setTimeout(() => boot.remove(), 450)
}

async function fontsReady() {
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  await Promise.race([document.fonts.ready, new Promise(resolve => setTimeout(resolve, 2500))])
}

function save(key, value) {
  try { localStorage.setItem(key, value) } catch { /* storage can be blocked */ }
}

// Reload without the ?agents= override or a #hash, so the saved choice applies.
function reloadClean() {
  const url = new URL(location.href)
  url.searchParams.delete('agents')
  url.hash = ''
  history.replaceState(null, '', url)
  location.reload()
}

export default function App() {
  const [agentsOn, setAgentsOn] = useState(startWithAgents)
  const [building, setBuilding] = useState(startWithAgents)
  const [paused, setPaused] = useState(false)
  const [touring, setTouring] = useState(false)
  const engine = useRef(null)
  const tour = useRef(null)

  useEffect(() => {
    if (!startWithAgents) { dismissBoot(); return undefined }
    let cancelled = false
    ;(async () => {
      await fontsReady()
      await new Promise(resolve => setTimeout(resolve, Math.max(0, BOOT_MIN - performance.now())))
      if (cancelled) return
      engine.current = createEngine({ onDone: () => setBuilding(false) })
      tour.current = createTour(engine.current, { onChange: setTouring })
      dismissBoot()
      engine.current.start()
      if (tourRequested) tour.current.start()
    })()
    return () => {
      cancelled = true
      tour.current?.stop()
      engine.current?.destroy()
      engine.current = null
      tour.current = null
    }
  }, [])

  const togglePause = useCallback(() => {
    if (!engine.current || (!building && !touring)) return
    setPaused(value => { engine.current.setPaused(!value); return !value })
  }, [building, touring])

  const toggleAgents = useCallback(() => {
    if (agentsOn) {
      save('agents', 'off')
      tour.current?.stop()
      engine.current?.destroy()
      setAgentsOn(false); setBuilding(false); setPaused(false)
    } else {
      save('agents', 'on')
      reloadClean()
    }
  }, [agentsOn])

  const toggleTour = useCallback(() => {
    if (touring) { tour.current?.stop(); return }
    try { sessionStorage.setItem('tour', '1') } catch { return }
    history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    reloadClean()
  }, [touring])

  useEffect(() => {
    const onKey = event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return
      if (event.target.closest?.('input, textarea, select, [contenteditable]')) return
      const key = event.key.toLowerCase()
      if (key === 't') toggleTour()
      else if (key === 'a') toggleAgents()
      else if (key === 'p') togglePause()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [toggleTour, toggleAgents, togglePause])

  return <>
    <WordFlow words={flowWords} />
    <a className="skip-link" href="#work">Skip to work</a>
    <Header />
    <main>
      <Hero />
      <Work />
      <Portfolios />
      <Stack />
      <Record />
      <About />
      <Contact />
    </main>
    <Dock agentsOn={agentsOn} paused={paused} touring={touring} canPause={agentsOn && (building || touring)}
      onPause={togglePause} onAgents={toggleAgents} onTour={toggleTour} />
  </>
}
