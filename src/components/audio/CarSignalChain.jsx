import FigureFrame from './FigureFrame'
import { Block, Arrow, ArrowPath } from './diagramParts'

/* The two chains in the car project, drawn as different things.

   Playback chain (solid blocks and arrows): the configuration in use, from
   the phone to the cabin. Measurement path (dashed blocks, dashed arrows, a
   dashed frame): Cabin to UMIK-1 to workstation to analysis to optimization,
   which ran earlier and is separate from the phone; its result, the filter
   settings, is carried by the dashed arrow into the Wavelet and Qudelix
   blocks. Data: CAR_AUDIO.playbackChain and .measurementChain.

   Wide (row) and narrow (column) drawings of the same data; the figure's
   width picks one (see .fig-box in index.css). */

const PLAY = 'var(--flow-edge)'
const MEAS = 'var(--text-secondary)'
const LABEL_PLAY = 'Playback chain · in use'
const LABEL_MEAS = 'Measurement path · earlier, separate from the phone'
const FEED = 'filter settings'
const isWavelet = (b) => b.name === 'Wavelet'
const isQudelix = (b) => b.name === 'Qudelix-5K'

function Wide({ play, meas }) {
  const W = 1000, pad = 12, bw = 120, h = 84
  const gap = (W - pad * 2 - play.length * bw) / (play.length - 1)
  const x = (i) => pad + i * (bw + gap)
  const c = (i) => x(i) + bw / 2
  const y1 = 30, y2 = 232, bus = 162
  const iW = play.findIndex(isWavelet), iQ = play.findIndex(isQudelix)
  const last = meas.length - 1
  return (
    <svg viewBox={`0 0 ${W} 338`} className="fig-wide w-full h-auto" aria-hidden="true" focusable="false">
      <text x={pad + 2} y="20" fontSize="12" fill="var(--text-primary)" className="legend">{LABEL_PLAY}</text>
      {play.map((b, i) => (
        <g key={b.name}>
          <Block x={x(i)} y={y1} w={bw} h={h} name={b.name} sub={b.sub} nameMax={14} subMax={16} nameSize={13} subSize={12} />
          {i < play.length - 1 && <Arrow x1={x(i) + bw + 3} y1={y1 + h / 2} x2={x(i + 1) - 3} y2={y1 + h / 2} color={PLAY} />}
        </g>
      ))}
      <rect x="6" y="202" width={W - 12} height="128" rx="4" fill="none" stroke={MEAS} strokeWidth="1.25" strokeDasharray="7 5" />
      <text x={pad + 4} y="221" fontSize="12" fill="var(--text-primary)" className="legend">{LABEL_MEAS}</text>
      {meas.map((b, i) => (
        <g key={b.name}>
          <Block x={x(i)} y={y2} w={bw} h={h} name={b.name} sub={b.sub} dashed nameMax={14} subMax={16} nameSize={13} subSize={12} />
          {i < last && <Arrow x1={x(i) + bw + 3} y1={y2 + h / 2} x2={x(i + 1) - 3} y2={y2 + h / 2} color={MEAS} dash="5 4" />}
        </g>
      ))}
      <ArrowPath pts={[[c(last), y2], [c(last), bus], [c(iW), bus], [c(iW), y1 + h + 3]]} color={MEAS} dash="6 4" />
      <Arrow x1={c(iQ)} y1={bus} x2={c(iQ)} y2={y1 + h + 3} color={MEAS} dash="6 4" />
      <text x={(c(iW) + c(last)) / 2} y={bus - 8} textAnchor="middle" fontSize="13" fill="var(--text-primary)" className="font-mono-data">{FEED}</text>
    </svg>
  )
}

