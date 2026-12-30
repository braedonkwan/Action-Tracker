import { alpha, createTheme } from '@mui/material/styles';

// Chart colours are chosen per mode for contrast on that mode's paper colour.
// The order of `categories` keeps neighbours apart for colour-blind readers:
// do not reorder it, and give a ninth category `other` rather than a new hue.
const CHART = {
  light: {
    series: '#257de0',
    muted: '#b6d5f8',
    grid: '#e6e9ef',
    axis: '#c2c8d2',
    empty: '#e9edf3',
    ramp: ['#b6d5f8', '#84b9f3', '#519ced', '#2370cd', '#0f4a96'],
    categories: ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'],
    other: '#7d8797',
  },
  dark: {
    series: '#338ced',
    muted: '#1d4577',
    grid: '#28303f',
    axis: '#3d485b',
    empty: '#232c3c',
    ramp: ['#0e3d7e', '#1757ac', '#257de0', '#6aabf1', '#b6d5f8'],
    categories: ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23', '#9887ef', '#eb6263'],
    other: '#8b96a8',
  },
};

const DISPLAY = '"Gabarito Variable", system-ui, sans-serif';

export function buildTheme(mode) {
  const dark = mode === 'dark';
  const primary = dark ? '#6aabf1' : '#1b64be';
  const line = dark ? 'rgba(160,185,230,0.14)' : 'rgba(20,40,80,0.09)';
  const cardShadow = dark ? 'none' : '0 1px 2px rgba(20,40,80,0.04), 0 8px 24px -12px rgba(20,40,80,0.14)';
  return createTheme({
    palette: {
      mode,
      primary: { main: primary },
      success: { main: dark ? '#53c556' : '#006c10' },
      error: { main: dark ? '#f07f80' : '#c52a2b' },
      background: dark ? { default: '#0a0e17', paper: '#141a26' } : { default: '#f3f6fb', paper: '#ffffff' },
      text: dark ? { primary: '#eef2f9', secondary: '#a3aec0' } : { primary: '#131a26', secondary: '#586377' },
      divider: line,
      chart: CHART[mode],
    },
    shape: { borderRadius: 14 },
    typography: {
      fontFamily: '"Figtree Variable", system-ui, -apple-system, "Segoe UI", sans-serif',
      h1: { fontFamily: DISPLAY, fontSize: '2.125rem', fontWeight: 700, lineHeight: 1.15, letterSpacing: '-0.01em' },
      h2: { fontFamily: DISPLAY, fontSize: '1.1875rem', fontWeight: 600, lineHeight: 1.3 },
      h3: { fontSize: '0.9375rem', fontWeight: 650 },
      h6: { fontFamily: DISPLAY, fontSize: '1.375rem', fontWeight: 650 },
      figure: { fontFamily: DISPLAY, fontSize: '1.875rem', fontWeight: 650, lineHeight: 1.2 },
      button: { textTransform: 'none', fontWeight: 650 },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          '@media (prefers-reduced-motion: reduce)': {
            '*, *::before, *::after': {
              animationDuration: '0.01ms !important',
              animationDelay: '0ms !important',
              animationIterationCount: '1 !important',
              transitionDuration: '0.01ms !important',
            },
          },
        },
      },
      MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
      MuiCard: {
        defaultProps: { variant: 'outlined' },
        styleOverrides: { root: { borderRadius: 20, boxShadow: cardShadow } },
      },
      MuiDialog: { styleOverrides: { paper: { borderRadius: 24 } } },
      MuiMenu: { styleOverrides: { paper: { borderRadius: 14, border: `1px solid ${line}` } } },
      MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { borderRadius: 999, paddingInline: 16 } } },
      MuiChip: { styleOverrides: { root: { fontWeight: 600, height: 36, borderRadius: 999, paddingInline: 4 } } },
      MuiToggleButton: {
        styleOverrides: {
          root: {
            fontWeight: 600,
            '&.Mui-selected, &.Mui-selected:hover': { color: primary, backgroundColor: alpha(primary, dark ? 0.2 : 0.12) },
          },
        },
      },
      MuiSnackbarContent: { styleOverrides: { root: { borderRadius: 16, fontWeight: 600 } } },
      MuiTextField: { defaultProps: { size: 'small' } },
      MuiTypography: { defaultProps: { variantMapping: { figure: 'p' } } },
    },
  });
}
