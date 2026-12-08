/* The Altium reference renders shown beside the 3D board on /hardware.
   Only this data is used: HardwarePage draws the strip itself. The gallery
   component and lightbox that used to live here were never rendered and were
   removed in R11. */

// ─── Image manifest ───────────────────────────────────────────────────────────
// Files in /public/ (JPEG screenshots of the Altium 3D view)
export const REFERENCE_IMAGES = [
  {
    src:     '/Screenshot 2026-03-31 125242.jpg',
    label:   '3D Assembly View',
    caption: 'Top-side component render · Heartbeat Hotel Rev. A',
    view:    'isometric',
  },
  {
    src:     '/Screenshot 2026-03-31 125305.jpg',
    label:   'Bottom Trace',
    caption: 'Rear copper layer · trace routing and via connections',
    view:    'bottom',
  },
]
