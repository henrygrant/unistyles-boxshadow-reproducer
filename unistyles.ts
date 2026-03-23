import { StyleSheet } from 'react-native-unistyles';

// Define themes with boxShadow values
const lightTheme = {
  colors: {
    background: '#ffffff',
    text: '#000000',
    buttonBg: '#007AFF',
  },
  shadows: {
    // CSS shadow string format - this is what causes the crash
    button: '0px 4px 8px rgba(0, 0, 0, 0.15)',
  },
};

const darkTheme = {
  colors: {
    background: '#1a1a1a',
    text: '#ffffff',
    buttonBg: '#0A84FF',
  },
  shadows: {
    button: '0px 4px 8px rgba(255, 255, 255, 0.1)',
  },
};

// Define breakpoints (required by unistyles)
const breakpoints = {
  xs: 0,
  sm: 576,
  md: 768,
  lg: 992,
  xl: 1200,
};

type AppBreakpoints = typeof breakpoints;
type AppThemes = {
  light: typeof lightTheme;
  dark: typeof darkTheme;
};

declare module 'react-native-unistyles' {
  export interface UnistylesBreakpoints extends AppBreakpoints {}
  export interface UnistylesThemes extends AppThemes {}
}

StyleSheet.configure({
  themes: {
    light: lightTheme,
    dark: darkTheme,
  },
  breakpoints,
  settings: {
    initialTheme: 'light',
  },
});
