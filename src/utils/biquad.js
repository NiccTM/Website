/* Peaking-EQ biquads from the RBJ Audio EQ Cookbook, and the magnitude
   response of a cascade of them. Used by the car-audio figure to calculate
   what the filter settings in use do on paper. It is arithmetic on the stated
   settings: it says nothing about the device or the car.

     A     = 10^(gainDb / 40)
     w0    = 2 pi f0 / fs
     alpha = sin(w0) / (2 Q)

     b0 = 1 + alpha A      a0 = 1 + alpha / A
     b1 = -2 cos w0        a1 = -2 cos w0
     b2 = 1 - alpha A      a2 = 1 - alpha / A                                  */

export const FS = 48000

/** Coefficients, normalised by a0. */
export function peakingCoeffs(fs, f0, gainDb, q) {
  const A = Math.pow(10, gainDb / 40)
  const w0 = (2 * Math.PI * f0) / fs
  const alpha = Math.sin(w0) / (2 * q)
  const cosw = Math.cos(w0)
  const a0 = 1 + alpha / A
  return {
    b0: (1 + alpha * A) / a0,
    b1: (-2 * cosw) / a0,
    b2: (1 - alpha * A) / a0,
    a1: (-2 * cosw) / a0,
    a2: (1 - alpha / A) / a0,
  }
}

/** Magnitude of one biquad at frequency f, in dB. */
export function biquadMagnitudeDb(c, fs, f) {
  const w = (2 * Math.PI * f) / fs
  const c1 = Math.cos(w), s1 = Math.sin(w)
  const c2 = Math.cos(2 * w), s2 = Math.sin(2 * w)
  // H(e^jw) = (b0 + b1 e^-jw + b2 e^-2jw) / (1 + a1 e^-jw + a2 e^-2jw)
  const nr = c.b0 + c.b1 * c1 + c.b2 * c2
  const ni = -(c.b1 * s1 + c.b2 * s2)
  const dr = 1 + c.a1 * c1 + c.a2 * c2
  const di = -(c.a1 * s1 + c.a2 * s2)
  return 10 * Math.log10((nr * nr + ni * ni) / (dr * dr + di * di))
}

/** Pre-gain plus the sum of the bands' peaking responses, in dB. */
export function channelResponseDb({ preGainDb = 0, bands }, f, fs = FS) {
  let db = preGainDb
  for (const b of bands) db += biquadMagnitudeDb(peakingCoeffs(fs, b.fHz, b.gainDb, b.q), fs, f)
  return db
}

/** n log-spaced frequencies from f1 to f2 inclusive. */
export function logSpace(f1, f2, n) {
  const a = Math.log10(f1), b = Math.log10(f2)
  return Array.from({ length: n }, (_, i) => Math.pow(10, a + ((b - a) * i) / (n - 1)))
}
