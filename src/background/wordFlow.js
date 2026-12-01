// The interactive code-field background, ported from the Workbloom landing page.
//
// A grid of small character cells covers the screen. Contour lines of a slowly
// drifting noise field light up as 0s and 1s, and whole words ride those lines
// as readable horizontal treads. The field swirls around the pointer, drifts
// and briefly splits apart as the page scrolls, and goes quiet behind any text
// so the page stays readable.
//
// Two WebGL passes: a tiny one that works out each cell (run at grid
// resolution into a texture) and a full-screen one that draws the glyphs.

const CHARSET = ' 01ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz&-23456789+#./'
const MAX_QUIET = 96
const BUCKET = 128 // page pixels per bucket of static text rectangles
const SCAN_GAP = 160 // milliseconds between two scans of the page text

const VERTEX = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() { vUv = aPosition * 0.5 + 0.5; gl_Position = vec4(aPosition, 0.0, 1.0); }
`

const HASH = `
float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
`

const CELL_PASS = `
precision highp float;
varying vec2 vUv;
uniform vec2 uGrid, uCell, uPointer;
uniform float uTime, uTravel, uPointerOn;
uniform sampler2D uWords;
uniform vec4 uQuiet[${MAX_QUIET}], uDim[4];
uniform int uQuietCount, uDimCount;
${HASH}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
}
float fbm(vec2 p) {
  float sum = 0.0, amplitude = 0.5;
  for (int octave = 0; octave < 4; octave++) {
    sum += noise(p) * amplitude;
    p = p * 2.03 + vec2(9.2, 17.1);
    amplitude *= 0.35;
  }
  return sum;
}
float field(vec2 p) {
  vec2 d = p - uPointer;
  float swirl = exp(-dot(d, d) / 40000.0) * uPointerOn;
  vec2 uv = p / 760.0 + vec2(-d.y, d.x) / max(length(d), 1.0) * swirl * 0.14;
  uv.y += uTravel / 760.0;
  return fbm(uv + vec2(uTime * 0.012, -uTime * 0.008))
       + 0.24 * fbm(uv * 1.5 + vec2(-uTime * 0.007, uTime * 0.003));
}
void main() {
  vec2 cell = floor(vUv * uGrid);
  vec4 word = texture2D(uWords, (cell + 0.5) / uGrid);
  vec2 center = (cell + 0.5) * uCell;
  // A word shares its central contour sample, so curved lines get readable horizontal treads.
  vec2 sampleAt = center + vec2((floor(word.b * 255.0 + 0.5) - 128.0) * uCell.x, 0.0);
  float n = field(center), k = n * 17.0;
  vec2 gradient = vec2(field(center + vec2(uCell.x, 0.0)), field(center + vec2(0.0, uCell.y))) * 17.0 - k;
  float slope = max(length(gradient), 0.0001);
  float line = 1.0 - smoothstep(0.40, 0.90, abs(fract(k) - 0.5) / slope);
  float wordLine = (1.0 - smoothstep(0.40, 0.90, abs(fract(field(sampleAt) * 17.0) - 0.5) / slope)) * step(0.5, word.g);
  float quiet = 1.0;
  for (int i = 0; i < ${MAX_QUIET}; i++) {
    if (i >= uQuietCount) break;
    vec4 r = uQuiet[i];
    vec2 outside = max(max(r.xy - center, center - r.zw), vec2(0.0));
    quiet = min(quiet, mix(0.035, 1.0, smoothstep(0.0, 9.0, length(outside))));
    if (quiet <= 0.035) break;
  }
  float dim = 1.0;
  for (int i = 0; i < 4; i++) {
    if (i >= uDimCount) break;
    float radius = length((center - uDim[i].xy) / max(uDim[i].zw, vec2(1.0)));
    dim = min(dim, mix(0.30, 1.0, smoothstep(uCell.y < 14.0 ? 0.55 : 0.0, 1.0, radius)));
  }
  gl_FragColor = vec4(max(line, wordLine), n / 1.45, wordLine, quiet * dim);
}
`

// Colours follow the portfolio: the accent red, a darker ember and zinc grey.
const DRAW_PASS = `
precision highp float;
varying vec2 vUv;
uniform vec2 uSize, uGrid, uCell;
uniform float uTime, uDivide;
uniform sampler2D uCells, uWords, uAtlas;
${HASH}
vec3 hue(float t) {
  float h = fract(t) * 3.0;
  vec3 red = vec3(1.0, 0.23, 0.18), ember = vec3(0.66, 0.12, 0.09), zinc = vec3(0.52, 0.52, 0.57);
  if (h < 1.0) return mix(red, ember, h);
  if (h < 2.0) return mix(ember, zinc, h - 1.0);
  return mix(zinc, red, h - 2.0);
}
void main() {
  vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uSize;
  // Scrolling briefly pulls alternate rows, columns and glyph halves apart.
  vec2 parity = mod(floor(p.yx / uCell.yx), 2.0) * 2.0 - 1.0;
  p += parity * vec2(3.8, 2.5) * uDivide;
  vec2 ci = floor(p / uCell), within = fract(p / uCell);
  vec2 lookup = (ci + 0.5) / uGrid;
  vec4 contour = texture2D(uCells, lookup);
  vec4 word = texture2D(uWords, lookup);
  float phase = floor(uTime * 0.75 + hash(ci + 8.0) * 5.0);
  float bit = 1.0 + step(0.5, hash(ci + phase));
  float character = mix(bit, floor(word.r * 255.0 + 0.5), step(0.25, contour.b));
  vec2 divided = within + (step(vec2(0.5), within.yx) * 2.0 - 1.0) * vec2(0.10, 0.08) * uDivide;
  vec2 atlasCell = vec2(mod(character, 8.0), floor(character / 8.0));
  float glyph = texture2D(uAtlas, (atlasCell + clamp(divided, 0.0, 1.0)) / vec2(8.0, 16.0)).a;
  vec2 box = abs((within - 0.5) * uCell) - (uCell * 0.5 - vec2(0.65, 0.8)) + 1.3;
  float sdf = length(max(box, 0.0)) + min(max(box.x, box.y), 0.0) - 1.3;
  float border = (1.0 - smoothstep(0.25, 0.85, abs(sdf))) * 0.13;
  float ink = max(glyph, border) * contour.r * contour.a;
  float hueAt = contour.g * 2.15 + uTime * 0.010 + p.x / 1500.0;
  vec3 ground = vec3(0.0353, 0.0353, 0.0431);
  vec2 gridAt = mod(p, 28.0);
  float grid = max(1.0 - smoothstep(0.6, 1.1, gridAt.x), 1.0 - smoothstep(0.6, 1.1, gridAt.y));
  ground += grid * 0.03 * mix(0.35, 1.0, contour.a);
  gl_FragColor = vec4(ground + hue(hueAt) * ink * 0.54, 1.0);
}
`

function rangeRects(node) {
  const range = document.createRange()
  range.selectNodeContents(node)
  return Array.from(range.getClientRects())
}

export function createWordFlow(canvas, words) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' })
  if (!gl) return null

  const shaders = [], programs = [], textures = []
  const buffer = gl.createBuffer()
  const framebuffer = gl.createFramebuffer()

  function release() {
    shaders.forEach(shader => gl.deleteShader(shader))
    programs.forEach(program => gl.deleteProgram(program))
    textures.forEach(texture => gl.deleteTexture(texture))
    gl.deleteBuffer(buffer)
    gl.deleteFramebuffer(framebuffer)
  }

  function makeProgram(fragment) {
    const program = gl.createProgram()
    programs.push(program)
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type)
      shaders.push(shader)
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) || 'Word flow shader failed')
      gl.attachShader(program, shader)
    }
    gl.bindAttribLocation(program, 0, 'aPosition')
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'Word flow link failed')
    return program
  }

  function makeTexture(unit) {
    const texture = gl.createTexture()
    textures.push(texture)
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    return texture
  }

  // The glyph atlas: every character of CHARSET drawn once, 8 across by 16 down.
  function drawAtlas() {
    const atlas = document.createElement('canvas')
    const scale = window.matchMedia('(pointer: coarse)').matches ? 2 : 1
    atlas.width = 128 * scale
    atlas.height = 512 * scale
    const context = atlas.getContext('2d')
    context.scale(scale, scale)
    context.fillStyle = '#fff'
    context.font = "500 32px 'Geist Mono Variable', Consolas, ui-monospace, monospace"
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    for (let index = 0; index < CHARSET.length; index++) {
      context.fillText(CHARSET[index], (index % 8 + 0.5) * 16, (Math.floor(index / 8) + 0.5) * 32 + 1, 14)
    }
    gl.activeTexture(gl.TEXTURE2)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas)
  }

  let cellProgram, drawProgram, cellTexture, wordTexture
  try {
    cellProgram = makeProgram(CELL_PASS)
    drawProgram = makeProgram(DRAW_PASS)
    cellTexture = makeTexture(0)
    wordTexture = makeTexture(1)
    makeTexture(2)
    drawAtlas()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  } catch (error) {
    console.warn('Word flow: using the plain page background.', error)
    canvas.style.visibility = 'hidden'
    release()
    return null
  }

  const uniforms = (program, names) => Object.fromEntries(names.map(name => [name, gl.getUniformLocation(program, name)]))
  const cellUniforms = uniforms(cellProgram, ['uGrid', 'uCell', 'uPointer', 'uTime', 'uTravel', 'uPointerOn', 'uWords', 'uQuiet[0]', 'uQuietCount', 'uDim[0]', 'uDimCount'])
  const drawUniforms = uniforms(drawProgram, ['uSize', 'uGrid', 'uCell', 'uTime', 'uDivide', 'uCells', 'uWords', 'uAtlas'])

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const coarsePointer = window.matchMedia('(pointer: coarse)')
  const quiet = new Float32Array(MAX_QUIET * 4)
  const dims = new Float32Array(16)

  let dimElements = [], dimRects = []
  let staticBuckets = [], movingText = [], movingElements = [], movingRects = []
  let width = 0, height = 0, columns = 0, rows = 0, cellWidth = 8, cellHeight = 15
  let small = false, ready = false, destroyed = false, lost = false, stale = true
  let frame = 0, scanFrame = 0, scanTimer = 0, lastScan = 0, resizeFrame = 0
  let lastTime = 0, nextFrameAt = 0, time = 0, epoch = -1
  let scrollTarget = window.scrollY, scrollSmooth = scrollTarget, scrollSpeed = 0, travel = 0.16 * scrollTarget
  let pointerX = -1000, pointerY = -1000, pointerToX = -1000, pointerToY = -1000, pointerOn = 0, pointerOnTo = 0
  let nextMeasureAt = 0

  // Collect the rectangles the field must stay quiet behind: all visible text,
  // plus links, buttons and anything marked data-wf-quiet. Text inside an
  // opaque panel (data-wf-solid) is skipped, since the panel hides the field.
  function scan() {
    scanFrame = 0
    lastScan = performance.now()
    if (destroyed) return
    const buckets = [], text = [], elements = []

    function addStatic(rect) {
      if (!rect.width || !rect.height) return
      const box = { left: rect.left - 3, right: rect.right + 3, top: rect.top + window.scrollY - 3, bottom: rect.bottom + window.scrollY + 3 }
      for (let row = Math.max(0, Math.floor(box.top / BUCKET)); row <= Math.floor(box.bottom / BUCKET); row++) (buckets[row] ??= []).push(box)
    }

    const styles = new WeakMap(), moving = new WeakMap()
    const styleOf = element => {
      let style = styles.get(element)
      if (!style) { style = getComputedStyle(element); styles.set(element, style) }
      return style
    }
    // Fixed, sticky and transformed elements move against the page, so they are measured live.
    function moves(element) {
      if (!element || element === document.body) return false
      const known = moving.get(element)
      if (known !== undefined) return known
      const style = styleOf(element)
      const result = style.position === 'sticky' || style.position === 'fixed' || style.transform !== 'none' || moves(element.parentElement)
      moving.set(element, result)
      return result
    }
    const shown = element => styleOf(element).visibility === 'visible' && styleOf(element).opacity !== '0'

    // Whole elements first, so the text inside them is recognised as already covered.
    for (const element of document.querySelectorAll('a, button, input, select, textarea, [role=button], [data-text-glitch], [data-wf-quiet]')) {
      if (element.closest('.word-flow, .agent-layer, [data-wf-solid]') || !shown(element)) continue
      if (moves(element)) elements.push(element)
      else addStatic(element.getBoundingClientRect())
    }

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement
        return node.textContent?.trim() && parent
          && !parent.closest('svg, canvas, script, style, noscript, [hidden], .sr-only, .word-flow, .agent-layer, #boot, [data-text-glitch], [data-wf-quiet], [data-wf-solid]')
          && shown(parent) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
      },
    })
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (moves(node.parentElement)) { text.push(node); continue }
      for (const rect of rangeRects(node)) addStatic(rect)
    }

    staticBuckets = buckets
    movingText = text
    movingElements = elements
    dimElements = Array.from(document.querySelectorAll('[data-wf-dim]')).slice(0, 4)
    nextMeasureAt = 0
    stale = true
    if (ready && reducedMotion.matches && !document.hidden) { render(0, performance.now()); stale = false }
  }

  // Scans are batched: the page changes constantly while the agents build it.
  function requestScan() {
    if (destroyed || scanFrame || scanTimer) return
    const wait = SCAN_GAP - (performance.now() - lastScan)
    if (wait > 0) scanTimer = setTimeout(() => { scanTimer = 0; scanFrame = requestAnimationFrame(scan) }, wait)
    else scanFrame = requestAnimationFrame(scan)
  }

  // Lay the words out across the grid. The layout reshuffles every 24 seconds of field time.
  function layWords() {
    const current = Math.floor(time / 24)
    if (current === epoch) return
    epoch = current
    const data = new Uint8Array(columns * rows * 4)
    let seed = (1741 + 977 * current) >>> 0
    const random = () => (seed = (Math.imul(seed, 1664525) + 0x3c6ef35f) >>> 0) / 0x100000000
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) data[(row * columns + column) * 4 + 2] = 128
      let column = Math.floor(5 * random())
      while (column < columns) {
        const word = words[Math.floor(random() * words.length)]
        if (column + word.length >= columns) break
        const middle = column + Math.floor(word.length / 2)
        for (let letter = 0; letter < word.length; letter++) {
          const at = (row * columns + column + letter) * 4
          data[at] = Math.max(0, CHARSET.indexOf(word[letter]))
          data[at + 1] = 255
          data[at + 2] = 128 + middle - column - letter
        }
        column += word.length + 2 + Math.floor(4 * random())
      }
    }
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, wordTexture)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, columns, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, data)
  }

  function sendQuietZones(now) {
    if (now >= nextMeasureAt) {
      movingRects = []
      const keep = rect => rect.width && rect.height && rect.bottom > -12 && rect.top < height + 12
      const grow = rect => ({ left: rect.left - 3, top: rect.top - 3, right: rect.right + 3, bottom: rect.bottom + 3 })
      for (const element of movingElements) { const rect = element.getBoundingClientRect(); if (keep(rect)) movingRects.push(grow(rect)) }
      for (const node of movingText) for (const rect of rangeRects(node)) if (keep(rect)) movingRects.push(grow(rect))
      dimRects = dimElements.map(element => {
        const rect = element.getBoundingClientRect()
        return { left: rect.left, right: rect.right, top: rect.top + scrollTarget, bottom: rect.bottom + scrollTarget }
      }).filter(rect => rect.right > rect.left && rect.bottom > rect.top)
      nextMeasureAt = now + 100
    }

    let count = 0
    function add(rect, offset) {
      if (count === MAX_QUIET || rect.bottom - offset < -20 || rect.top - offset > height + 20) return
      const left = rect.left, top = rect.top - offset, right = rect.right, bottom = rect.bottom - offset
      for (let index = 0; index < count; index++) {
        const at = 4 * index
        if (left >= quiet[at] && top >= quiet[at + 1] && right <= quiet[at + 2] && bottom <= quiet[at + 3]) return
      }
      const at = 4 * count++
      quiet[at] = left; quiet[at + 1] = top; quiet[at + 2] = right; quiet[at + 3] = bottom
    }
    for (const rect of movingRects) add(rect, 0)
    const first = Math.max(0, Math.floor((scrollTarget - 24) / BUCKET))
    const last = Math.ceil((scrollTarget + height + 24) / BUCKET)
    for (let row = first; row <= last; row++) for (const rect of staticBuckets[row] || []) add(rect, scrollTarget)
    gl.uniform4fv(cellUniforms['uQuiet[0]'], quiet)
    gl.uniform1i(cellUniforms.uQuietCount, count)

    for (let index = 0; index < dimRects.length; index++) {
      const rect = dimRects[index], at = 4 * index
      dims[at] = (rect.left + rect.right) * 0.5
      dims[at + 1] = (rect.top + rect.bottom) * 0.5 - scrollTarget
      dims[at + 2] = (rect.right - rect.left) * 0.5
      dims[at + 3] = (rect.bottom - rect.top) * 0.5
    }
    gl.uniform4fv(cellUniforms['uDim[0]'], dims)
    gl.uniform1i(cellUniforms.uDimCount, dimRects.length)
  }

  function render(delta, now) {
    const still = reducedMotion.matches
    const ease = 1 - Math.exp(-delta / 0.158)
    const previous = scrollSmooth
    if (!still) {
      scrollSmooth += (scrollTarget - scrollSmooth) * ease
      scrollSpeed += ((delta ? (scrollSmooth - previous) / delta : 0) - scrollSpeed) * (1 - Math.exp(-delta / 0.1))
      time += delta * (1 + Math.min(0.8, Math.abs(scrollSpeed) / 1800))
      travel = 0.16 * scrollSmooth
      pointerX += (pointerToX - pointerX) * ease
      pointerY += (pointerToY - pointerY) * ease
      pointerOn += (pointerOnTo - pointerOn) * (1 - Math.exp(-delta / 0.12))
    }
    layWords()

    gl.useProgram(cellProgram)
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
    gl.viewport(0, 0, columns, rows)
    gl.uniform2f(cellUniforms.uGrid, columns, rows)
    gl.uniform2f(cellUniforms.uCell, cellWidth, cellHeight)
    gl.uniform2f(cellUniforms.uPointer, pointerX, pointerY)
    gl.uniform1f(cellUniforms.uTime, still ? 0 : time)
    gl.uniform1f(cellUniforms.uTravel, still ? 0 : travel)
    gl.uniform1f(cellUniforms.uPointerOn, still ? 0 : pointerOn)
    gl.uniform1i(cellUniforms.uWords, 1)
    sendQuietZones(now)
    gl.drawArrays(gl.TRIANGLES, 0, 3)

    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.useProgram(drawProgram)
    gl.uniform2f(drawUniforms.uSize, width, height)
    gl.uniform2f(drawUniforms.uGrid, columns, rows)
    gl.uniform2f(drawUniforms.uCell, cellWidth, cellHeight)
    gl.uniform1f(drawUniforms.uTime, still ? 0 : time)
    gl.uniform1f(drawUniforms.uDivide, still ? 0 : Math.min(1, Math.abs(scrollSpeed) / 1800))
    gl.uniform1i(drawUniforms.uCells, 0)
    gl.uniform1i(drawUniforms.uWords, 1)
    gl.uniform1i(drawUniforms.uAtlas, 2)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  function loop(now) {
    frame = 0
    if (destroyed || lost || document.hidden || reducedMotion.matches) return
    if (now >= nextFrameAt) {
      const delta = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 1 / 60
      lastTime = now
      const interval = 1000 / (small ? 30 : 60)
      nextFrameAt = now + interval - ((now - nextFrameAt) % interval)
      render(delta, now)
    }
    frame = requestAnimationFrame(loop)
  }

  function restart(event) {
    cancelAnimationFrame(frame)
    frame = 0
    lastTime = nextFrameAt = 0
    scrollSmooth = scrollTarget
    scrollSpeed = 0
    if (!ready || destroyed || lost || document.hidden) return
    if (reducedMotion.matches) {
      if (event?.type === 'visibilitychange' && !stale) return
      time = 0
      epoch = -1
      render(0, performance.now())
      stale = false
    } else frame = requestAnimationFrame(loop)
  }

  function resize() {
    resizeFrame = 0
    if (destroyed || lost) return
    const nextWidth = window.innerWidth, nextHeight = window.innerHeight
    const nextSmall = nextWidth < 768 || coarsePointer.matches
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(2e6 / (nextWidth * nextHeight)))
    const pixelWidth = Math.floor(nextWidth * ratio), pixelHeight = Math.floor(nextHeight * ratio)
    if (ready && nextWidth === width && nextHeight === height && canvas.width === pixelWidth && canvas.height === pixelHeight && small === nextSmall) return
    width = nextWidth
    height = nextHeight
    small = nextSmall
    cellWidth = small ? 6 : 8
    cellHeight = small ? 12 : 15
    columns = Math.ceil(width / cellWidth)
    rows = Math.ceil(height / cellHeight)
    canvas.width = pixelWidth
    canvas.height = pixelHeight
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, cellTexture)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, columns, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, cellTexture, 0)
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      lost = true
      canvas.style.visibility = 'hidden'
      cancelAnimationFrame(frame)
      return
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    epoch = -1
    stale = true
    scan()
    ready = true
    restart()
  }

  const onResize = () => { if (!resizeFrame) resizeFrame = requestAnimationFrame(resize) }
  const onScroll = () => {
    scrollTarget = window.scrollY
    if (reducedMotion.matches && ready && !destroyed && !lost && !document.hidden && !frame) {
      frame = requestAnimationFrame(now => { frame = 0; render(0, now) })
    }
  }
  const point = (x, y) => {
    if (reducedMotion.matches) return
    if (!pointerOnTo) { pointerX = x; pointerY = y }
    pointerToX = x
    pointerToY = y
    pointerOnTo = 1
  }
  const onPointerMove = event => { if (event.pointerType === 'mouse') point(event.clientX, event.clientY) }
  const onTouch = event => { const touch = event.touches[0]; if (touch) point(touch.clientX, touch.clientY) }
  const onPointerEnd = () => { pointerOnTo = 0 }
  const onContextLost = event => { event.preventDefault(); lost = true; cancelAnimationFrame(frame); canvas.style.visibility = 'hidden' }
  const onFonts = () => { drawAtlas(); requestScan() }

  const resizeObserver = new ResizeObserver(requestScan)
  resizeObserver.observe(document.body)
  // Rescan when content changes or an agent reveals an element. The agents' own
  // cursors, the typing spans and the glitching role text are ignored.
  const mutationObserver = new MutationObserver(records => {
    const relevant = records.some(record => {
      const element = record.target instanceof Element ? record.target : record.target.parentElement
      return !element?.closest('[data-text-glitch], .agent-layer, .tw, .word-flow')
    })
    if (relevant) requestScan()
  })
  mutationObserver.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['data-built'] })

  document.fonts.addEventListener('loadingdone', onFonts)
  window.addEventListener('resize', onResize, { passive: true })
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('touchstart', onTouch, { passive: true })
  window.addEventListener('touchmove', onTouch, { passive: true })
  window.addEventListener('touchend', onPointerEnd, { passive: true })
  window.addEventListener('touchcancel', onPointerEnd, { passive: true })
  document.addEventListener('pointerleave', onPointerEnd)
  document.addEventListener('visibilitychange', restart)
  canvas.addEventListener('webglcontextlost', onContextLost)
  reducedMotion.addEventListener('change', restart)
  coarsePointer.addEventListener('change', onResize)
  canvas.style.visibility = 'visible'
  resize()

  return function destroy() {
    destroyed = true
    cancelAnimationFrame(frame)
    cancelAnimationFrame(scanFrame)
    cancelAnimationFrame(resizeFrame)
    clearTimeout(scanTimer)
    resizeObserver.disconnect()
    mutationObserver.disconnect()
    document.fonts.removeEventListener('loadingdone', onFonts)
    window.removeEventListener('resize', onResize)
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('touchstart', onTouch)
    window.removeEventListener('touchmove', onTouch)
    window.removeEventListener('touchend', onPointerEnd)
    window.removeEventListener('touchcancel', onPointerEnd)
    document.removeEventListener('pointerleave', onPointerEnd)
    document.removeEventListener('visibilitychange', restart)
    canvas.removeEventListener('webglcontextlost', onContextLost)
    reducedMotion.removeEventListener('change', restart)
    coarsePointer.removeEventListener('change', onResize)
    release()
  }
}
