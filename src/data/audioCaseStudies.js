// ─── Audio Systems Engineering & DSP: text the two case studies show ─────────
// /projects/car-audio-dsp and /projects/home-theatre-acoustics. First person,
// as the rest of the site, and the same spelling (-ise, centre, metre).
//
// Evidence kinds as the pages mark them (components/ui/Evidence.jsx):
//   meas = measured · calc = calculated from stated numbers · pred = predicted
//   by the project's model, not measured afterwards · impl = a configuration
//   in use · reported = a count from the project's own record · prop = proposed
//
// Home theatre: every number comes from the project's own REW exports and
// reports (1 December 2026). The curves are src/data/homeTheatreMeasurements.json,
// generated from the raw exports by docs/redesign/audio/gen_home_theatre_data.py;
// the subwoofer phase rows below are copied from the project's
// subphase_results.csv at 100 Hz, and the page recomputes the sums from them.
//
// Car: the analysis package lives on another computer and was NOT re-read for
// this page. Its figures (6.77, 7.34, 3.92, 52/52, 46/46, 9/9) come from Nic's
// project summary and are labelled as coming from the project record. Check
// them against REPORT.md, band_results.csv, eq_coefficients.csv and
// headroom.csv before release. The filter curves and the −1.9 dB headroom
// figure are calculated here from the filter settings in use.
//
// Nothing here names a serial number, a network address or a local path.

export const AUDIO_SECTION = {
  key: 'audio',
  label: 'Audio Systems Engineering & DSP',
  short: 'Audio & DSP',
  intro:
    'Two measurement-led audio projects in two very different spaces, a small car cabin and an open-plan living room. In both I kept the existing hardware, measured first, and let the data decide what to change and what to leave alone.',
}

// ── Case study A: the car ────────────────────────────────────────────────────

export const CAR_AUDIO_PATH = '/projects/car-audio-dsp'

