import { createTheme } from '@mui/material/styles';

// Chart colours are chosen per mode for contrast on that mode's paper colour.
const CHART = {
  light: {
    series: '#257de0',
    track: '#e4effc',
    grid: '#e7e7e7',
    axis: '#c2c2c2',
    empty: '#eeeff1',
    ramp: ['#b6d5f8', '#84b9f3', '#519ced', '#2370cd', '#0f4a96'],
  },
  dark: {
    series: '#338ced',
    track: '#1d3047',
    grid: '#303030',
    axis: '#474747',
    empty: '#2a2a2a',
    ramp: ['#0e3d7e', '#1757ac', '#257de0', '#6aabf1', '#b6d5f8'],
  },
};

export function buildTheme(mode) {
  const dark = mode === 'dark';
  const line = dark ? 'rgba(255,255,255,0.12)' : 'rgba(11,11,11,0.10)';
  return createTheme({
    palette: {
      mode,
      primary: { main: dark ? '#6aabf1' : '#1b64be' },
      success: { main: dark ? '#53c556' : '#006c10' },
      error: { main: dark ? '#f07f80' : '#c52a2b' },
      background: dark ? { default: '#0b0b0b', paper: '#191919' } : { default: '#f6f7f9', paper: '#ffffff' },
      text: dark ? { primary: '#efefef', secondary: '#a6a6a6' } : { primary: '#191919', secondary: '#5f6368' },
      divider: line,
      chart: CHART[mode],
    },
    shape: { borderRadius: 12 },
    typography: {
      fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
      h1: { fontSize: '1.75rem', fontWeight: 700, letterSpacing: '-0.02em' },
      h2: { fontSize: '1.0625rem', fontWeight: 650 },
      h3: { fontSize: '0.875rem', fontWeight: 600 },
      button: { textTransform: 'none', fontWeight: 600 },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          '@media (prefers-reduced-motion: reduce)': {
            '*, *::before, *::after': { animationDuration: '0.01ms !important', transitionDuration: '0.01ms !important' },
          },
        },
      },
      MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
      MuiCard: { defaultProps: { variant: 'outlined' } },
      MuiButton: { defaultProps: { disableElevation: true } },
      MuiTextField: { defaultProps: { size: 'small' } },
    },
  });
}
