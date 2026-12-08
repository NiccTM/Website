# Release checklist

Operational only. Design rules live in `CLAUDE.md` (and, in the development
repository, `docs/design/`). This file was rewritten in December 2026: the
earlier version described a site that no longer exists (frosted-glass
containers, a full-resolution hero carousel, a `NicPiraino_CV.pdf` download
button). None of those are in the code; do not reintroduce them.

## Findings and acceptance

Classify every finding before fixing it, and keep the register with the
release evidence:

- **Critical**: confidentiality exposure, security vulnerability or severe
  functional failure.
- **Major**: broken or inaccessible content, an unsupported consequential
  technical claim, a substantial accessibility defect or an important
  compatibility failure.
- **Minor**: a localised visual, editorial or interaction deficiency.
- **Optional**: a subjective refinement without a demonstrable quality
  benefit.

No release is presented as validated while a Critical or Major finding is
open. A Minor finding may be deferred only with a written reason, disclosed
in the release notes.

Each fix states its acceptance criterion up front ("the hash target sits at
the top of the viewport after every lazy section has loaded", not "fixed"),
gets a regression test where one can be written, and is closed only with
evidence. A defect that no longer shows in one screenshot is not closed;
reproduce the original condition (width, engine, theme, network speed) and
show it gone. Never weaken an existing assertion to make a test pass.

## Before a release

- [ ] `npm test` passes in the development repository, including the private-term checks; record how many ran and how many skipped (outside the development repository they skip by design).
- [ ] `npm run build` succeeds and `prerender-meta` writes every route shell.
- [ ] The release tree contains no `docs/`, no `originals/`, no private terms, no device serials, Windows paths, MAC addresses or hashes; scan the diff and the built `dist/`, including image and video metadata.
- [ ] Every technical claim touched by the release is checked against its source data (measurement files, reports, the photograph itself). A figure that cannot be rechecked says so on the page or is removed.
- [ ] Every route rendered in Chromium, Firefox and WebKit at 320, 375, 390, 430, 768, 1024, 1280, 1440, 1920 and 2560 px (plus the neighbours of any breakpoint the change touches) in both themes (Lab and Night), with lazy sections scrolled into view and settled before capture: no horizontal overflow, no content cut off at the viewport edge (the root clips overflow, so a page can hide a too-wide element without ever scrolling sideways), no console or hydration errors, no broken images.
- [ ] The screenshots were looked at, not just counted. Full-page captures, checked page by page against the previous release; note anything blank, clipped, overlapping or unexpectedly empty.
- [ ] Direct loads, refresh, Back/Forward and hash deep links (`/projects#project-<id>`, `/hobbies?tab=photography`) land correctly on a cold load and on a throttled (slow 4G) load.
- [ ] Changed pages checked with keyboard only: skip link, visible focus, dialogs trap and restore focus. Automated accessibility results are recorded as pass, violation, recommendation or untested; automation alone is not a conformance claim.
- [ ] The résumé is `/resume.pdf` and opens.
- [ ] The Vercel preview of the release branch was opened and checked before promoting it; local `vite preview` is not a substitute for the deployed routing and headers.

## After a release

- [ ] The production entry asset name (`index-*.js`) changed.
- [ ] Each changed route returns 200 with the right `<title>` and renders its figures.
- [ ] `/robots.txt` and `/sitemap.xml` are served; the sitemap lists every public route.
- [ ] Discogs and the EcoSort classifier respond (they need the production environment variables).
- [ ] Vercel Analytics is receiving page views.

## Device checks still worth doing by hand

- [ ] iPhone Safari: the PCB viewer starts only after "Click to activate 3D viewer", rotates, and does not reload the tab.
- [ ] iPhone Safari: the photo lightbox opens, swipes and closes; the theme switch works.
- [ ] A screen reader (NVDA or VoiceOver) on Home, Hobbies and one lightbox; if none was available, say so in the release notes.

## Rollback

Promote the previous production deployment in Vercel, or `git revert` the
release commit on `main` and push.
