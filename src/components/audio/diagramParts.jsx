/* Small SVG parts shared by the two audio block diagrams. Colours are site
   tokens. Arrowheads are drawn by hand (as in ProbeChain) so they take the
   line's colour in both themes. */

/** Break a label into lines of at most `max` characters, on spaces. */
export function wrap(text, max) {
  const lines = []
  let cur = ''
  for (const word of text.split(' ')) {
    if (cur && (cur + ' ' + word).length > max) { lines.push(cur); cur = word } else cur = cur ? cur + ' ' + word : word
  }
  if (cur) lines.push(cur)
  return lines
}

/** A labelled box. `dashed` draws the outline dashed; the fill stays raised. */
export function Block({ x, y, w, h, name, sub, dashed = false, nameMax, subMax, nameSize = 13.5, subSize = 12.5, align = 'middle', tag }) {
  const nl = wrap(name, nameMax), sl = sub ? wrap(sub, subMax) : []
  const lh = nameSize + 2, sh = subSize + 2
  const total = nl.length * lh + sl.length * sh + (sl.length ? 3 : 0)
  const room = tag ? h - 16 : h
  const y0 = y + (room - total) / 2 + nameSize * 0.85
  const tx = align === 'middle' ? x + w / 2 : x + 12
  const anchor = align === 'middle' ? 'middle' : 'start'
  return (
    <g>
      <rect
        x={x} y={y} width={w} height={h} rx="3"
        fill="var(--panel-raised)"
        stroke={dashed ? 'var(--text-secondary)' : 'var(--chassis-border)'}
        strokeWidth={dashed ? 1.5 : 1}
        strokeDasharray={dashed ? '6 4' : undefined}
      />
      {nl.map((t, i) => (
        <text key={`n${i}`} x={tx} y={y0 + i * lh} textAnchor={anchor} fontSize={nameSize} fontWeight="700" fill="var(--text-primary)" className="font-display">{t}</text>
      ))}
      {sl.map((t, i) => (
        <text key={`s${i}`} x={tx} y={y0 + nl.length * lh + 3 + i * sh} textAnchor={anchor} fontSize={subSize} fill="var(--text-secondary)" className="font-mono-data">{t}</text>
      ))}
      {tag && (
        <text x={tx} y={y + h - 6} textAnchor={anchor} fontSize="11" fill="var(--text-primary)" className="legend">{tag}</text>
      )}
    </g>
  )
}

/** A straight arrow from (x1,y1) to (x2,y2), head at the end. */
export function Arrow({ x1, y1, x2, y2, color = 'var(--flow-edge)', dash, width = 2 }) {
  const len = Math.hypot(x2 - x1, y2 - y1)
  const ux = (x2 - x1) / len, uy = (y2 - y1) / len
  const hx = x2 - ux * 7, hy = y2 - uy * 7
  const head = `${x2},${y2} ${hx - uy * 4.5},${hy + ux * 4.5} ${hx + uy * 4.5},${hy - ux * 4.5}`
  return (
    <g>
      <line x1={x1} y1={y1} x2={hx} y2={hy} stroke={color} strokeWidth={width} strokeDasharray={dash} />
      <polygon points={head} fill={color} />
    </g>
  )
}

/** A polyline path with an arrowhead at its last point. */
export function ArrowPath({ pts, color, dash, width = 2 }) {
  const last = pts[pts.length - 1], prev = pts[pts.length - 2]
  const body = pts.slice(0, -1)
  const len = Math.hypot(last[0] - prev[0], last[1] - prev[1])
  const ux = (last[0] - prev[0]) / len, uy = (last[1] - prev[1]) / len
  const hx = last[0] - ux * 7, hy = last[1] - uy * 7
  const head = `${last[0]},${last[1]} ${hx - uy * 4.5},${hy + ux * 4.5} ${hx + uy * 4.5},${hy - ux * 4.5}`
  return (
    <g>
      <polyline points={[...body, [hx, hy]].map((p) => p.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} />
      <polygon points={head} fill={color} />
    </g>
  )
}
