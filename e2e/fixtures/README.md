Synthetic, test-only data for the browser suite (`npm run test:e2e`).

Nothing here is real collection or model output: artist "Test Artist", titles
"Fixture Record N", classes "Test Class A/B". `src/` must never import from
`e2e/`, and `dist/` must never contain these strings; `tests/e2e-guard.test.mjs`
checks both.