function Narrow({ play, meas }) {
  const W = 340, bx = 12, bw = 236, h = 46, step = 66
  const y1 = 30
  const fy = y1 + play.length * step + 8             // frame top
  const y2 = fy + 50                                  // first measurement block
  const H = y2 + (meas.length - 1) * step + h + 14
  const iW = play.findIndex(isWavelet), iQ = play.findIndex(isQudelix)
  const mid = (y) => y + h / 2
  const lineX = 294
  const last = meas.length - 1
  const yW = mid(y1 + iW * step), yQ = mid(y1 + iQ * step), yO = mid(y2 + last * step)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="fig-narrow w-full h-auto mx-auto max-w-[30rem]" aria-hidden="true" focusable="false">
      <text x="14" y="20" fontSize="11.5" fill="var(--text-primary)" className="legend">{LABEL_PLAY}</text>
      {play.map((b, i) => (
        <g key={b.name}>
          <Block x={bx} y={y1 + i * step} w={bw} h={h} name={b.name} sub={b.sub} align="start" nameMax={30} subMax={34} nameSize={13} subSize={12} />
          {i < play.length - 1 && <Arrow x1={bx + bw / 2} y1={y1 + i * step + h + 2} x2={bx + bw / 2} y2={y1 + (i + 1) * step - 2} color={PLAY} />}
        </g>
      ))}
      <rect x="6" y={fy} width={W - 12} height={H - fy - 6} rx="4" fill="none" stroke={MEAS} strokeWidth="1.25" strokeDasharray="7 5" />
      <text x="14" y={fy + 20} fontSize="11.5" fill="var(--text-primary)" className="legend">Measurement path · earlier,</text>
      <text x="14" y={fy + 35} fontSize="11.5" fill="var(--text-primary)" className="legend">separate from the phone</text>
      {meas.map((b, i) => (
        <g key={b.name}>
          <Block x={bx} y={y2 + i * step} w={bw} h={h} name={b.name} sub={b.sub} dashed align="start" nameMax={30} subMax={34} nameSize={13} subSize={12} />
          {i < last && <Arrow x1={bx + bw / 2} y1={y2 + i * step + h + 2} x2={bx + bw / 2} y2={y2 + (i + 1) * step - 2} color={MEAS} dash="5 4" />}
        </g>
      ))}
      <ArrowPath pts={[[bx + bw, yO], [lineX, yO], [lineX, yW], [bx + bw + 3, yW]]} color={MEAS} dash="6 4" />
      <Arrow x1={lineX} y1={yQ} x2={bx + bw + 3} y2={yQ} color={MEAS} dash="6 4" />
      <text transform={`translate(${lineX + 17} ${(yW + yO) / 2}) rotate(-90)`} textAnchor="middle" fontSize="12" fill="var(--text-primary)" className="font-mono-data">{FEED}</text>
    </svg>
  )
}

export default function CarSignalChain({ playbackChain, measurementChain, n, id = 'car-signal-chain' }) {
  const cabin = playbackChain[playbackChain.length - 1]
  const meas = [cabin, ...measurementChain]
  return (
    <FigureFrame
      id={id}
      n={n}
      title="Playback chain and measurement path"
      kind="impl"
      kindWord="Implemented configuration"
      at="lg"
      className="mb-12"
      caption="The solid chain is the setup in use, phone to cabin. The dashed path is the earlier measurement and analysis on separate hardware; its output, the filter settings, is what Wavelet and the Qudelix-5K are set to."
      summary={`Playback chain, in use: ${playbackChain.map((b) => `${b.name} (${b.sub})`).join(', then ')}. Measurement path, earlier and separate from the phone: ${meas.map((b) => `${b.name} (${b.sub})`).join(', then ')}. The optimisation produces the filter settings, which feed Wavelet and the Qudelix-5K.`}
      legend={[
        { label: 'Playback chain, in use', swatch: { color: PLAY, width: 2 } },
        { label: 'Measurement path and filter-settings feedback', swatch: { color: MEAS, dash: '5 4', width: 2 } },
      ]}
    >
      <Wide play={playbackChain} meas={meas} />
      <Narrow play={playbackChain} meas={meas} />
    </FigureFrame>
  )
}
