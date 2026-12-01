import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();
const KEY = 'darkMode';

const read = () => {
  try {
    const saved = window.localStorage.getItem(KEY);
    if (saved === 'true' || saved === 'false') return saved === 'true';
  } catch (_) {
    /* storage unavailable */
  }
  return null;
};

const systemPrefersDark = () => {
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch (_) {
    return false;
  }
};

export const ThemeProvider = ({ children }) => {
  // null = follow the system setting; true/false = the visitor chose
  const [choice, setChoice] = useState(read);
  const [systemDark, setSystemDark] = useState(systemPrefersDark);
  const darkMode = choice ?? systemDark;

  useEffect(() => {
    let mq;
    try {
      mq = window.matchMedia('(prefers-color-scheme: dark)');
    } catch (_) {
      return undefined;
    }
    const onChange = (e) => setSystemDark(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    document.documentElement.style.colorScheme = darkMode ? 'dark' : 'light';
  }, [darkMode]);

  const toggleDarkMode = useCallback(() => {
    setChoice(() => {
      const next = !darkMode;
      try {
        window.localStorage.setItem(KEY, String(next));
      } catch (_) {
        /* storage unavailable: choice lasts for this visit */
      }
      return next;
    });
  }, [darkMode]);

  return <ThemeContext.Provider value={{ darkMode, toggleDarkMode }}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
};
