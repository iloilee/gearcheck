# GearCheck — Requirements Specification (V1.0)

- **Product:** GearCheck (`https://gear.anubis.id.vn`)
- **Positioning:** Online PC Hardware Testing Toolkit
- **Slogan:** *Test Your Gear. Know Your Hardware.*
- **Core Principles:** 1 domain, 1 SPA, 3 modules (`Display`, `Keyboard`, `Mouse`) + `Full Gear Check`, bilingual (`vi` default / `en`), Dark-first Technical UI with Light toggle, zero install, zero account, zero telemetry.

---

## Reference Audit Summary (9 Verified Sites)

1. **Display**
   - `trinhanlaptop.vn/tools/test-man-hinh-online/`: Fullscreen solid-color cycling via arrow keys (`←`/`→`) or click.
   - `vnit.com.vn/test-man-hinh`: Solid RGB/W/Bk/Gray/CMY, dead-pixel grid, border/aspect ratio, stuck-pixel flasher, 32-step grayscale, banding gradient, shadow/highlight detail, 4K gallery (4K gallery deferred to V2).
   - `mayphotocopyvido.com/test-man-hinh-online/`: Simple solid color & gradient fullscreen dead-pixel/tint/bleed check.
2. **Keyboard**
   - `trinhanlaptop.vn/tools/test-ban-phim-online/`: Virtual keyboard + Vietnamese IME disable reminder.
   - `vnit.com.vn/keyboardtest`: `Windows`/`Mac` toggle, click sound toggle, Reset button.
   - `kicap.vn/test-ban-phim`: Key tester, double-click/chatter/stuck detection, Light/Dark/System theme; Typing & Sound test deferred to V2.
   - `en.key-test.ru`: Minimalist layout, 3-state visual distinction (unpressed / holding / released), indirect `Fn + Volume` guide.
3. **Mouse**
   - `onlinemictest.com/vi/mouse-test/`: Interactive mouse visual for Left, Right, Middle, Side buttons and wheel.
   - `fixorylab.vn/test-chuot`: Double-click diagnosis, scroll jump/jitter detection, button testing, polling rate estimation (WebHID deferred to V2).

---

## V1 Scope & URL Map

- `/` — Home
- `/full-test` — 4-step Full Gear Check Wizard & Printable Report
- `/about`, `/guide`, `/privacy` — Informational & Privacy Pages
- `/display` + 14 sub-routes: `/pixel-test`, `/color-test`, `/uniformity`, `/gradient`, `/contrast`, `/brightness`, `/gamma`, `/sharpness`, `/viewing-angle`, `/backlight-bleed`, `/resolution`, `/refresh-rate`, `/motion-test`, `/aspect-ratio`
- `/keyboard` + 8 sub-routes: `/key-test`, `/rollover`, `/ghosting`, `/stuck-key`, `/double-press`, `/response-time`, `/key-groups`, `/layout`
- `/mouse` + 9 sub-routes: `/button-test`, `/double-click`, `/click-rate`, `/scroll-test`, `/scroll-jump`, `/movement`, `/drag-test`, `/polling-rate`, `/dpi-test`

## Deferred to V2
- Typing Speed Test
- Keyboard Sound Test (Microphone recording)
- WebHID Advanced Mouse Test
- Technician Mode
- 4K Sample Gallery
- PWA Offline Support

## Scientific Honesty Constraints
- Browser Refresh Rate & Motion tests are estimations via `requestAnimationFrame`, not hardware-certified meters.
- Pixel flashing does not guarantee fixing physical stuck pixels.
- `Fn` key is firmware-handled and cannot be directly captured by standard `KeyboardEvent`; guide indirect testing.
- Browser Ghosting tests only reflect keys emitting `KeyboardEvent`.
- Double-click test uses a configurable ms threshold and separates user speed from switch chatter.
- Polling rate displays event count, mean interval, estimated Hz, and stability without claiming 1ms hardware accuracy.
- DPI estimation requires the user's physical travel distance measured with a ruler.
