# Browser regression suite

Playwright specs that drive the built, prerendered site in Chromium, Firefox
and WebKit. They exist because several defects only show in a real browser:
scroll restoration after Back/Forward, the prerender-then-hydrate race, lazy
sections growing the page, focus handling in dialogs. The unit tests
(`npm test`) cannot see any of these.

The documentation lives here, not under `docs/`, because `docs/` is not part
of the public repository.

## Run it

Everything needs a build first. The suite tests `dist/`, not the dev server:
only the built site is prerendered and hydrates the way production does.

| Command | What it runs |
| --- | --- |
| `npm run e2e:install` | Downloads the Chromium, Firefox and WebKit builds Playwright 1.65.2 needs. Once per machine. |
| `npm run build` | Builds `dist/`. Required before any browser run; the config stops with a message if `dist/index.html` is missing. |
| `npm run test:e2e` | Fast smoke: specs tagged `@smoke`, Chromium only. |
| `npm run test:a11y` | `e2e/a11y.spec.mjs` (axe on every route in both themes, keyboard checks) in Chromium and WebKit. |
| `npm run test:release` | `npm test`, then `npm run build`, then the whole suite in all three engines. The pre-release gate. |
| `npm run test:deployed` | The deployment smoke, see below. Needs `E2E_BASE_URL`. |
| `npm run e2e:serve` | Starts the test server alone (`node scripts/vserve.mjs dist vercel.json 4399`) so you can browse what the tests see. |

Single spec or engine: `npx playwright test e2e/photography.spec.mjs --project=webkit`.
Flake check: add `--repeat-each=3`.

The suite uses port 4399 (`E2E_PORT` changes it). An already-running server on
that port is reused outside CI. Worker count: `E2E_WORKERS` (default 4).

## What is covered

| Spec | Covers |
| --- | --- |
| `routes.spec.mjs` | Every route loads at 390 and 1440 px: status 200, `h1`, title, no console or page errors, no horizontal overflow. The four redirects (308 and `Location`). The 404 page (status, heading, links). |
| `navigation.spec.mjs` | Back and Forward after real link clicks restore the scroll position; a new page starts at the top; hash deep links stay put while lazy content above them loads. |
| `reload.spec.mjs` | Reload restores the scroll position exactly where nothing lazy sits above it; the known limitation below. |
| `photography.spec.mjs` | Direct load of `/hobbies?tab=photography`, the `/photography` redirect, tab switching; the hydration race (tiles whose image loaded before hydration must become visible); no-JavaScript rendering; the photo viewer as a dialog (name, focus in, Tab trap both ways, Escape, focus back on the tile, arrow keys). |
| `lazy.spec.mjs` | Lazy sections show their stub and mount on scroll; `?tab=` and hash deep links. |
| `vinyl.spec.mjs` | Discogs archive: loading, success, HTTP 500, network abort, non-JSON answer, Retry, a failing sleeve image. |
| `figures.spec.mjs` | Figure image loading (the box does not change size when the image arrives) and failure (text fallback, no collapse); a failing gallery tile image. |
| `ecosort.spec.mjs` | EcoSort classifier: success, in-flight, HTTP 500, 429, network abort, unsupported file type, keyboard access to the drop zone. |
| `colophon.spec.mjs` | Colophon at 320 px: no horizontal page overflow, tables named, headed, readable, inside the viewport (or scrolling inside their own container), and robust to WCAG 1.4.12 text spacing. |
| `a11y.spec.mjs` | axe-core 4.14.1 with `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` on every route, Lab and Night, after scrolling every lazy section into view; the 404 page and the open photo viewer. Skip link, visible focus indicators, tablist keyboard model. Violations fail the test and are never filtered out. |
| `deployed/deployed.spec.mjs` | The deployment smoke. Not part of any local run. |

Specs tagged `@smoke` are the fast subset behind `npm run test:e2e`.

## How it differs from production