export const CAR_AUDIO = {
  eyebrow: 'Signal Processing · Measurement',
  title: 'Measurement-Driven Automotive Audio Optimisation',
  intro:
    'My 2005 Toyota Echo still has its factory head unit and speakers. I wanted to find out how much better it could sound without replacing either, so I treated it as a measurement problem. I measured the cabin with a calibrated microphone, analysed the recordings in Python, and built a two-stage EQ on the phone that feeds the car’s AUX input. The car has not been remeasured with the final setup yet, so the improvement figures on this page are what my model predicts.',

  // The 200–300 Hz left/right imbalance drawn in the figure.
  imbalance: { band: '200–300 Hz', beforeDb: 7.34, predictedDb: 3.92 },

  highlights: [
    { value: '127', unit: 'points', label: 'Global EQ curve, the same in both channels', kind: 'impl' },
    { value: '6.77', unit: 'dB', label: 'Largest left/right difference across the analysis bands', kind: 'meas' },
    { value: '7.34 → 3.92', unit: 'dB', label: 'Imbalance at 200–300 Hz: measured before, predicted with F1', kind: 'pred' },
    { value: '−1.9', unit: 'dB', label: 'Highest net gain through the Qudelix stage, left channel', kind: 'calc' },
  ],

  problem: [
    'The goal was better tonal balance, tighter bass, a centred stereo image and clearer vocals, with the car’s own head unit and speakers left in place.',
    'A car is a hard room to correct. The cabin is small enough that its lowest resonances land in the bass range, and the driver’s seat is much closer to the left door than the right. Glass and hard trim send reflections back within a few milliseconds. A correction that looks right at one head position can be wrong a few centimetres away, so I did not want to tune anything by ear until I had measured it.',
  ],

  measurement: [
    'I used a miniDSP UMIK-1 with the calibration file issued for its serial number, recording 48 kHz, 24-bit PCM on a Linux workstation and analysing it in Python with NumPy and SciPy. My project summary describes measuring at several points around my head position and averaging them, so that no single position’s interference pattern drives the correction, and repeating measurements at the same points to check that the results held from one run to the next. That description has not been rechecked against the analysis package for this write-up.',
    'That measurement setup is separate from the phone that plays music in the car now. The original recordings describe the car’s own system before any EQ existed; the phone settings came later.',
    'The number of microphone positions, and the smoothing and level normalisation applied before averaging, are not given here: I could not recheck them against the analysis package for this write-up, and I would rather leave them out than quote them from memory.',
  ],
  sourceNote:
    'The measured figures on this page come from my analysis package, which is on another computer and was not re-run for this write-up. The filter curves and the headroom figures are calculated on this page from the settings in use.',

  findings: [
    'I expected the work to be mostly tonal. The data said otherwise: the bigger problem was the difference between the two channels. The left channel was weaker in the bass, and the gap between left and right changed with frequency rather than being a simple level offset. Across the analysis bands, the largest left/right difference was 6.77 dB.',
    'A difference that changes with frequency cannot be fixed with the balance control. Turning the left channel up would fix one band and make others worse. That is what pushed me toward a separate correction for each channel.',
    'I never found the physical cause of the left channel’s weaker bass. It could be the speaker, the door it is mounted in, or where it sits relative to my head, and my measurements cannot tell those apart. The correction treats the symptom; the cause is still open.',
  ],

  stages: {
    why: 'The two problems needed different tools, so I split the correction into two stages. A tonal correction should be identical in both channels. The asymmetry needs a different filter on each side. Keeping them separate also meant I could change one without disturbing the other, and check each on its own.',
    global: {
      title: 'Stage 1: global tonal correction',
      where: 'Wavelet on Android · 127-point AutoEQ curve',
      points: [
        'A personal target curve, built from the averaged measurements.',
        'Broad correction toward that target, the same in both channels.',
        'Bass kept at the level I preferred in listening, rather than flattened to the target.',
        'Only light changes in the upper treble, where the response shifts most with small head movements.',
      ],
    },
    channel: {
      title: 'Stage 2: independent channel correction',
      where: 'Qudelix-5K · separate left and right parametric EQ',
      points: [
        'Frequency-dependent correction for the left/right difference.',
        'A 1 dB broadband offset between the channels, set with the pre-gains.',
        'Small filters in the bass, where the asymmetry is largest and least predictable.',
        'Pre-gain on each channel to make room for the boosts.',
      ],
    },
  },

  // The F1 filter set in use, per channel (Qudelix-5K). Pre-gain in dB.
  filters: {
    left:  { preGainDb: -4, bands: [{ fHz: 90, gainDb: 1.5, q: 1.5 }, { fHz: 240, gainDb: 2.0, q: 2.0 }] },
    right: { preGainDb: -5, bands: [{ fHz: 90, gainDb: -0.6, q: 1.5 }, { fHz: 240, gainDb: -0.7, q: 2.0 }] },
  },

  // Why F1. The only documented reasoning available here is the project
  // summary's one line: a compromise between reducing the bass asymmetry and
  // keeping tonal balance and headroom. Final acceptance (R11): the fuller
  // rationale this page used to give was inferred, not documented, so it is
  // stated as not yet reconstructed until the evidence package is re-read.
  choosing: [
    'F1 is the filter set I chose for Stage 2, and it is deliberately modest: two filters per channel, no filter boosting more than 2 dB or cutting more than 1 dB, and no Q above 2. The left channel is lifted at 90 Hz and 240 Hz, the right channel is trimmed slightly at the same two frequencies, and the pre-gains put the left channel 1 dB above the right overall.',
    'My project summary describes F1 as a compromise between reducing the bass asymmetry and keeping the tonal balance and the headroom. The detailed rationale for choosing F1 over larger filter sets has not yet been independently reconstructed from the original evidence package, so I do not present one here as a documented decision. What the settings themselves show is that every filter is small, and the model predicts a partial reduction of the 200–300 Hz imbalance, not its removal (section 06).',
  ],

  prediction: [
    'Two imbalance figures appear on this page, and they are not the same measurement. 6.77 dB is the largest left/right difference across the standard bands in my analysis. 7.34 dB is the F1 evaluation’s own figure, taken over 200–300 Hz, the region around the 240 Hz filters. The two are calculated over different frequency windows, which is why the 200–300 Hz figure can come out higher than the largest standard-band figure. They should not be compared directly.',
    'With F1 in place, the model predicts the 200–300 Hz imbalance drops from 7.34 dB to 3.92 dB, a reduction of 3.42 dB. That comes from the measured responses and the filter maths, not from a new measurement of the car.',
    'The prediction is not uniform. In some bands the model has the channels slightly less alike after correction than before; the reduction is predicted where the asymmetry was largest. In the model, F1 reduces the asymmetry; it does not remove it.',
  ],

  gainStaging: [
    'Every boost comes out of digital headroom, so I checked the Qudelix stage on its own first. Adding the pre-gain and both filters at every frequency, the left channel peaks at −1.9 dB net at 239 Hz: +2.0 dB from the 240 Hz filter, about 0.1 dB from the tail of the 90 Hz filter, and −4 dB of pre-gain under both. The right channel only cuts, so it never rises above its −5 dB pre-gain. On its own, the Qudelix stage cannot lift a full-scale signal above 0 dBFS.',
    'That is not the same as saying the chain cannot clip. The Wavelet curve sits upstream with its own boosts and pre-amp, so the real margin is the sum of both curves at each frequency. Heavily mastered tracks can also carry inter-sample peaks above 0 dBFS. The analysis package has a headroom table; the figures here are only the part I can recalculate from the settings on this page.',
    'On the analog side, I ran the Qudelix-5K in its 2 Vrms output mode into the AUX input. I do not know the highest voltage that input accepts before it clips, and I have not measured it, so the analog level is set by listening for now rather than against a measured limit.',
  ],

  listening: [
    'Measurement does not settle everything in a car. I also worked through the fader position and how the speakers combine at the seat, rather than leaving either at its default.',
    'The bass level was the one thing I set by ear on purpose. Stage 1 keeps more bass than the target curve calls for, at a level I settled on over several listening sessions. That is a preference, and I have kept it labelled as one.',
  ],

  record: {
    intro:
      'I packaged the analysis so it can be rerun from scratch: a reproduction script, the frequency data, the filter coefficients, the band results, a WAV audit, a headroom table and SHA-256 checksums for every file. On its last run the package reported:',
    items: [
      { value: '52 / 52', label: 'file-integrity checks' },
      { value: '46 / 46', label: 'responses reproduced' },
      { value: '9 / 9', label: 'software tests passed' },
    ],
    caveat: 'These are the package’s own counts from that run. I have not rerun them for this page.',
  },

  open: [
    'The combined Wavelet and Qudelix setup has not yet been measured in the car. That is the next step: measure F1 at the same microphone positions and compare it with the prediction.',
    'The physical cause of the left channel’s weaker bass.',
    'The highest voltage the AUX input accepts before clipping.',
    'An optional filter near 950 Hz. I tried it, but it is not clearly an improvement, so it is not part of F1.',
  ],

  learned: [
    'Measure before deciding what the problem is. I went in expecting a tonal fix and came out with a channel-balance problem.',
    'Keep corrections small when the cause is unknown. A filter that fixes the measurement can still be wrong for the car.',
    'Keep measured, calculated and predicted numbers apart. The 3.92 dB figure is a model result, and it stays one until the car is measured again.',
  ],

  // Signal flow for the figure: playback blocks in the main column,
  // measurement blocks on the separate, earlier path.
  playbackChain: [
    { name: 'Samsung Galaxy S24 Ultra', sub: 'Source' },
    { name: 'Plexamp', sub: 'Player' },
    { name: 'Wavelet', sub: '127-point global EQ' },
    { name: 'Qudelix-5K', sub: 'Left/right PEQ · DAC' },
    { name: 'Toyota AUX input', sub: 'Head unit' },
    { name: 'Factory speakers', sub: 'Unchanged' },
    { name: 'Cabin', sub: 'Acoustic response' },
  ],
  measurementChain: [
    { name: 'UMIK-1', sub: 'Calibrated microphone' },
    { name: 'Linux workstation', sub: '48 kHz · 24-bit capture' },
    { name: 'Python analysis', sub: 'NumPy · SciPy' },
    { name: 'Constrained optimisation', sub: 'Filter settings' },
  ],
}

