import FigureFrame from './FigureFrame'
import { Block, Arrow } from './diagramParts'

/* The proposed lossless playback architecture. Equipment already in the
   system (Plex Media Server, Apple TV 4K, the receiver's HDMI input, the
   receiver and the loudspeakers) is drawn solid and tagged In use; everything
   the plan adds is dashed and tagged Proposed. The five players come from
   HOME_THEATRE.media.roles; Apple TV 4K is drawn as its own path.

   Wide and narrow drawings of the same data (see .fig-box in index.css). */

const LINE = 'var(--text-secondary)'
const DASH = '6 4'
const TAG = 'Proposed'
const HAVE = 'In use'

const CFG = {
  wide:   { W: 640, cls: 'fig-wide',   fx: 12, fw: 616, lx: 12, lw: 452, rx: 484, rw: 144, cols: 4, aw: 104, ah: 76, gap: 8 },
  narrow: { W: 340, cls: 'fig-narrow', fx: 12, fw: 316, lx: 12, lw: 212, rx: 232, rw: 96,  cols: 2, aw: 96,  ah: 76, gap: 8 },
}

function Drawing({ variant, apps, apple }) {
  const { W, cls, fx, fw, lx, lw, rx, rw, cols, aw, ah, gap } = CFG[variant]
  const nameMax = variant === 'wide' ? 14 : 11, subMax = variant === 'wide' ? 15 : 12
  const bh = 44, vgap = 22
  const r1 = 10, r2 = r1 + bh + vgap, fTop = r2 + bh + vgap
  const rows = Math.ceil(apps.length / cols)
  const fh = 24 + rows * ah + (rows - 1) * gap + 10
  const appsY = fTop + 24
  const osY = fTop + fh + vgap
  const hdY = osY + bh + vgap
  const rcY = hdY + bh + vgap
  const lsY = rcY + bh + vgap
  const H = lsY + bh + 10
  const lc = lx + lw / 2, rc = rx + rw / 2, mid = fx + fw / 2
  const full = (y, name, have = false) => <Block x={fx} y={y} w={fw} h={bh} name={name} dashed={!have} tag={have ? HAVE : TAG} nameMax={40} />
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={`${cls} w-full h-auto`} aria-hidden="true" focusable="false">
      {full(r1, 'Plex Media Server', true)}
      <Arrow x1={mid} y1={r1 + bh + 2} x2={mid} y2={r2 - 2} color={LINE} dash={DASH} />
      {full(r2, 'Network storage and access')}
      <Arrow x1={lc} y1={r2 + bh + 2} x2={lc} y2={fTop - 2} color={LINE} dash={DASH} />
      <Arrow x1={rc} y1={r2 + bh + 2} x2={rc} y2={appsY - 2} color={LINE} dash={DASH} />

      <rect x={lx} y={fTop} width={lw} height={fh} rx="4" fill="none" stroke={LINE} strokeWidth="1.25" strokeDasharray="7 5" />
      <text x={lx + 8} y={fTop + 16} fontSize="12" fill="var(--text-primary)" className="legend">Playback applications</text>
      {apps.map((a, i) => (
        <Block
          key={a.name}
          x={lx + 6 + (i % cols) * (aw + gap)} y={appsY + Math.floor(i / cols) * (ah + gap)} w={aw} h={ah}
          name={a.name} sub={a.role} dashed tag={TAG} nameMax={nameMax} subMax={subMax} nameSize={13} subSize={12}
        />
      ))}
      <Block x={rx} y={appsY} w={rw} h={ah} name={apple.name} sub={apple.role} tag={HAVE} nameMax={nameMax} subMax={subMax} nameSize={13} subSize={12} />

      <Arrow x1={lc} y1={fTop + fh + 2} x2={lc} y2={osY - 2} color={LINE} dash={DASH} />
      <Block x={lx} y={osY} w={lw} h={bh} name="Operating-system audio" dashed tag={TAG} nameMax={40} />
      <Arrow x1={lc} y1={osY + bh + 2} x2={lc} y2={hdY - 2} color={LINE} dash={DASH} />
      <Arrow x1={rc} y1={appsY + ah + 2} x2={rc} y2={hdY - 2} color={LINE} />
      {full(hdY, 'HDMI', true)}
      <Arrow x1={mid} y1={hdY + bh + 2} x2={mid} y2={rcY - 2} color={LINE} />
      {full(rcY, 'AV receiver', true)}
      <Arrow x1={mid} y1={rcY + bh + 2} x2={mid} y2={lsY - 2} color={LINE} />
      {full(lsY, '5.1.2 loudspeakers', true)}
    </svg>
  )
}

export default function PlaybackArchitecture({ roles, n, id = 'playback-architecture' }) {
  const apple = roles.find((r) => r.name === 'Apple TV 4K')
  const apps = roles.filter((r) => r.name !== 'Apple TV 4K')
  return (
    <FigureFrame
      id={id}
      n={n}
      title="Proposed playback architecture"
      kind="prop"
      kindWord="Proposed"
      caption="Solid blocks are equipment already in use. Dashed blocks are the proposal and have not been built or tested. Apple TV 4K keeps its own path to the receiver."
      summary={`Partly proposed. In use now: Plex Media Server, Apple TV 4K, the receiver's HDMI input, the AV receiver and the 5.1.2 loudspeakers. Proposed, not built: network storage and access, the playback applications and operating-system audio. Plex Media Server feeds network storage and access. From there, two paths: the playback applications (${apps.map((a) => `${a.name}, ${a.role}`).join('; ')}) pass through operating-system audio, and Apple TV 4K (${apple.role}) is its own path. Both reach HDMI, then the AV receiver, then the 5.1.2 loudspeakers.`}
      legend={[
        { label: 'In use', swatch: { color: LINE, width: 2 } },
        { label: 'Proposed block or connection, not built', swatch: { color: LINE, dash: DASH, width: 2 } },
      ]}
    >
      <Drawing variant="wide" apps={apps} apple={apple} />
      <Drawing variant="narrow" apps={apps} apple={apple} />
    </FigureFrame>
  )
}
