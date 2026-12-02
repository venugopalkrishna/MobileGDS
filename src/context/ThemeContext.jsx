import React, { createContext, useContext, useState, useEffect } from 'react';
import { theme as antdTheme } from 'antd';
import { createTheme } from '@mui/material/styles';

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
  },
};

export const ThemeProvider = ({ children }) => {
  const [colorPreset, setColorPreset] = useState(() => {
    const saved = localStorage.getItem('nexmobile_theme_color');
    return saved && THEME_COLORS[saved] ? saved : 'lime';
  });

  const activeColor = THEME_COLORS[colorPreset] || THEME_COLORS.lime;

  useEffect(() => {
    // Ensure white/light theme is always active (no dark/black mode)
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
  }, [colorPreset, activeColor]);

  // Ant Design Custom White & Accent Theme Configuration
  const antdThemeConfig = {
    algorithm: antdTheme.defaultAlgorithm,
    token: {
      colorPrimary: activeColor.primary,
      borderRadius: 10,
      fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      colorBgLayout: '#f8faf5',
      colorBgContainer: '#ffffff',
      colorBgElevated: '#ffffff',
      colorBorder: '#e2e8f0',
      colorBorderSecondary: '#f1f5f9',
      colorText: '#1e293b',
      colorTextSecondary: '#475569',
      boxShadowSecondary: '0 10px 30px -5px rgba(15, 23, 42, 0.08)',
    },
    components: {
      Button: {
        fontWeight: 600,
        controlHeight: 38,
        borderRadius: 10,
      },
      Table: {
        headerBg: '#f9fbf6',
        headerColor: '#475569',
        borderColor: '#eef2e6',
        rowHoverBg: activeColor.soft,
        headerSplitColor: 'transparent',
        borderRadiusLG: 14,
      },
      Card: {
        borderRadiusLG: 16,
        headerFontSize: 16,
      },
      Input: {
        controlHeight: 40,
        borderRadius: 10,
        colorBgContainer: '#ffffff',
      },
      Select: {
        controlHeight: 40,
        borderRadius: 10,
      },
      Modal: {
        borderRadiusLG: 18,
      },
      Tabs: {
        inkBarColor: activeColor.primary,
        itemSelectedColor: activeColor.text,
        itemHoverColor: activeColor.primary,
      },
    },
  };

  // Material UI Custom White & Accent Theme Configuration
  const muiThemeConfig = createTheme({
    palette: {
      mode: 'light',
      primary: {
        main: activeColor.primary,
        light: activeColor.accent,
      },
      background: {
        default: '#f8faf5',
        paper: '#ffffff',
      },
      text: {
        primary: '#1e293b',
        secondary: '#64748b',
      },
    },
    typography: {
      fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      button: {
        textTransform: 'none',
        fontWeight: 600,
      },
    },
    shape: {
      borderRadius: 10,
    },
  });

  return (
    <ThemeContext.Provider
      value={{
        isDarkMode: false,
        setIsDarkMode: () => {},
        toggleDarkMode: () => {},
        colorPreset,
        setColorPreset,
        activeColor,
        antdThemeConfig,
        muiThemeConfig,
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
