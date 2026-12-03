# GearCheck — Testing Strategy & Acceptance Matrix

## 1. Unit Testing (`Vitest`)
Pure diagnostic calculation utilities are isolated from React DOM rendering so they can be verified deterministically:
- `tests/unit/displayMetrics.test.ts`: Validates `estimateRefreshRate` (60Hz / 144Hz / edge cases) and `computeAspectRatio`.
- `tests/unit/keyboardMetrics.test.ts`: Validates `detectDoublePress`, `computeIntervalStats`, and `isStuckKey`.
- `tests/unit/mouseMetrics.test.ts`: Validates `detectDoubleClick`, `detectScrollJump` (150ms directional reversal window), `calculatePollingRate`, and `estimateDpi`.

Run unit tests:
```bash
npm test
```

## 2. End-to-End Testing (`Playwright`)
`tests/e2e/gearcheck.spec.ts` runs against the production Vite preview build (`http://127.0.0.1:4173`) and verifies:
1. Default Dark-first theme (`html.dark`) and Vietnamese (`lang="vi"`) + live Light/English toggles.
2. Display Hub, Fullscreen Stage keyboard cycling (`ArrowRight`), exit (`Esc`), and Display info metrics.
3. Keyboard `keydown`/`keyup` detection, tested/press counters, event history, and Reset.
4. Mouse Left/Right click suppression of `contextmenu`, Wheel scroll counters, and Reset.
5. Full Gear Check 4-step wizard producing the Final Diagnostic Report.
6. **Zero-Telemetry Assertion:** Asserts zero outbound HTTP requests to external origins during active hardware testing.

Run E2E tests:
```bash
npx playwright test
```
