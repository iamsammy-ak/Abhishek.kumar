// The build engine. Robot cursors glide to every [data-build] element, drag out
// a wireframe box, and the content then types, pops or wipes into place.
//
// One requestAnimationFrame loop drives everything (cursors, wireframes, typing
// and the tour's scrolling). An IntersectionObserver decides what is in view.
// Positions are kept in document coordinates inside an absolutely positioned
// layer, so scrolling never makes a cursor lag behind the page.

const ROSTER = [
  ['Scout', '#ff3b2f'], ['Layout', '#60a5fa'], ['Typeset', '#34d399'], ['Motion', '#fbbf24'],
  ['QA', '#c084fc'], ['Deploy', '#22d3ee'], ['Copy', '#f472b6'], ['Lint', '#a3e635'],
  ['Index', '#fb923c'], ['Render', '#2dd4bf'], ['Palette', '#818cf8'], ['Review', '#fde047'],
]

const IDLE = 0, QUEUED = 1, ACTIVE = 2, BUILT = 3
const MAX_ACTIVE = 6
const LABELS = { type: 'text', pop: 'card', wipe: 'word' }

const clamp = (value, low, high) => Math.min(high, Math.max(low, value))
const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeOut = t => 1 - Math.pow(1 - t, 3)

// --- typing -----------------------------------------------------------------
// Each text node is swapped for two spans: the typed part and the hidden rest.
// The hidden rest still takes up space, so nothing reflows while text appears.
// The original nodes go back when typing ends.

function prepareTyping(el) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  const nodes = []
  for (let node = walker.nextNode(); node; node = walker.nextNode()) if (node.nodeValue.trim()) nodes.push(node)
  let total = 0
  const segments = nodes.map(node => {
    const text = node.nodeValue
    const wrap = document.createElement('span')
    const done = document.createElement('span')
    const rest = document.createElement('span')
    done.className = 'tw-done'
    rest.className = 'tw-rest'
    rest.textContent = text
    wrap.append(done, rest)
    node.parentNode.replaceChild(wrap, node)
    const start = total
    total += text.length
    return { node, wrap, done, rest, text, start, shown: 0 }
  })
  return { segments, total, shown: -1 }
}

function stepTyping(typing, count) {
  if (count === typing.shown) return
  typing.shown = count
  for (const segment of typing.segments) {
    const shown = clamp(count - segment.start, 0, segment.text.length)
    if (shown === segment.shown) continue
    segment.shown = shown
    segment.done.textContent = segment.text.slice(0, shown)
    segment.rest.textContent = segment.text.slice(shown)
    segment.done.classList.toggle('live', shown > 0 && shown < segment.text.length)
  }
}

function endTyping(typing) {
  for (const segment of typing.segments) {
    if (segment.wrap.parentNode) segment.wrap.parentNode.replaceChild(segment.node, segment.wrap)
  }
}

// --- engine -----------------------------------------------------------------

