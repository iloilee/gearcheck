# GearCheck — Security & Privacy Guarantees

## 1. Zero-Telemetry Input Handling
- **Keyboard:** `KeyboardEvent` listeners run only when a Keyboard test workspace or the Keyboard step of `/full-test` is mounted. Keystrokes are never persisted to disk, logged remotely, or transmitted over the network.
- **Mouse:** `PointerEvent`, `MouseEvent`, and `WheelEvent` listeners are scoped to the interactive test pads (`onMouseDown`, `onWheel`, `onPointerMove`). Background cursor tracking outside the test workspace is never performed.
- **Tab-Blur Safety:** `window.blur` and `document.visibilitychange` immediately clear held key and button states so switching tabs never causes false stuck-key alerts.

## 2. Permission Boundaries
- **Fullscreen & Pointer Lock:** Never activated automatically on page load; both require an explicit user click or shortcut.
- **Local Test History (`localStorage`):** Disabled by default (opt-in only). Users can inspect, toggle off, or wipe saved local reports anytime at `/privacy`.
- **Microphone / WebHID:** Not requested in V1.0.

## 3. Enforced HTTP Security Headers (`public/_headers`)
Cloudflare Workers Static Assets serves `public/_headers` on all responses:
- **Content-Security-Policy:** `default-src 'self'`, `script-src 'self'`, `connect-src 'none'` (browser-enforced zero outbound telemetry), `frame-ancestors 'none'`, `object-src 'none'`, `form-action 'none'`.
- **Strict-Transport-Security:** `max-age=31536000; includeSubDomains`.
- **Anti-Clickjacking & Sniffing:** `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`.
- **Isolation & Privacy:** `Referrer-Policy: no-referrer`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, and strict `Permissions-Policy` disabling `camera`, `microphone`, `geolocation`, `payment`, `usb`, `hid`, and `bluetooth`.
