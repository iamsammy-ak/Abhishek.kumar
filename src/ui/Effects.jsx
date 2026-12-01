import { useEffect, useRef } from 'react'
import { createWordFlow } from '../background/wordFlow.js'

// The fixed, full-screen code field behind the whole page.
export function WordFlow({ words }) {
  const canvas = useRef(null)
  useEffect(() => createWordFlow(canvas.current, words) || undefined, [words])
  return <div className="word-flow" aria-hidden="true"><canvas ref={canvas} /></div>
}

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const SCRAMBLE = 660 // milliseconds the letters shuffle before the new phrase settles
const SWEEP = 240 // milliseconds the bar takes to slide in, and again to slide out
const HOLD = 1700 // milliseconds a phrase rests before the next one
const easeOut = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
const easeIn = 'cubic-bezier(0.55, 0.085, 0.68, 0.53)'

// Text that keeps changing: a bar sweeps across, the letters scramble and
// resolve from left to right into the next phrase, and a ghost of the old
// phrase drops away. Ported from the Workbloom landing page.
export function TextGlitch({ words }) {
  const root = useRef(null), text = useRef(null), ghost = useRef(null), bar = useRef(null)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const phrases = words.map(word => word.toUpperCase())
    let index = 0, frame = 0, timer = 0, startedAt = 0, step = -1, inView = true, busy = false
    text.current.textContent = ghost.current.textContent = phrases[0]

    function scramble(now) {
      const target = phrases[index]
      const progress = Math.min(1, (now - startedAt) / SCRAMBLE)
      const current = Math.floor(22 * progress)
      if (current !== step) {
        step = current
        const settled = Math.floor(progress * target.length)
        text.current.textContent = Array.from(target, (letter, at) =>
          at < settled || letter === ' ' ? letter : LETTERS[Math.floor(Math.random() * LETTERS.length)]).join('')
      }
      if (progress < 1) { frame = requestAnimationFrame(scramble); return }
      text.current.textContent = target
      bar.current.animate([{ transform: 'translateX(0)', opacity: 1 }, { transform: 'translateX(105%)', opacity: 0 }], { duration: SWEEP, easing: easeIn, fill: 'forwards' })
      timer = setTimeout(() => { busy = false; schedule() }, SWEEP)
    }

    function change() {
      busy = true
      ghost.current.textContent = phrases[index]
      index = (index + 1) % phrases.length
      step = -1
      startedAt = performance.now()
      bar.current.animate([{ transform: 'translateX(-105%)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }], { duration: SWEEP, easing: easeOut, fill: 'forwards' })
      ghost.current.animate([{ transform: 'translate(0.04em, calc(-0.08em - 15%))', opacity: 0.2 }, { transform: 'translate(0.04em, calc(-0.08em + 10%))', opacity: 0 }], { duration: SCRAMBLE, easing: easeOut })
      frame = requestAnimationFrame(scramble)
    }

    function schedule() {
      clearTimeout(timer)
      if (busy || reduced.matches || !inView || document.hidden) return
      timer = setTimeout(change, HOLD)
    }

    const hurry = () => { if (!busy && !reduced.matches) { clearTimeout(timer); change() } }
    const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; schedule() })
    const node = root.current
    observer.observe(node)
    node.addEventListener('pointerenter', hurry)
    node.addEventListener('pointerdown', hurry, { passive: true })
    reduced.addEventListener('change', schedule)
    document.addEventListener('visibilitychange', schedule)
    schedule()

    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      node.removeEventListener('pointerenter', hurry)
      node.removeEventListener('pointerdown', hurry)
      reduced.removeEventListener('change', schedule)
      document.removeEventListener('visibilitychange', schedule)
    }
  }, [words])

  return <span ref={root} className="glitch" aria-hidden="true" data-text-glitch="">
    {words.map(word => <span className="glitch-reserve" key={word}>{word}</span>)}
    <span ref={bar} className="glitch-bar" />
    <span ref={ghost} className="glitch-ghost">{words[0]}</span>
    <span ref={text} className="glitch-text">{words[0]}</span>
  </span>
}
