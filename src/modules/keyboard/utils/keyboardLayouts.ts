export type KeyboardLayoutId = 'ansi-full' | 'ansi-tkl' | 'ansi-60' | 'iso-full';
export type OsLegendMode = 'windows' | 'mac';
export type KeyGroupFilter = 'all' | 'wasd' | 'arrows' | 'function' | 'numpad' | 'special';

export interface KeyCapDef {
  code: string;
  label: string;
  macLabel?: string;
  width?: number; // unit in 1u = 1
  spacer?: number; // empty gap in u before this key
  tall?: boolean; // for vertical numpad + / Enter
}

export const WASD_CODES = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD']);
export const ARROW_CODES = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
export const FUNCTION_CODES = new Set([
  'Escape',
  'F1',
  'F2',
  'F3',
  'F4',
  'F5',
  'F6',
  'F7',
  'F8',
  'F9',
  'F10',
  'F11',
  'F12',
]);
export const SPECIAL_CODES = new Set([
  'ShiftLeft',
  'ShiftRight',
  'ControlLeft',
  'ControlRight',
  'AltLeft',
  'AltRight',
  'MetaLeft',
  'MetaRight',
  'Tab',
  'CapsLock',
  'Enter',
  'Backspace',
  'Space',
  'ContextMenu',
]);
export const NUMPAD_CODES = new Set([
  'NumLock',
  'NumpadDivide',
  'NumpadMultiply',
  'NumpadSubtract',
  'Numpad7',
  'Numpad8',
  'Numpad9',
  'NumpadAdd',
  'Numpad4',
  'Numpad5',
  'Numpad6',
  'Numpad1',
  'Numpad2',
  'Numpad3',
  'NumpadEnter',
  'Numpad0',
  'NumpadDecimal',
]);

export function isCodeInGroup(code: string, group: KeyGroupFilter): boolean {
  if (group === 'all') return true;
  if (group === 'wasd') return WASD_CODES.has(code);
  if (group === 'arrows') return ARROW_CODES.has(code);
  if (group === 'function') return FUNCTION_CODES.has(code);
  if (group === 'numpad') return NUMPAD_CODES.has(code);
  if (group === 'special') return SPECIAL_CODES.has(code);
  return true;
}

export function getKeyDisplayLabel(key: KeyCapDef, os: OsLegendMode): string {
  if (os === 'mac' && key.macLabel) return key.macLabel;
  return key.label;
}

const FN_ROW: KeyCapDef[] = [
  { code: 'Escape', label: 'Esc', width: 1 },
  { code: 'F1', label: 'F1', spacer: 1 },
  { code: 'F2', label: 'F2' },
  { code: 'F3', label: 'F3' },
  { code: 'F4', label: 'F4' },
  { code: 'F5', label: 'F5', spacer: 0.5 },
  { code: 'F6', label: 'F6' },
  { code: 'F7', label: 'F7' },
  { code: 'F8', label: 'F8' },
  { code: 'F9', label: 'F9', spacer: 0.5 },
  { code: 'F10', label: 'F10' },
  { code: 'F11', label: 'F11' },
  { code: 'F12', label: 'F12' },
];

const ROW_NUM: KeyCapDef[] = [
  { code: 'Backquote', label: '`' },
  { code: 'Digit1', label: '1' },
  { code: 'Digit2', label: '2' },
  { code: 'Digit3', label: '3' },
  { code: 'Digit4', label: '4' },
  { code: 'Digit5', label: '5' },
  { code: 'Digit6', label: '6' },
  { code: 'Digit7', label: '7' },
  { code: 'Digit8', label: '8' },
  { code: 'Digit9', label: '9' },
  { code: 'Digit0', label: '0' },
  { code: 'Minus', label: '-' },
  { code: 'Equal', label: '=' },
  { code: 'Backspace', label: 'Backspace', macLabel: 'Delete', width: 2 },
];

const ROW_QWERTY: KeyCapDef[] = [
  { code: 'Tab', label: 'Tab', width: 1.5 },
  { code: 'KeyQ', label: 'Q' },
  { code: 'KeyW', label: 'W' },
  { code: 'KeyE', label: 'E' },
  { code: 'KeyR', label: 'R' },
  { code: 'KeyT', label: 'T' },
  { code: 'KeyY', label: 'Y' },
  { code: 'KeyU', label: 'U' },
  { code: 'KeyI', label: 'I' },
  { code: 'KeyO', label: 'O' },
  { code: 'KeyP', label: 'P' },
  { code: 'BracketLeft', label: '[' },
  { code: 'BracketRight', label: ']' },
  { code: 'Backslash', label: '\\', width: 1.5 },
];

const ROW_HOME_ANSI: KeyCapDef[] = [
  { code: 'CapsLock', label: 'Caps', width: 1.75 },
  { code: 'KeyA', label: 'A' },
  { code: 'KeyS', label: 'S' },
  { code: 'KeyD', label: 'D' },
  { code: 'KeyF', label: 'F' },
  { code: 'KeyG', label: 'G' },
  { code: 'KeyH', label: 'H' },
  { code: 'KeyJ', label: 'J' },
  { code: 'KeyK', label: 'K' },
  { code: 'KeyL', label: 'L' },
  { code: 'Semicolon', label: ';' },
  { code: 'Quote', label: "'" },
  { code: 'Enter', label: 'Enter', macLabel: 'Return', width: 2.25 },
];

