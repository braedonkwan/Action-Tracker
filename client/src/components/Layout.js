import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AppBar, BottomNavigation, BottomNavigationAction, Box, Button, Container, IconButton, Paper, Toolbar, Tooltip, Typography,
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import HistoryIcon from '@mui/icons-material/History';
import InsightsIcon from '@mui/icons-material/Insights';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';

const PAGES = [
  { path: '/', label: 'Today', icon: <CheckCircleOutlineIcon /> },
  { path: '/history', label: 'History', icon: <HistoryIcon /> },
  { path: '/visualize', label: 'Insights', icon: <InsightsIcon /> },
];

export default function Layout({ children, onOpenSettings }) {
  const { pathname } = useLocation();
  const current = PAGES.some((page) => page.path === pathname) ? pathname : '/';

  return (
    <Box sx={{ pb: { xs: 'calc(80px + env(safe-area-inset-bottom))', md: 4 } }}>
      <AppBar
        position="sticky"
        color="inherit"
        elevation={0}
        sx={{ bgcolor: 'background.default', borderBottom: 1, borderColor: 'divider', pt: 'env(safe-area-inset-top)' }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ gap: 0.5 }}>
            <Box component="img" src={`${process.env.PUBLIC_URL}/favicon.svg`} alt="" sx={{ width: 28, height: 28, mr: 1 }} />
            <Typography component="span" sx={{ flexGrow: 1, fontWeight: 700 }}>Action Tracker</Typography>
            <Box component="nav" aria-label="Main" sx={{ display: { xs: 'none', md: 'flex' }, gap: 0.5 }}>
              {PAGES.map(({ path, label, icon }) => (
                <Button
                  key={path}
                  component={Link}
                  to={path}
                  startIcon={icon}
                  color={current === path ? 'primary' : 'inherit'}
                  aria-current={current === path ? 'page' : undefined}
                  sx={{ px: 1.5, bgcolor: current === path ? 'action.selected' : undefined }}
                >
                  {label}
                </Button>
              ))}
            </Box>
            <Tooltip title="Settings and backup">
              <IconButton onClick={onOpenSettings} aria-label="Settings and backup" edge="end"><SettingsOutlinedIcon /></IconButton>
            </Tooltip>
          </Toolbar>
        </Container>
      </AppBar>

      <Container component="main" maxWidth="lg" sx={{ pt: { xs: 2, md: 4 } }}>{children}</Container>

      <Paper
        component="nav"
        aria-label="Main"
        square
        elevation={0}
        sx={{
          display: { md: 'none' }, position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 'appBar',
          borderTop: 1, borderColor: 'divider', pb: 'env(safe-area-inset-bottom)',
        }}
      >
        <BottomNavigation showLabels value={current}>
          {PAGES.map(({ path, label, icon }) => (
            <BottomNavigationAction key={path} component={Link} to={path} value={path} label={label} icon={icon} />
          ))}
        </BottomNavigation>
      </Paper>
    </Box>
  );
}
