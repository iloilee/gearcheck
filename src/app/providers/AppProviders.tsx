import React, { createContext, useContext, useEffect, useState } from 'react';
import { vi, type TranslationDict } from '../../locales/vi';
import { en } from '../../locales/en';
import type { HistoryEntry, Locale, Theme } from '../../types';

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

interface LanguageContextValue {
  locale: Locale;
  t: TranslationDict;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
}

interface HistoryContextValue {
  optIn: boolean;
  setOptIn: (enabled: boolean) => void;
  entries: HistoryEntry[];
  addEntry: (entry: Omit<HistoryEntry, 'id' | 'createdAt'>) => void;
  clearHistory: () => void;
}

const THEME_KEY = 'gearcheck:theme';
const LANG_KEY = 'gearcheck:lang';
const HISTORY_OPTIN_KEY = 'gearcheck:history_optin';
const HISTORY_DATA_KEY = 'gearcheck:history';

const ThemeContext = createContext<ThemeContextValue | null>(null);
const LanguageContext = createContext<LanguageContextValue | null>(null);
const HistoryContext = createContext<HistoryContextValue | null>(null);

function safeGetStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota/private-mode errors
  }
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => {
    const saved = safeGetStorage(THEME_KEY);
    return saved === 'light' ? 'light' : 'dark';
  });

  const [locale, setLocaleState] = useState<Locale>(() => {
    const saved = safeGetStorage(LANG_KEY);
    return saved === 'en' ? 'en' : 'vi';
  });

  const [optIn, setOptInState] = useState<boolean>(() => safeGetStorage(HISTORY_OPTIN_KEY) === 'true');

  const [entries, setEntries] = useState<HistoryEntry[]>(() => {
    if (safeGetStorage(HISTORY_OPTIN_KEY) !== 'true') return [];
    const raw = safeGetStorage(HISTORY_DATA_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'light');
    root.classList.add(theme);
    safeSetStorage(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = locale;
    safeSetStorage(LANG_KEY, locale);
  }, [locale]);

  const setTheme = (next: Theme) => setThemeState(next);
  const toggleTheme = () => setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const setLocale = (next: Locale) => setLocaleState(next);
  const toggleLocale = () => setLocaleState((prev) => (prev === 'vi' ? 'en' : 'vi'));

  const setOptIn = (enabled: boolean) => {
    setOptInState(enabled);
    safeSetStorage(HISTORY_OPTIN_KEY, String(enabled));
    if (!enabled) {
      setEntries([]);
      try {
        window.localStorage.removeItem(HISTORY_DATA_KEY);
      } catch {
        // ignore
      }
    }
  };

  const addEntry = (entry: Omit<HistoryEntry, 'id' | 'createdAt'>) => {
    if (!optIn) return;
    const item: HistoryEntry = {
      ...entry,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
    };
    setEntries((prev) => {
      const next = [item, ...prev].slice(0, 50);
      safeSetStorage(HISTORY_DATA_KEY, JSON.stringify(next));
      return next;
    });
  };

  const clearHistory = () => {
    setEntries([]);
    try {
      window.localStorage.removeItem(HISTORY_DATA_KEY);
    } catch {
      // ignore
    }
  };

  const t = locale === 'en' ? en : vi;

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      <LanguageContext.Provider value={{ locale, t, setLocale, toggleLocale }}>
        <HistoryContext.Provider value={{ optIn, setOptIn, entries, addEntry, clearHistory }}>
          {children}
        </HistoryContext.Provider>
      </LanguageContext.Provider>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside AppProviders');
  return ctx;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside AppProviders');
  return ctx;
}

export function useHistory() {
  const ctx = useContext(HistoryContext);
  if (!ctx) throw new Error('useHistory must be used inside AppProviders');
  return ctx;
}
