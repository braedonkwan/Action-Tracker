import React, { Suspense, lazy, useEffect, useState } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { DataProvider } from './context/DataContext';
import useThemeMode from './hooks/useThemeMode';
import Layout from './components/Layout';
import UpdatePrompt from './components/UpdatePrompt';
import SettingsDialog from './components/SettingsDialog';
import TodayPage from './pages/TodayPage';
import HistoryPage from './pages/HistoryPage';

const InsightsPage = lazy(() => import('./pages/InsightsPage'));

// The app is served from a sub-path on GitHub Pages.
const basename = new URL(process.env.PUBLIC_URL || '/', window.location.origin).pathname.replace(/\/$/, '');

export default function App() {
  const { theme, mode, setMode } = useThemeMode();
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    // Ask the browser not to evict the user's history when storage runs low.
    navigator.storage?.persist?.().catch(() => {});
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter basename={basename}>
        <DataProvider>
          <Layout onOpenSettings={() => setSettingsOpen(true)}>
            <Suspense fallback={null}>
              <Routes>
                <Route path="/" element={<TodayPage />} />
                <Route path="/history" element={<HistoryPage />} />
                <Route path="/visualize" element={<InsightsPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </Layout>
          <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} mode={mode} setMode={setMode} />
        </DataProvider>
      </BrowserRouter>
      <UpdatePrompt />
    </ThemeProvider>
  );
}