const ROW_HOME_ISO: KeyCapDef[] = [
  { code: 'CapsLock', label: 'Caps', width: 1.75 },
  { code: 'KeyA', label: 'A' },
  { code: 'KeyS', label: 'S' },
  { code: 'KeyD', label: 'D' },
  { code: 'KeyF', label: 'F' },
  { code: 'KeyG', label: 'G' },
  { code: 'KeyH', label: 'H' },
  { code: 'KeyJ', label: 'J' },
  { code: 'KeyK', label: 'K' },
  { code: 'KeyL', label: 'L' },
  { code: 'Semicolon', label: ';' },
  { code: 'Quote', label: "'" },
  { code: 'Backslash', label: '#' },
  { code: 'Enter', label: 'Enter', macLabel: 'Return', width: 1.25 },
];

const ROW_SHIFT_ANSI: KeyCapDef[] = [
  { code: 'ShiftLeft', label: 'Shift', width: 2.25 },
  { code: 'KeyZ', label: 'Z' },
  { code: 'KeyX', label: 'X' },
  { code: 'KeyC', label: 'C' },
  { code: 'KeyV', label: 'V' },
  { code: 'KeyB', label: 'B' },
  { code: 'KeyN', label: 'N' },
  { code: 'KeyM', label: 'M' },
  { code: 'Comma', label: ',' },
  { code: 'Period', label: '.' },
  { code: 'Slash', label: '/' },
  { code: 'ShiftRight', label: 'Shift', width: 2.75 },
];

const ROW_SHIFT_ISO: KeyCapDef[] = [
  { code: 'ShiftLeft', label: 'Shift', width: 1.25 },
  { code: 'IntlBackslash', label: '\\ |' },
  { code: 'KeyZ', label: 'Z' },
  { code: 'KeyX', label: 'X' },
  { code: 'KeyC', label: 'C' },
  { code: 'KeyV', label: 'V' },
  { code: 'KeyB', label: 'B' },
  { code: 'KeyN', label: 'N' },
  { code: 'KeyM', label: 'M' },
  { code: 'Comma', label: ',' },
  { code: 'Period', label: '.' },
  { code: 'Slash', label: '/' },
  { code: 'ShiftRight', label: 'Shift', width: 2.75 },
];

const ROW_MODS_ANSI: KeyCapDef[] = [
  { code: 'ControlLeft', label: 'Ctrl', macLabel: 'Ctrl ⌃', width: 1.25 },
  { code: 'MetaLeft', label: 'Win', macLabel: 'Opt ⌥', width: 1.25 },
  { code: 'AltLeft', label: 'Alt', macLabel: 'Cmd ⌘', width: 1.25 },
  { code: 'Space', label: 'Space', width: 6.25 },
  { code: 'AltRight', label: 'Alt', macLabel: 'Cmd ⌘', width: 1.25 },
  { code: 'MetaRight', label: 'Win', macLabel: 'Opt ⌥', width: 1.25 },
  { code: 'ContextMenu', label: 'Menu', macLabel: 'Fn*', width: 1.25 },
  { code: 'ControlRight', label: 'Ctrl', macLabel: 'Ctrl ⌃', width: 1.25 },
];

export const NAV_CLUSTER_ROWS: KeyCapDef[][] = [
  [
    { code: 'PrintScreen', label: 'PrtSc' },
    { code: 'ScrollLock', label: 'ScrLk' },
    { code: 'Pause', label: 'Pause' },
  ],
  [
    { code: 'Insert', label: 'Ins' },
    { code: 'Home', label: 'Home' },
    { code: 'PageUp', label: 'PgUp' },
  ],
  [
    { code: 'Delete', label: 'Del' },
    { code: 'End', label: 'End' },
    { code: 'PageDown', label: 'PgDn' },
  ],
  [],
  [{ code: 'ArrowUp', label: '↑', spacer: 1 }],
  [
    { code: 'ArrowLeft', label: '←' },
    { code: 'ArrowDown', label: '↓' },
    { code: 'ArrowRight', label: '→' },
  ],
];

export const NUMPAD_ROWS: KeyCapDef[][] = [
  [
    { code: 'NumLock', label: 'Num' },
    { code: 'NumpadDivide', label: '/' },
    { code: 'NumpadMultiply', label: '*' },
    { code: 'NumpadSubtract', label: '-' },
  ],
  [
    { code: 'Numpad7', label: '7' },
    { code: 'Numpad8', label: '8' },
    { code: 'Numpad9', label: '9' },
    { code: 'NumpadAdd', label: '+' },
  ],
  [
    { code: 'Numpad4', label: '4' },
    { code: 'Numpad5', label: '5' },
    { code: 'Numpad6', label: '6' },
    { code: 'NumpadEnter', label: 'Ent' },
  ],
  [
    { code: 'Numpad1', label: '1' },
    { code: 'Numpad2', label: '2' },
    { code: 'Numpad3', label: '3' },
    { code: 'NumpadDecimal', label: '.' },
  ],
  [{ code: 'Numpad0', label: '0', width: 4 }],
];

export function getMainBlockRows(layout: KeyboardLayoutId): KeyCapDef[][] {
  if (layout === 'ansi-60') {
    return [ROW_NUM, ROW_QWERTY, ROW_HOME_ANSI, ROW_SHIFT_ANSI, ROW_MODS_ANSI];
  }
  if (layout === 'iso-full') {
    return [FN_ROW, ROW_NUM, ROW_QWERTY, ROW_HOME_ISO, ROW_SHIFT_ISO, ROW_MODS_ANSI];
  }
  return [FN_ROW, ROW_NUM, ROW_QWERTY, ROW_HOME_ANSI, ROW_SHIFT_ANSI, ROW_MODS_ANSI];
}
