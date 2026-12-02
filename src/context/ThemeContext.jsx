import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext(null);

export const THEME_COLORS = {
  lime: {
    name: 'Lime Fresh',
    primary: '#65a30d',
    accent: '#84cc16',
    text: '#4d7c0f',
    soft: '#f7fee7',
    tint: '#ecfccb',
    border: '#d9f99d',
    rgb: '101, 163, 13',
    hslPrimary: '84 85% 35%',
    hslSecondary: '84 78% 95%',
    hslSecondaryFg: '85 78% 27%',
  },
  emerald: {
    name: 'Emerald Luxe',
    primary: '#059669',
    accent: '#10b981',
    text: '#047857',
    soft: '#ecfdf5',
    tint: '#d1fae5',
    border: '#a7f3d0',
    rgb: '5, 150, 105',
    hslPrimary: '161 94% 30%',
    hslSecondary: '152 81% 96%',
    hslSecondaryFg: '163 94% 24%',
  },
  cyan: {
    name: 'Ocean Cyan',
    primary: '#0284c7',
    accent: '#0ea5e9',
    text: '#0369a1',
    soft: '#f0f9ff',
    tint: '#e0f2fe',
    border: '#bae6fd',
    rgb: '2, 132, 199',
    hslPrimary: '200 98% 39%',
    hslSecondary: '204 100% 97%',
    hslSecondaryFg: '201 96% 32%',
  },
  indigo: {
    name: 'Indigo Sleek',
    primary: '#4f46e5',
    accent: '#6366f1',
    text: '#4338ca',
    soft: '#eef2ff',
    tint: '#e0e7ff',
    border: '#c7d2fe',
    rgb: '79, 70, 229',
    hslPrimary: '243 75% 59%',
    hslSecondary: '226 100% 97%',
    hslSecondaryFg: '245 58% 51%',
  },
  violet: {
    name: 'Royal Violet',
    primary: '#7c3aed',
    accent: '#8b5cf6',
    text: '#6d28d9',
    soft: '#f5f3ff',
    tint: '#ede9fe',
    border: '#ddd6fe',
    rgb: '124, 58, 237',
    hslPrimary: '262 83% 58%',
    hslSecondary: '250 100% 98%',
    hslSecondaryFg: '263 70% 50%',
  },
  rose: {
    name: 'Crimson Rose',
    primary: '#e11d48',
    accent: '#f43f5e',
    text: '#be123c',
    soft: '#fff1f2',
    tint: '#ffe4e6',
    border: '#fecdd3',
    rgb: '225, 29, 72',
    hslPrimary: '347 77% 50%',
    hslSecondary: '356 100% 97%',
    hslSecondaryFg: '345 83% 41%',
  },
};

export const ThemeProvider = ({ children }) => {
  const [colorPreset, setColorPreset] = useState(() => {
    const saved = localStorage.getItem('nexmobile_theme_color');
    return saved && THEME_COLORS[saved] ? saved : 'lime';
  });

  const activeColor = THEME_COLORS[colorPreset] || THEME_COLORS.lime;

  useEffect(() => {
    document.documentElement.classList.remove('dark');
    localStorage.removeItem('theme_dark');
  }, []);

  useEffect(() => {
    localStorage.setItem('nexmobile_theme_color', colorPreset);
    const root = document.documentElement;
    root.style.setProperty('--brand-primary', activeColor.primary);
    root.style.setProperty('--brand-accent', activeColor.accent);
    root.style.setProperty('--brand-text', activeColor.text);
    root.style.setProperty('--brand-soft', activeColor.soft);
    root.style.setProperty('--brand-tint', activeColor.tint);
    root.style.setProperty('--brand-border', activeColor.border);
    root.style.setProperty('--brand-rgb', activeColor.rgb);

    // Sync shadcn CSS variables dynamically
    root.style.setProperty('--primary', activeColor.hslPrimary);
    root.style.setProperty('--ring', activeColor.hslPrimary);
    root.style.setProperty('--secondary', activeColor.hslSecondary);
    root.style.setProperty('--secondary-foreground', activeColor.hslSecondaryFg);
    root.style.setProperty('--accent', activeColor.hslSecondary);
    root.style.setProperty('--accent-foreground', activeColor.hslSecondaryFg);
  }, [colorPreset, activeColor]);

  return (
    <ThemeContext.Provider
      value={{
        isDarkMode: false,
        setIsDarkMode: () => {},
        toggleDarkMode: () => {},
        colorPreset,
        setColorPreset,
        activeColor,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useAppTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useAppTheme must be used within a ThemeProvider');
  }
  return context;
};
