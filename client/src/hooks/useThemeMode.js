import { useEffect, useMemo, useState } from 'react';
import useMediaQuery from '@mui/material/useMediaQuery';
import { buildTheme } from '../theme';

const KEY = 'themeMode';
const MODES = ['system', 'light', 'dark'];

function readMode() {
  try {
    const saved = localStorage.getItem(KEY);
    return MODES.includes(saved) ? saved : 'system';
  } catch {
    return 'system';
  }
}

export default function useThemeMode() {
  const [mode, setMode] = useState(readMode);
  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)', { noSsr: true });
  const resolved = mode === 'system' ? (prefersDark ? 'dark' : 'light') : mode;
  const theme = useMemo(() => buildTheme(resolved), [resolved]);

  useEffect(() => {
    try { localStorage.setItem(KEY, mode); } catch { /* the choice just won't be remembered */ }
  }, [mode]);

  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.palette.background.default);
  }, [theme]);

  return { theme, mode, setMode };
}
