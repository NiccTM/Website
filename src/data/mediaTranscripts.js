// ─── Captions, transcripts and descriptions for the site's videos ────────────
// Release 11 final acceptance (WCAG 1.2.1, 1.2.2, 1.2.3, 1.2.5).
//
// How these were made, so nobody mistakes them for a human transcript:
//   - Speech: machine transcription of each soundtrack with three Whisper
//     models (small.en, medium.en, large-v3), kept only where the models agree
//     with high word confidence. Where they disagree or are unsure, the cue says
//     "[unclear]" rather than guessing. Nic should listen and correct.
//   - Non-speech sound: classified from loudness over time and a spectrogram,
//     not by listening. "[Music]" and "[Steady high-pitched whine]" are what
//     the spectrograms show (harmonic, sustained content; a constant tone).
//   - Pictures: described from frames extracted every 2 to 6 seconds.
//
// The .vtt files in public/ are generated from the cues below by
// `node scripts/gen-captions.mjs`; tests/r11-final.test.mjs fails if they
// drift apart.

export const MEDIA = {
  delorean: {
    vtt: '/videos/delorean.en.vtt',
    method: 'Captions from machine transcription checked across three models; the music was identified from the soundtrack’s spectrogram, not by listening.',
    cues: [
      [0.5, 7.6, '[Music]'],
      [7.7, 10.6, 'Welcome back to the future.'],
      [11.6, 15.9, 'When this baby hits 88 miles per hour,\nyou’re gonna see some serious sh—'],
      [16.4, 20.8, 'This DMC DeLorean features\ngull-wing doors, rear engine,'],
      [20.8, 25.2, 'a nuclear power source,\nand of course, a time machine.'],
      [26.3, 30.4, 'Turning to the interior,\nall the essential car parts can be found.'],
      [30.6, 35.0, 'The special parts are the dashboard\nwith functional dials, the time machine display,'],
      [35.0, 38.9, 'the TFC drive circuit\nwith functional switches and handle,'],
      [38.9, 41.2, 'and of course, the tiny alarm clock.'],
      [46.7, 50.2, 'This is the uranium-powered\nnuclear fission reactor.'],
      [50.5, 53.5, 'This is what powers the car’s ability\nto jump through time.'],
      [53.6, 59.3, 'The reactor contains a core of 100 grams of uranium,\nabout 70 billion joules of energy.'],
      [59.6, 63.1, 'That is enough energy\nto power a household for two years.'],
      [64.9, 70.0, 'One feature of the DeLorean that makes it\na more unique vehicle, especially in its prime,'],
      [70.0, 75.8, 'are the gull wings, meaning that the doors\nopen upwards rather than forward,'],
      [75.8, 79.1, 'giving it a distinct appearance\nand increasing the appeal of the car.'],
      [81.9, 85.4, 'Here is the front side trunk,\nalso called the frunk.'],
      [85.7, 89.9, 'Due to the placement of the engine,\nthe car’s storage has been placed at the front.'],
      [90.5, 120.0, '[Music]'],
      [120.0, 150.0, '[Music continues]'],
      [150.0, 179.6, '[Music continues]'],
    ],
    description: [
      ['0:00–0:10', 'Black screen while the opening lines play.'],
      ['0:10–0:24', 'The rendered DeLorean from the front, then from above at three-quarters, with its brushed-metal panels and blue light strips.'],
      ['0:24–0:42', 'Close-ups of the interior: the time-circuit display with destination, present and last-departed dates in red, green and amber; the dashboard dials; a box with a lit red bar; and a small alarm clock.'],
      ['0:46–1:04', 'The reactor’s parts on a white background: a domed cylinder, small black blocks and a row of tubes, separated and then brought together.'],
      ['1:04–1:58', 'The car’s exterior, close up and from several angles: body panels, wheels, the gull-wing doors opening upwards, the rear with its vents, and the DMC grille.'],
      ['2:00–2:30', 'The V6 engine model, then an exploded view with its parts spread across the frame, then the parts coming back together.'],
      ['2:30–2:47', 'The front of the car, then team credits over a wireframe drawing: the exterior team and the interior team, two names each.'],
      ['2:48–3:00', 'The Back to the Future film logo, then black.'],
    ],
  },

  motorDemo: {
    vtt: '/motor-demo.en.vtt',
    method: 'Captions from machine transcription checked across three models. The speech is partly unclear and is marked so; the speed figure is as heard, and was not recorded as a measurement.',
    cues: [
      [0.0, 0.9, '[Motor running]'],
      [0.9, 5.9, '[unclear] …we can get it to go.\nIt’s in slow motion and counting the frames,'],
      [5.9, 11.7, 'and it goes about 540 to 600 RPM [unclear].'],
      [11.7, 21.0, '[Steady high-pitched whine; the motor keeps running]'],
      [21.1, 24.8, 'Oh yeah, it definitely goes faster than that…'],
      [24.8, 35.2, '[Conversation continues, unclear]'],
    ],
    description: [
      ['0:00–0:35', 'A handheld phone video of the motor on a cluttered workbench. The 3D-printed motor stands on a black base: a white spoked wheel on the shaft in front, and a black stator ring with copper coils on steel bolts behind it. Wires run to a speed controller and a microcontroller board on the bench.'],
      ['0:00–0:35', 'The rotor spins throughout. The camera moves in close to the rotor and shaft (around 0:04 and 0:28) and back out to the bench.'],
      ['0:00–0:35', 'Behind the motor, a bench power supply’s display shows voltage, current and power, changing as the motor runs: about 15.4 to 16.1 V and 0.33 to 0.40 A in the four clearest frames. A desk fan sits in the background.'],
    ],
  },

  motorCad: {
    // No audio track: video only, so a text alternative (WCAG 1.2.1).
    description: 'A ten-second looping animation of the motor’s CAD model, as an exploded view: starting assembled, the base, the brackets and a small coupling block move away from the outer stator ring, and the rotor parts separate inside the ring, showing how the pieces fit together.',
  },
}

const ts = (t) => {
  const ms = Math.round(t * 1000)
  const h = String(Math.floor(ms / 3600000)).padStart(2, '0')
  const m = String(Math.floor((ms % 3600000) / 60000)).padStart(2, '0')
  const s = String(Math.floor((ms % 60000) / 1000)).padStart(2, '0')
  return `${h}:${m}:${s}.${String(ms % 1000).padStart(3, '0')}`
}

/* WebVTT text for a cue list. Pure, so the generator and the test share it. */
export function toVtt(cues) {
  return 'WEBVTT\n\n' + cues.map(([a, b, text], i) => `${i + 1}\n${ts(a)} --> ${ts(b)}\n${text}\n`).join('\n')
}
