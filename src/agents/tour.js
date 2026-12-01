// The tour: wait for everything in view to finish building, then scroll the whole page at
// a steady pace (ease in, hold, ease out) so it can be screen-recorded in one take.
// It runs on the engine's frame loop, so pausing the agents pauses the scroll too.

const STOP_KEYS = new Set(['Escape', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '])

export function createTour(engine, { onChange } = {}) {
  let state = 'idle'
  let position = 0
  let elapsed = 0
  let settled = 0
  let waited = 0

  const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight

  function tick(delta) {
    if (state === 'waiting') {
      waited += delta
      settled = engine.isSettled() ? settled + delta : 0
      if (settled > 800 || waited > 15000) { state = 'scrolling'; position = window.scrollY; elapsed = 0 }
      return
    }
    if (state !== 'scrolling') return
    elapsed += delta
    const remaining = maxScroll() - position
    if (remaining <= 0.5) { stop(); return }
    const cruise = window.innerWidth < 760 ? 125 : 155 // pixels per second
    const easeIn = Math.min(1, elapsed / 1800) ** 2
    const easeOutEnd = Math.max(0.07, Math.min(1, remaining / 420) ** 0.8)
    position = Math.min(maxScroll(), position + cruise * Math.min(easeIn, easeOutEnd) * (delta / 1000))
    window.scrollTo({ top: position, behavior: 'instant' })
  }

  const onKey = event => { if (STOP_KEYS.has(event.key)) stop() }
  const onPointer = event => { if (!event.target.closest || !event.target.closest('.dock')) stop() }
  const listeners = [['wheel', stop], ['touchstart', stop], ['keydown', onKey], ['mousedown', onPointer]]

  function stop() {
    if (state === 'idle') return
    state = 'idle'
    engine.removeTicker(tick)
    for (const [name, handler] of listeners) window.removeEventListener(name, handler)
    if (onChange) onChange(false)
  }

  return {
    start() {
      if (state !== 'idle') return
      state = 'waiting'
      settled = 0
      waited = 0
      for (const [name, handler] of listeners) window.addEventListener(name, handler, { passive: true })
      engine.addTicker(tick)
      if (onChange) onChange(true)
    },
    stop,
  }
}
