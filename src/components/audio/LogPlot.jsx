/* One log-frequency line plot, drawn twice (narrow and wide) from the same
   data. Shared by the filter response, the measured responses and the bass
   figure. Only what it is given is drawn: it never interpolates, extends or
   smooths. Every colour is a site token, so both themes read.

   series  [{ key, pts: [[Hz, dB], ...], color, dash, width }]
   vlines  [{ x, label, row, color, dash, width, opacity }]  vertical lines
   marks   [{ x, y, label, dx, dy, anchor }]                  a point + label
   ticks   { narrow: [[Hz, 'label'], ...], wide: [...] }                      */

const VARIANTS = {
  narrow: { W: 340, H: 290, ml: 42, mr: 8, mt: 10, mb: 44, fs: 11 },
  wide:   { W: 640, H: 340, ml: 56, mr: 12, mt: 12, mb: 48, fs: 12 },
}

const f1 = (v) => v.toFixed(1)

function Drawing({ variant, name, series, vlines = [], marks = [], xDomain, ticks, yDomain, yTicks, yLabel, xLabel, zeroLine }) {
  const { W, H, ml, mr, mt, mb, fs } = VARIANTS[variant]
  const pw = W - ml - mr, ph = H - mt - mb
  const lx0 = Math.log10(xDomain[0]), lx1 = Math.log10(xDomain[1])
  const X = (f) => ml + ((Math.log10(f) - lx0) / (lx1 - lx0)) * pw
  const Y = (v) => mt + (1 - (v - yDomain[0]) / (yDomain[1] - yDomain[0])) * ph
  const clip = `${name}-${variant}-clip`
  const MUTED = 'var(--text-muted)'
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={`${variant === 'wide' ? 'fig-wide' : 'fig-narrow'} w-full h-auto`}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <clipPath id={clip}><rect x={ml} y={mt} width={pw} height={ph} /></clipPath>
      </defs>
      <rect x={ml} y={mt} width={pw} height={ph} fill="var(--panel-raised)" stroke="var(--chassis-border)" />
      {yTicks.map((v) => (
        <g key={`y${v}`}>
          <line x1={ml} x2={ml + pw} y1={Y(v)} y2={Y(v)} stroke="var(--seam)" />
          <text x={ml - 5} y={Y(v) + fs * 0.35} textAnchor="end" fontSize={fs} fill={MUTED} className="font-readout">{v}</text>
        </g>
      ))}
      {ticks[variant].map(([v, label]) => (
        <g key={`x${v}`}>
          <line x1={X(v)} x2={X(v)} y1={mt} y2={mt + ph} stroke="var(--seam)" />
          <text x={X(v)} y={mt + ph + fs + 5} textAnchor="middle" fontSize={fs} fill={MUTED} className="font-readout">{label}</text>
        </g>
      ))}
      {zeroLine && <line x1={ml} x2={ml + pw} y1={Y(0)} y2={Y(0)} stroke="var(--text-muted)" strokeWidth="1" />}
      <text x={ml + pw / 2} y={H - 5} textAnchor="middle" fontSize={fs} fill="var(--text-secondary)" className="font-mono-data">{xLabel}</text>
      <text transform={`translate(${fs + 1} ${mt + ph / 2}) rotate(-90)`} textAnchor="middle" fontSize={fs} fill="var(--text-secondary)" className="font-mono-data">{yLabel}</text>

      <g clipPath={`url(#${clip})`}>
        {vlines.map((v) => (
          <line
            key={`v${v.x}`}
            x1={X(v.x)} x2={X(v.x)} y1={mt} y2={mt + ph}
            stroke={v.color ?? MUTED} strokeWidth={v.width ?? 1.25} strokeDasharray={v.dash ?? '5 4'} opacity={v.opacity ?? 1}
          />
        ))}
        {series.map((s) => (
          <path
            key={s.key}
            d={s.pts.map(([f, v], i) => `${i ? 'L' : 'M'}${f1(X(f))} ${f1(Y(v))}`).join('')}
            fill="none" stroke={s.color} strokeWidth={s.width ?? 1.75} strokeDasharray={s.dash}
            strokeLinejoin="round" strokeLinecap="round"
          />
        ))}
      </g>
      {vlines.filter((v) => v.label).map((v) => (
        <text key={`vl${v.x}`} x={X(v.x) + 3} y={mt + fs + 1 + (v.row ?? 0) * (fs + 2)} fontSize={fs} fill="var(--text-secondary)" stroke="var(--panel-raised)" strokeWidth="3" paintOrder="stroke" className="font-readout">{v.label}</text>
      ))}
      {marks.map((m) => (
        <g key={`m${m.x}`}>
          <circle cx={X(m.x)} cy={Y(m.y)} r="4" fill="none" stroke="var(--text-primary)" strokeWidth="1.5" />
          <text x={X(m.x) + (m.dx ?? 8)} y={Y(m.y) + (m.dy ?? 4)} textAnchor={m.anchor ?? 'start'} fontSize={fs} fill="var(--text-primary)" stroke="var(--panel-raised)" strokeWidth="3" paintOrder="stroke" className="font-mono-data">{m.label}</text>
        </g>
      ))}
    </svg>
  )
}

export default function LogPlot(props) {
  return (
    <>
      <Drawing variant="narrow" {...props} />
      <Drawing variant="wide" {...props} />
    </>
  )
}