// ── Case study B: the home theatre ───────────────────────────────────────────

export const HOME_THEATRE_PATH = '/projects/home-theatre-acoustics'

// Subwoofer contribution relative to each speaker's own output at 100 Hz,
// copied from the project's subphase_results.csv (sub-on minus sub-off as
// complex responses, after timing alignment). levelDb = sub contribution
// minus speaker level; phaseDeg = phase of the sub contribution relative to
// the speaker; netDb = the recorded sum relative to the speaker alone. The
// page recomputes netDb from levelDb and phaseDeg, and a test checks the two
// agree.
export const SUB_PHASE_100HZ = [
  { ch: 'Front left',       levelDb: 12.19, phaseDeg: -110.5, netDb: 11.67 },
  { ch: 'Front left, repeat', levelDb: 10.64, phaseDeg: -107.4, netDb: 10.24 },
  { ch: 'Front right',      levelDb: 2.22,  phaseDeg: 138.7,  netDb: -1.38 },
  { ch: 'Centre',           levelDb: 4.65,  phaseDeg: 83.2,   netDb: 6.36 },
  { ch: 'Surround left',    levelDb: 2.56,  phaseDeg: -107.0, netDb: 3.04 },
  { ch: 'Surround right',   levelDb: 5.94,  phaseDeg: -37.7,  netDb: 9.07 },
]

