# GearCheck — System Architecture

## 1. Architectural Overview
GearCheck is a **100% client-side Single-Page Application (SPA)** built with React, TypeScript, Vite, Tailwind CSS v4, and React Router. It hosts three independent hardware diagnostic modules (`Display`, `Keyboard`, `Mouse`) plus a unified 4-step diagnostic wizard (`/full-test`) under a single domain (`gear.anubis.id.vn`).

- **Zero Backend / Zero Telemetry:** No API endpoints, databases, or analytics beacons exist. All event capture (`KeyboardEvent`, `PointerEvent`, `MouseEvent`, `WheelEvent`, `requestAnimationFrame`) stays strictly inside browser memory.
- **Engine Reuse (No Page Duplication):** Each hardware category shares one core engine and workspace component serving all logical sub-routes:
  - `DisplayStageEngine` + `DisplayCanvasPatterns` + `DisplayTelemetryViews` → `/display` + 14 routes.
  - `useKeyboardEngine` + `VirtualKeyboard` + `KeyboardWorkspace` → `/keyboard` + 8 routes.
  - `useMouseEngine` + `InteractiveMouseSvg` + `MouseWorkspace` → `/mouse` + 9 routes.

## 2. Directory Structure
```text
src/
  app/
    providers/AppProviders.tsx   # Theme (dark-first), Locale (vi/en), Opt-in localStorage History
    router/AppRouter.tsx         # All 36 routes + 404 fallback
  components/
    common/                      # Controls, DisclaimerBanner, InstructionCard, SeoHead, StatusBadge, TestShell
    fullscreen/useFullscreen.ts  # Cross-browser Fullscreen API wrapper
    navigation/Layout.tsx        # Responsive header, theme/lang switches, client-only footer
  locales/                       # Typed vi.ts and en.ts translation dictionaries
  modules/
    display/                     # DisplayStageEngine, Canvas/CSS patterns, rAF estimator, 14 routes
    keyboard/                    # KeyboardEngine, ANSI/ISO/Win/Mac layouts, 8 routes
    mouse/                       # MouseEngine, SVG diagram, Scroll Jump / Polling / DPI tools, 9 routes
  pages/                         # HomePage, FullTestPage, AboutPage, GuidePage, PrivacyPage, NotFoundPage
  styles/index.css               # Tailwind v4 dark variant + @media print PDF rules
```

## 3. Hosting & Routing Model
Static assets are built to `./dist` via Vite and served through **Cloudflare Workers Static Assets** configured in `wrangler.jsonc` with `"not_found_handling": "single-page-application"`, ensuring direct navigation to any deep route (e.g. `/mouse/scroll-jump`) resolves cleanly to `index.html`.
