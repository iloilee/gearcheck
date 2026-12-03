# GearCheck — Security & Privacy Guarantees

## 1. Zero-Telemetry Input Handling
- **Keyboard:** `KeyboardEvent` listeners run only when a Keyboard test workspace or the Keyboard step of `/full-test` is mounted. Keystrokes are never persisted to disk, logged remotely, or transmitted over the network.
- **Mouse:** `PointerEvent`, `MouseEvent`, and `WheelEvent` listeners are scoped to the interactive test pads (`onMouseDown`, `onWheel`, `onPointerMove`). Background cursor tracking outside the test workspace is never performed.
- **Tab-Blur Safety:** `window.blur` and `document.visibilitychange` immediately clear held key and button states so switching tabs never causes false stuck-key alerts.

## 2. Permission Boundaries
- **Fullscreen & Pointer Lock:** Never activated automatically on page load; both require an explicit user click or shortcut.
- **Local Test History (`localStorage`):** Disabled by default (opt-in only). Users can inspect, toggle off, or wipe saved local reports anytime at `/privacy`.
- **Microphone / WebHID:** Not requested in V1.0.
