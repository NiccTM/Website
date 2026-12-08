# nicpiraino.com: guidance for coding agents

## Design authority

This site is a technical personal publication, not a generic portfolio, SaaS
landing page, dashboard, fictional operating system or retro UI demo. The
direction is **Precision Instrument Editorial**: a contemporary technical
publication (paper, ink, ruled and numbered sections, figures with captions,
tables), with real instrument vocabulary only where the content is an
instrument, reading, state or control, and a small amount of cassette-era
material character (the masthead pinstripe, Lab/Night, the warm palette).

Full rules, in the development repository: `docs/design/DESIGN-FOUNDATIONS.md`
(tokens, type, grid, archetypes, superseded rules), `docs/design/AUTHENTICITY.md`
(claims and writing), `docs/design/REVIEW-CHECKLIST.md` (the gate).
`docs/redesign/CASSETTE-DESIGN-CONTRACT.md` is the historical October 2026
system; where it disagrees with DESIGN-FOUNDATIONS, DESIGN-FOUNDATIONS wins.

Before adding any component or visual treatment:

1. Name the information or interaction it communicates.
2. Prefer typography, real photographs, figures, tables and plain document
   structure over cards and panels.
3. No gradients, glow, glass, blur, large radii (nothing over 8px), pills,
   bento grids, decorative telemetry, fake terminal output, scroll reveals,
   noise or fake wear.
4. `.panel`, `.display`, `.key` and lamps only where the content is a real
   instrument, reading, state or control. Destinations are text links.
5. Keep measured, calculated, observed, nominal, predicted, implemented,
   reported and proposed values distinct, with evidence marks only where the
   text already states the basis.
6. Never invent measurements, results, photographs, dates, equipment,
   experience, serial numbers or status indicators.
7. A new page does not copy another page's composition; coherence comes from
   tokens, type, rules, section numbering and behaviour.
8. Motion only for state, causality or direct feedback; respect
   `prefers-reduced-motion`.
9. WCAG 2.2 AA: 4.5:1 text, 3:1 non-text, 24px targets, visible focus,
   keyboard and touch parity, no information by colour alone.
10. Heavy features (WebGL, React Flow, video) stay lazy or user-initiated.
11. Finish with the deletion test: remove anything decorative whose absence
    loses no meaning.

## Writing

Write like an engineer documenting work: what was attempted, why, what was
measured, what failed, what changed, what is still unknown. First person,
-ise spelling. No "innovative", "cutting-edge", "seamless", "robust",
"state-of-the-art" or "passionate" without evidence.

## Practicalities

- Tests: `npm test`. Build: `npm run build` (client, SSR, prerendered route
  shells). Check pages on `vite preview`, not the dev server: only preview
  hydrates the prerendered HTML.
- `src/styles/index.css` is CRLF; keep it that way.
- Private data (device serials, Windows paths, MACs, hashes, the private term
  list) never enters this repository.

## Verifying a change

`LAUNCH_CHECKLIST.md` is the release gate. In short:

- Look at rendered screenshots, not only test output, and scroll every lazy
  section into view first; several pages load sections on scroll and a
  capture taken too early shows blanks that are not in the page.
- Check Chromium, Firefox and WebKit, both themes, narrow and wide.
- Recheck every figure you touch against its source; never strengthen a
  claim or fill a gap with a plausible number.
- Classify findings as Critical, Major, Minor or Optional, write the
  acceptance criterion before the fix, and add a regression test per defect.
- A fix is not verified because one screenshot no longer shows it; reproduce
  the original condition and show it gone.