export function createEngine({ onDone } = {}) {
  const root = document.documentElement
  const phone = window.matchMedia('(max-width: 760px)').matches
  const items = [...document.querySelectorAll('[data-build]')].map(el => ({ el, kind: el.dataset.build, state: IDLE, job: null }))
  const byElement = new Map(items.map(item => [item.el, item]))

  const layer = document.createElement('div')
  layer.className = 'agent-layer'
  layer.setAttribute('aria-hidden', 'true')

  const cursors = ROSTER.slice(0, phone ? 6 : 12).map(([name, color], index) => {
    const node = document.createElement('div')
    node.className = 'agent-cursor'
    node.style.setProperty('--c', color)
    node.innerHTML =
      '<svg class="agent-arrow" viewBox="0 0 20 22" width="20" height="22"><path d="M2 1.5 17.5 10.6 10.4 12.3 7 19.6Z"/></svg>' +
      `<span class="agent-tag"><i class="bot"><b></b></i>${name}</span>`
    layer.appendChild(node)
    return { node, index, x: 0, y: 0, busy: false, shown: false, jobs: 0, idleSince: 0 }
  })

  const jobs = new Set()
  const fadingWires = []
  const tickers = new Set()
  let clock = 0
  let lastFrame = 0
  let frame = 0
  let paused = false
  let nextStart = 0
  let needsSweep = true
  let complete = false
  let destroyed = false
  let exitAt = 0

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const item = byElement.get(entry.target)
      if (!item) continue
      if (entry.isIntersecting) { if (item.state === IDLE) item.state = QUEUED }
      else if (item.state === QUEUED) item.state = IDLE
    }
    needsSweep = true
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.02 })

  const onScroll = () => { needsSweep = true }

  function settle(item, animate) {
    item.state = BUILT
    item.el.setAttribute('data-built', '')
    observer.unobserve(item.el)
    if (!animate) return
    item.el.classList.add('b-in')
    const clear = event => {
      if (event.target !== item.el) return
      item.el.classList.remove('b-in')
      item.el.removeEventListener('animationend', clear)
    }
    item.el.addEventListener('animationend', clear)
  }

  // Anything the reader has already scrolled past appears at once. So does
  // anything with no box at all (the navigation is hidden on small screens):
  // it can never scroll into view, and would otherwise keep the build open forever.
  function sweepPast() {
    for (const item of items) {
      if (item.state !== IDLE && item.state !== QUEUED) continue
      if (!item.el.getClientRects().length || item.el.getBoundingClientRect().bottom < 0) settle(item, false)
    }
  }

  function makeWire(box, item) {
    const wire = document.createElement('div')
    wire.className = 'wire'
    wire.style.transform = `translate3d(${box.x}px,${box.y}px,0)`
    wire.innerHTML = '<i></i><i></i><i></i><i></i><span></span>'
    wire.label = wire.lastChild
    wire.kind = item.el.dataset.label || LABELS[item.kind] || 'node'
    layer.appendChild(wire)
    return wire
  }

  function begin(item) {
    const rect = item.el.getBoundingClientRect()
    const viewWidth = root.clientWidth
    const viewHeight = window.innerHeight
    // Oversized display words are clamped so their wireframe stays on the page.
    const left = clamp(rect.left, 6, viewWidth - 30)
    const right = clamp(rect.right, left + 24, viewWidth - 6)
    const box = { x: left + window.scrollX, y: rect.top + window.scrollY, w: right - left, h: Math.max(rect.height, 12) }

    const free = cursors.filter(cursor => !cursor.busy)
    free.sort((a, b) => a.jobs - b.jobs || Math.hypot(a.x - box.x, a.y - box.y) - Math.hypot(b.x - box.x, b.y - box.y))
    const cursor = free[0]

    const viewX = cursor.x - window.scrollX
    const viewY = cursor.y - window.scrollY
    if (!cursor.shown || viewX < -80 || viewX > viewWidth + 80 || viewY < -80 || viewY > viewHeight + 80) {
      // Enter from the nearest side of the screen, or from below.
      if (cursor.index % 3 === 2) {
        cursor.x = clamp(box.x + (Math.random() - 0.5) * 420, 20, viewWidth - 60)
        cursor.y = window.scrollY + viewHeight + 20
      } else {
        const fromLeft = left + (right - left) / 2 < viewWidth / 2
        cursor.x = window.scrollX + (fromLeft ? -44 : viewWidth + 12)
        cursor.y = clamp(box.y + (Math.random() - 0.3) * 300, window.scrollY + 30, window.scrollY + viewHeight - 40)
      }
    }
    cursor.busy = true
    cursor.shown = true
    cursor.node.classList.add('on')

    const distance = Math.hypot(box.x - cursor.x, box.y - cursor.y)
    const job = {
      item, cursor, box,
      phase: 'glide', time: 0,
      fromX: cursor.x, fromY: cursor.y,
      arc: (cursor.index % 2 ? 1 : -1) * Math.min(46, distance * 0.12),
      glide: clamp(distance * 0.62, 240, 640),
      drag: clamp(210 + Math.sqrt(box.w * box.h) * 0.3, 260, 520),
      reveal: 0, wire: null, typing: null,
    }
    item.state = ACTIVE
    item.job = job
    jobs.add(job)
  }

  function startReveal(job) {
    const { item } = job
    job.wire.classList.add('set')
    if (item.kind === 'type') {
      job.typing = prepareTyping(item.el)
      job.reveal = clamp(job.typing.total * 15, 260, 1150)
      item.el.setAttribute('data-built', '')
    } else {
      settle(item, true)
      item.state = ACTIVE
      job.reveal = item.kind === 'wipe' ? 640 : 440
    }
  }

  function finish(job) {
    const { item, cursor } = job
    if (job.typing) endTyping(job.typing)
    if (job.wire) fadingWires.push({ wire: job.wire, until: clock + 480 })
    if (item.state !== BUILT) settle(item, false)
    item.job = null
    cursor.busy = false
    cursor.jobs += 1
    cursor.idleSince = clock
    jobs.delete(job)
  }

  function advance(job, delta) {
    const { cursor, box } = job
    job.time += delta
    if (job.phase === 'glide') {
      const progress = Math.min(1, job.time / job.glide)
      const eased = easeInOut(progress)
      cursor.x = job.fromX + (box.x - job.fromX) * eased
      cursor.y = job.fromY + (box.y - job.fromY) * eased + Math.sin(Math.PI * progress) * job.arc
      if (progress === 1) {
        job.phase = 'drag'
        job.time = 0
        job.wire = makeWire(box, job.item)
      }
    } else if (job.phase === 'drag') {
      const progress = Math.min(1, job.time / job.drag)
      const eased = easeOut(progress)
      const width = box.w * eased
      const height = box.h * eased
      job.wire.style.width = `${width}px`
      job.wire.style.height = `${height}px`
      job.wire.label.textContent = `${job.wire.kind} ${Math.round(width)} × ${Math.round(height)}`
      cursor.x = box.x + width
      cursor.y = box.y + height
      if (progress === 1) {
        job.phase = 'reveal'
        job.time = 0
        startReveal(job)
      }
    } else {
      if (job.typing) stepTyping(job.typing, Math.floor(job.typing.total * Math.min(1, job.time / job.reveal)))
      if (job.time >= job.reveal) finish(job)
    }
  }

  function tick(now) {
    if (destroyed) return
    const delta = paused ? 0 : Math.min(50, now - lastFrame)
    lastFrame = now
    clock += delta

    if (!complete) {
      if (needsSweep) { needsSweep = false; sweepPast() }

      if (!paused && jobs.size < MAX_ACTIVE && clock >= nextStart) {
        const next = items.find(item => item.state === QUEUED)
        if (next) { begin(next); nextStart = clock + 85 }
      }

      for (const job of jobs) advance(job, delta)

      for (let index = fadingWires.length - 1; index >= 0; index--) {
        if (clock >= fadingWires[index].until) { fadingWires[index].wire.remove(); fadingWires.splice(index, 1) }
      }

      const waiting = items.some(item => item.state === QUEUED)
      for (const cursor of cursors) {
        if (!cursor.shown) continue
        // Idle cursors bob in place, then step back so they never sit on the text.
        const bob = cursor.busy ? 0 : 3
        const x = cursor.x + Math.sin(clock / 620 + cursor.index) * bob
        const y = cursor.y + Math.cos(clock / 780 + cursor.index * 2) * bob
        cursor.node.style.transform = `translate3d(${x}px,${y}px,0)`
        if (!cursor.busy && !waiting && clock - cursor.idleSince > 1300) {
          cursor.shown = false
          cursor.node.classList.remove('on')
        }
      }

      if (!jobs.size && items.every(item => item.state === BUILT)) {
        complete = true
        exitAt = clock + 700
        for (const cursor of cursors) cursor.node.classList.remove('on')
        observer.disconnect()
        window.removeEventListener('scroll', onScroll)
        if (onDone) onDone()
      }
    } else if (exitAt && clock >= exitAt) {
      exitAt = 0
      layer.remove()
      root.classList.remove('build-mode')
    }

    for (const ticker of tickers) ticker(delta)

    if (!complete || exitAt || tickers.size) frame = requestAnimationFrame(tick)
    else frame = 0
  }

  function wake() {
    if (!frame && !destroyed) { lastFrame = performance.now(); frame = requestAnimationFrame(tick) }
  }

  return {
    start() {
      for (const item of items) item.el.removeAttribute('data-built')
      document.body.appendChild(layer)
      for (const item of items) observer.observe(item.el)
      window.addEventListener('scroll', onScroll, { passive: true })
      wake()
    },
    setPaused(value) {
      paused = value
      root.classList.toggle('agents-paused', value)
    },
    // True once every build element inside the given section has appeared.
    isBuilt(id) {
      const section = document.getElementById(id)
      return items.every(item => item.state === BUILT || !section || !section.contains(item.el))
    },
    // True when everything currently in view has been built.
    isSettled: () => !jobs.size && !items.some(item => item.state === QUEUED),
    isComplete: () => complete,
    addTicker(ticker) { tickers.add(ticker); wake() },
    removeTicker(ticker) { tickers.delete(ticker) },
    // Stop building and show the finished page straight away.
    destroy() {
      if (destroyed) return
      destroyed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
      for (const job of jobs) if (job.typing) endTyping(job.typing)
      jobs.clear()
      tickers.clear()
      for (const item of items) { item.el.classList.remove('b-in'); item.el.setAttribute('data-built', '') }
      layer.remove()
      root.classList.remove('build-mode', 'agents-paused')
    },
  }
}
