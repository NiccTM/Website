# Release checklist

Operational only. Design rules live in `CLAUDE.md` (and, in the development
repository, `docs/design/`). This file was rewritten in December 2026: the
earlier version described a site that no longer exists (frosted-glass
containers, a full-resolution hero carousel, a `NicPiraino_CV.pdf` download
button). None of those are in the code; do not reintroduce them.

## Before a release

- [ ] `npm test` passes (some private-term checks skip outside the development repository; that is expected).
- [ ] `npm run build` succeeds and `prerender-meta` writes every route shell.
- [ ] The release tree contains no `docs/`, no `originals/`, no private terms, no device serials, Windows paths, MAC addresses or hashes.
- [ ] Every route checked in a browser at 390 and 1440 px in both themes (Lab and Night): no horizontal overflow, no console errors, no hydration errors.
- [ ] Changed pages checked with keyboard only: skip link, visible focus, dialogs trap and restore focus.
- [ ] The résumé is `/resume.pdf` and opens.

## After a release

- [ ] The production entry asset name (`index-*.js`) changed.
- [ ] Each changed route returns 200 with the right `<title>` and renders its figures.
- [ ] `/robots.txt` and `/sitemap.xml` are served; the sitemap lists every public route.
- [ ] Discogs and the EcoSort classifier respond (they need the production environment variables).
- [ ] Vercel Analytics is receiving page views.

## Device checks still worth doing by hand

- [ ] iPhone Safari: the PCB viewer starts only after "Click to activate 3D viewer", rotates, and does not reload the tab.
- [ ] iPhone Safari: the photo lightbox opens, swipes and closes; the theme switch works.
- [ ] Firefox and Safari desktop: the PCB viewer, lightbox and the audio figures render.

## Rollback

Promote the previous production deployment in Vercel, or `git revert` the
release commit on `main` and push.