`scripts/vserve.mjs` is a small static server over `dist/`. It applies
`vercel.json`'s redirects, rewrites, headers and the 404 handling, which
`vite preview` does not (preview serves the home shell for `?tab=` and for
unknown routes). It is not Vercel:

- no edge cache, no Brotli (gzip only);
- no serverless functions: `/api/*` answers 404, so tests mock the endpoints
  they use;
- `Strict-Transport-Security` is dropped, since this is plain HTTP on loopback;
- clean URLs and rewrites are implemented from `vercel.json`'s own rules, so a
  rule type it does not know is ignored silently. If `vercel.json` gains a new
  kind of rule, teach `vserve.mjs` about it.

## Mocks are test-only

`helpers.mjs` answers `/api/image-proxy`, `/api/discogs` and `/api/classify`
with `page.route`, using synthetic data from `e2e/fixtures/` ("Test Artist",
"Fixture Record N", "Test Class A/B"). Every test starts with those benign
defaults and overrides one per test where it needs another state. Nothing
here changes `src/`, and nothing under `src/` may import from `e2e/`.
`tests/e2e-guard.test.mjs` (part of `npm test`) enforces that, that
`@playwright/test` and `axe-core` stay exact-pinned devDependencies, that
`dist/` never contains the fixture strings, and that no suite file contains an
absolute machine path.

## WebKit and Tab

Playwright's WebKit build follows the macOS default: Tab reaches form controls
and buttons but skips links. No launch option, context option or Alt+Tab chord
changes that. `tab()` in `helpers.mjs` detects once per engine whether native
Tab reaches a link. Where it does not, `tab()` presses a real Tab key (so page
`keydown` handlers, such as a dialog's focus trap, still run) and, if the page
did not call `preventDefault`, moves focus to the next tabbable element in
document order itself. Use `tab(page)` and `tab(page, { shift: true })`
instead of `page.keyboard.press('Tab')` in any test that has to pass through a
link. In Chromium and Firefox it is a plain key press.

## Known limitation: reload from inside a lazy section

Reload restores the scroll position exactly everywhere (`/hobbies` at 1800 px,
`/projects` at 2400, `/hardware` at 3000 are tested to the pixel) except when
the reader was inside a lazily loaded section, for example `/hobbies` at
4200 px among the signal chains and vinyl archive. The browser restores the
position before those sections have grown the page and clamps it to the
shorter height, so the reader lands short of their place (measured at about
476 px in Chromium, 623 in Firefox, 997 in WebKit). This is accepted and not
being fixed: the available fixes are fragile and Back/Forward reliability takes
precedence. `reload.spec.mjs` asserts only that such a reload restores a
partial position (not the top), and records the observed value in the report.

## Deployment smoke

`e2e/deployed/deployed.spec.mjs` runs against a live site with nothing
mocked: all routes answer 200, the four redirects, the 404, `/api/discogs`
returns a collection that the Vinyl archive renders, and the Colophon carries
its build stamp. It runs only when `E2E_BASE_URL` is set, as the separate
`deployed` project (the local projects ignore `e2e/deployed/`, and no local
server or `dist/` is needed).

| Variable | Meaning |
| --- | --- |
| `E2E_BASE_URL` | Required. Origin of the deployment, for example the preview URL of a branch. |
| `E2E_STORAGE_STATE` | Optional. Path to a Playwright storage-state JSON, for a deployment behind a login or preview protection. It can hold session cookies: keep it in `.auth/` (gitignored) and never commit it. |

```
E2E_BASE_URL=<origin> npm run test:deployed
```

## Artefacts are private

`test-results/` (traces, screenshots, error context) and `playwright-report/`
are gitignored, as are `.auth/` and `storage-state*.json`. Traces can contain
page content, request bodies and cookies, so treat them as private and do not
attach them to public issues. `E2E_ARTIFACTS_DIR` moves both folders outside
the repository (a CI upload folder, a scratch disk).