/** Sum of a speaker and a second arrival g (dB re the speaker) at phase φ,
    relative to the speaker alone: 20·log10|1 + g·e^{jφ}|. */
export function sumDb(levelDb, phaseDeg) {
  const g = Math.pow(10, levelDb / 20)
  const p = (phaseDeg * Math.PI) / 180
  return 20 * Math.log10(Math.hypot(1 + g * Math.cos(p), g * Math.sin(p)))
}

export const HOME_THEATRE = {
  eyebrow: 'Acoustics · Measurement · Systems',
  title: 'Home Theatre Acoustics & Lossless Digital Audio Architecture',
  intro:
    'A mixed-brand 5.1.2 Dolby Atmos system in an open-plan living room. The receiver had already run its own automatic calibration before I started, and I wanted to know what that calibration actually left at the listening seat. I measured every channel with a calibrated microphone and Room EQ Wizard, then worked through the exports in Python. No receiver setting has been changed yet: the data found real problems, and it also showed that most of them cannot be fixed with one setting. The second half of the project is a playback architecture for lossless multichannel media, which is proposed, not built.',

  highlights: [
    { value: '22.7', unit: 'dB', label: 'Front-left bass, peak at 53 Hz to dip at 118 Hz', kind: 'meas' },
    { value: '6.3', unit: 'dB', label: 'Centre below the front pair, 500 Hz–2 kHz', kind: 'meas' },
    { value: '−1.4', unit: 'dB', label: 'Front right plus subwoofer at 100 Hz, against the speaker alone', kind: 'meas' },
    { value: '45–63', unit: 'Hz', label: 'First-order axial room modes, from the dimensions', kind: 'calc' },
  ],

  system: [
    { label: 'Receiver',     value: 'Pioneer VSX-935 · 5.1.2' },
    { label: 'Calibration',  value: 'Pioneer Full Auto MCACC, run before this project and left in place' },
    { label: 'Front',        value: 'Klipsch Synergy F-30' },
    { label: 'Centre',       value: 'PSB (label reads Image C4; not confirmed)' },
    { label: 'Surround',     value: 'Tangent Spectrum X4' },
    { label: 'Height',       value: 'Polk Monitor XT90 Dolby Atmos modules' },
    { label: 'Subwoofer',    value: 'Klipsch K-100SW' },
    { label: 'Sources',      value: 'Apple TV 4K · Plex Media Server' },
    { label: 'Measurement',  value: 'miniDSP UMIK-1 (90° calibration) · Room EQ Wizard 5.31.3 · FlexASIO on Windows · 48 kHz log sweeps' },
    { label: 'Analysis',     value: 'Python · NumPy · SciPy · Matplotlib, offline from the REW exports' },
  ],

  // The earlier calibration, kept distinct from changes not yet made.
  startingPoint: [
    'Before I measured anything, the receiver had been calibrated with Pioneer’s Full Auto MCACC. That calibration set every speaker to Small with a 100 Hz crossover to the subwoofer, and it chose the channel levels, the distance settings and its own room EQ. I left all of it in place and did not re-run it. Every measurement on this page is the system as MCACC left it. That was the point: I wanted to see what the automatic calibration had achieved before deciding what, if anything, to change.',
  ],

  chainCheck: [
    'The first problem was in the measurement chain, not the room. REW could not read sensible live levels from the microphone. Windows’ Voice Clarity noise suppression was running on the UMIK-1 input and gating the signal, which is the last thing a measurement microphone needs. With that one input setting turned off, REW read the room’s noise floor and the sweeps became usable.',
    'Each sweep ran at −20 dBFS (−30 dBFS for the subwoofer) with REW’s 80 dB SPL abort limit on, one channel at a time, with the microphone fixed at the centre seat at ear height. A front-left anchor sweep at the end of each set checked that the microphone had not moved; it repeated to within 0.04 ms over 40 minutes.',
    'Two more problems turned up along the way. The subwoofer most likely dropped into its automatic standby between sweeps, which took the bass out of one measurement; I did not see its standby light, so that cause is inferred. A short wake-up burst before each sweep fixed it, and the repeat matched the original’s shape at exactly the 5.0 dB lower level I had set. REW’s timing reference also turned out to jump between two states about 0.5 ms apart, roughly 27 samples at 48 kHz. Repeats always landed on one state or the other, so I measured the channels that mattered at least twice and accounted for the jump in the timing and phase analysis instead of trusting single readings.',
  ],

  responses: [
    'Every channel is compared on the same scale at the same seat. The scale is REW’s relative sweep level, so differences between channels are meaningful and absolute SPL is not.',
    'The centre speaker was the clearest problem. Between 500 Hz and 2 kHz, the band that carries most dialogue, it sits 6.3 dB below the average of the front pair and 3.8 dB below the average of all five speakers. MCACC set its trim to +0.5 dB, so the existing calibration did not correct for it.',
    'The surrounds are 10–12 dB below the fronts at 2–5 kHz. I have not checked their aim, which would be the first thing to look at. Front left averages 1.7 dB below front right, and part of that is MCACC’s own trims, which give front right 1 dB more than front left.',
  ],

  room: {
    dims: [
      { label: 'Length', value: '3.810 m' },
      { label: 'Width',  value: '3.353 m' },
      { label: 'Height', value: '2.743 m' },
      { label: 'Volume', value: '35.04 m³' },
    ],
    dimsNote: 'Dimensions as stated for the room (12.5 × 11 × 9 ft), not measured for this project.',
    method: [
      'In a rectangular room with rigid walls, sound resonates at frequencies set by the room’s dimensions. The strongest of these are the axial modes, which bounce between one pair of opposite surfaces. A first-order axial mode has a pressure maximum at each of the two surfaces and a null halfway between them, so whether it shows up at the seat as a peak or a dip depends on where the seat and the source sit in that pattern. The calculated frequencies say where to look, not what I will see.',
      'The model is a first approximation here. The room opens onto a kitchen and a stairwell, so some of its boundaries are not walls at all, and those modes will be weaker and shifted.',
    ],
    schroeder: {
      formula: 'f ≈ 2000·√(T60/V) = 2000·√(0.55/35.04) ≈ 250 Hz',
      note: 'The Schroeder frequency estimates where individual modes stop dominating and the response becomes statistical. T60 here is the roughly 0.55 s decay I measured at the seat at mid frequencies (T20, 500 Hz–4 kHz). The open plan makes the effective volume larger, so the real transition is probably lower. Treat it as a rough boundary: below about 250 Hz, single modes can shape what the seat hears.',
    },
    findings: [
      'Every channel shows the same broad rise between 40 and 60 Hz, peaking 6.5 to 8.4 dB above its own 25–200 Hz average at 44–53 Hz. Two of the three first-order modes, 45.0 Hz (length) and 51.1 Hz (width), fall inside that range. The height mode at 62.5 Hz does not show up as a separate feature.',
      'The rise looks the same on all five speakers because it comes from the same source. With every speaker set to Small, the receiver sends everything below 100 Hz to the subwoofer, so the bass in each channel’s sweep is the subwoofer playing through the room. Unplugging the subwoofer confirmed it: front left at 40 Hz dropped by 14.3 dB. From one seat I cannot separate the room’s modes from the subwoofer’s own response, so the modes are a likely contributor to the rise, not a proven cause.',
      'Above the crossover the picture changes. Deep, narrow dips sit between 104 and 127 Hz on most channels, and front left falls about 14 dB below its bass average at 118 Hz. That dip is still there with the subwoofer unplugged, so it is not the subwoofer and speaker cancelling. The second-order modes at 102.3 Hz (width) and 125.0 Hz (height) fall in that range, but reflections off nearby surfaces could produce the same dips, and one microphone position cannot tell the two apart.',
    ],
  },

  nulls: [
    'A peak is extra energy arriving at the seat, and a cut removes it without using any headroom. A narrow dip is usually different: two arrivals of the same sound meeting out of phase. Boosting it feeds both arrivals equally, so they still cancel at that spot, while the rest of the room gets louder and the amplifier and processing lose headroom.',
    'So I left the 104–127 Hz dips alone. Only an average over several seats would show whether any of them is stable enough to be worth treating, and I have not taken that average yet.',
  ],

  integration: [
    'To see how the subwoofer and each speaker combine around the crossover, I needed the subwoofer’s contribution on its own, with its phase. I measured each speaker twice against REW’s acoustic timing reference, once normally and once with the subwoofer’s power cord pulled, and subtracted the two as complex responses. Both share the same timing reference, so the difference is what the subwoofer adds, in level and in phase.',
    'The timing-reference jump mattered here. A 0.5 ms shift is 18° at 100 Hz, enough to spoil a phase comparison, so before subtracting I shifted each subwoofer-on response to line up with the leading edge of its subwoofer-off partner. Repeat sweeps that landed in the other timing state then agreed to within about 10°. Without the shift, some of those repeats would have been 15–30° off.',
  ],
  phaseNote:
    'Sum relative to the speaker alone = 20·log₁₀|1 + g·e^(jφ)|, where g is the subwoofer’s level relative to the speaker and φ the phase between them. The in-phase column is the same sum with φ = 0.',
  phaseFindings: [
    'At 100 Hz the subwoofer’s phase against the speaker runs from about −110° at front left to +139° at front right. Front right is the worst case: the subwoofer arrives 2.2 dB stronger than the speaker but 139° out of phase, so the pair sums to 1.4 dB below the speaker alone. In phase, the same two signals would sum to 7.2 dB above it.',
    'No single setting fixes that. The subwoofer is shared, so a polarity or delay change that helps one speaker moves all the others too. I calculated a polarity flip offline: averaged over 80–120 Hz it would help front right (+2.4 dB) and surround left (+3.2 dB), hurt front left (−1.8 dB) and surround right (−4.6 dB), and barely change the centre (−0.5 dB). A single delay does not fit either; fitting one to the phase between 55 and 140 Hz left 21–58° RMS error and gave delays from −14 to +4 ms depending on the speaker. The differences come from where the speakers sit and their own crossovers, not from one wrong setting.',
  ],

  timing: [
    'The timing reference also gave arrival times. The three front speakers arrive within about 0.2 ms of each other. Both surrounds arrive early, by 0.9–1.5 ms depending on the timing state, which is about 0.3–0.5 m of path.',
    'I checked that against tape measurements to the seat: 2.51 m to each front, 2.59 m to the centre and 1.14 m to each surround, against MCACC’s distance settings of 3.17 and 3.11 m, 3.02 m and 1.28 and 1.34 m. The receiver delays each nearer speaker by the difference in set distances, so the tape and the settings together predict the arrivals. For the fronts the prediction lands within about 0.6 ms of the measurement. For the surrounds it predicts 1.3–1.5 ms late, and they actually arrive 0.9–1.5 ms early. Something in that chain is wrong, whether the tape points, MCACC’s distances or the receiver’s own delay, and until I know which, changing a distance setting would be guessing. The settings are unchanged.',
  ],

  // Not made: each would be one change against the MCACC baseline.
  nextIntro:
    'None of these has been made. Each would be a single change against the MCACC baseline, measured, compared and rolled back if it is not better:',
  next: [
    'Centre level +1.0 dB (MCACC set +0.5 dB), aimed at the 6.3 dB gap in the dialogue band.',
    'Crossover at 80 and 120 Hz against the current 100 Hz. The 100 Hz point sits between the 90.0 Hz and 102.3 Hz second-order modes, near the height modules’ roughly 94 Hz lower limit, and right where front right cancels the subwoofer.',
    'Surround distances about 0.3 m shorter, to test whether the early arrival is a setting.',
    'Subwoofer polarity, judged speaker by speaker rather than on one average.',
  ],
  nextAfter:
    'Before any of those, the measurements need to cover more than one seat: a 5- to 9-point average across the seating area, and the height channels measured with an Atmos source.',

  media: {
    point:
      'This part started from a simple question: when Plex says Direct Play, what does that prove? Only that the server did not transcode the file. It says nothing about what the player decoded, whether the operating system resampled or mixed it, which channel ended up on which speaker, or whether Atmos metadata reached the receiver. Each of those has to be checked at the end of the chain, so I wrote down what the chain has to do:',
    requirements: [
      'Dolby TrueHD and DTS-HD Master Audio either decoded losslessly or passed to the receiver untouched, with Atmos and DTS:X metadata intact.',
      'Multichannel PCM at the source’s own sample rate, not resampled by the operating system.',
      'Correct channel mapping for quadraphonic and other non-5.1 music.',
      'No software volume control or processing between the decoder and HDMI.',
      'Transcoding only where a client cannot play a format, and only by choice.',
    ],
    bandwidth: {
      formula: '8 channels × 192 kHz × 24 bits',
      result: '36.864 Mb/s',
      note: 'The largest raw PCM stream the chain has to carry, before HDMI packet overhead. It is a calculated payload, not a measured link rate. Bandwidth is not the hard part of this design; getting every stage to pass the stream through untouched is.',
    },
    roles: [
      { name: 'Plex HTPC', role: 'Films and series' },
      { name: 'Kodi', role: 'Multichannel music' },
      { name: 'foobar2000', role: 'Specialist decoding' },
      { name: 'Plexamp', role: 'Stereo music' },
      { name: 'Apple TV 4K', role: 'Everyday streaming' },
    ],
    plan:
      'The dedicated playback computer is not deployed. I plan to test the idea first on hardware already here: the Windows laptop I used for the measurements is already connected to the receiver over HDMI. A mini PC only gets bought if those tests show the architecture is worth building.',
  },

  status: {
    done: [
      'A measurement chain I could trust, after finding the noise suppression that was gating the microphone.',
      'A single-seat baseline of all five speakers and the subwoofer, with repeats where they mattered.',
      'Arrival timing and subwoofer phase for every speaker, with the timing-reference jump accounted for.',
      'Decay, waterfall and energy-time analysis, calculated offline from the saved impulse responses.',
    ],
    open: [
      'Crossover and phase optimisation: the 80/100/120 Hz comparison has not been done.',
      'The height channels have not been measured.',
      'No setting has been changed, so there is no after measurement to validate against.',
      'The playback computer has not been deployed.',
      'Native high-resolution multichannel PCM over HDMI, quadraphonic channel mapping and Atmos/DTS:X metadata at the receiver all still need testing.',
    ],
  },

  learned: [
    'An automatic calibration is a starting point, not an answer. MCACC left the centre 6.3 dB down in the dialogue band and gave no sign of it.',
    'Check the instrument before the room. The first two real findings were a Windows setting gating the microphone and a timing reference that jumps by half a millisecond.',
    'Some problems do not have a settings fix. With one subwoofer shared by five speakers that each meet it at a different phase, the useful result was a list of experiments, not a new configuration.',
  ],
}
