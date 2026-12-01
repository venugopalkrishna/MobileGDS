import React, { createContext, useContext, useState, useEffect } from 'react';
import { theme as antdTheme } from 'antd';
import { createTheme } from '@mui/material/styles';

const ThemeContext = createContext(null);

export const THEME_COLORS = {
  indigo: { name: 'Indigo Sleek', primary: '#4f46e5', accent: '#6366f1' },
  cyan: { name: 'Ocean Cyan', primary: '#0284c7', accent: '#06b6d4' },
  emerald: { name: 'Emerald Luxe', primary: '#059669', accent: '#10b981' },
  violet: { name: 'Royal Violet', primary: '#7c3aed', accent: '#8b5cf6' },
  rose: { name: 'Crimson Rose', primary: '#e11d48', accent: '#f43f5e' },
};

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme_dark') === 'true';
  });

  const [colorPreset, setColorPreset] = useState(() => {
    return localStorage.getItem('theme_color') || 'indigo';
  });

  useEffect(() => {
    localStorage.setItem('theme_dark', isDarkMode);
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  useEffect(() => {
    localStorage.setItem('theme_color', colorPreset);
  }, [colorPreset]);

  const activeColor = THEME_COLORS[colorPreset] || THEME_COLORS.indigo;

  // Ant Design Custom Theme Configuration
  const antdThemeConfig = {
    algorithm: isDarkMode ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
    token: {
      colorPrimary: activeColor.primary,
      borderRadius: 10,
      fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      colorBgContainer: isDarkMode ? '#1e293b' : '#ffffff',
      colorBgElevated: isDarkMode ? '#334155' : '#ffffff',
      colorBorder: isDarkMode ? '#334155' : '#e2e8f0',
      boxShadowSecondary: '0 10px 25px -5px rgba(15, 23, 42, 0.08)',
    },
    components: {
      Button: {
        fontWeight: 600,
        controlHeight: 38,
        borderRadius: 8,
      },
      Table: {
        headerBg: isDarkMode ? '#0f172a' : '#f8fafc',
        headerColor: isDarkMode ? '#94a3b8' : '#475569',
        rowHoverBg: isDarkMode ? '#334155' : '#f1f5f9',
        borderRadiusLG: 12,
      },
      Card: {
        borderRadiusLG: 14,
        headerFontSize: 16,
      },
      Input: {
        controlHeight: 40,
        borderRadius: 8,
      },
      Select: {
        controlHeight: 40,
        borderRadius: 8,
      },
      Modal: {
        borderRadiusLG: 16,
      },
    },
  };

  // Material UI Custom Theme Configuration
  const muiThemeConfig = createTheme({
    palette: {
      mode: isDarkMode ? 'dark' : 'light',
      primary: {
        main: activeColor.primary,
        light: activeColor.accent,
      },
      background: {
        default: isDarkMode ? '#0f172a' : '#f8fafc',
        paper: isDarkMode ? '#1e293b' : '#ffffff',
      },
      text: {
        primary: isDarkMode ? '#f8fafc' : '#1e293b',
        secondary: isDarkMode ? '#94a3b8' : '#64748b',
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
        isDarkMode,
        setIsDarkMode,
        toggleDarkMode: () => setIsDarkMode((prev) => !prev),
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
