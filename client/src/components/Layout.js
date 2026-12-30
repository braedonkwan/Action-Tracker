import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AppBar, Box, ButtonBase, Container, IconButton, Toolbar, Tooltip, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import CheckCircleIcon from '@mui/icons-material/CheckCircleRounded';
import HistoryIcon from '@mui/icons-material/HistoryRounded';
import InsightsIcon from '@mui/icons-material/InsightsRounded';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';

const PAGES = [
  { path: '/', label: 'Today', Icon: CheckCircleIcon },
  { path: '/history', label: 'History', Icon: HistoryIcon },
  { path: '/visualize', label: 'Insights', Icon: InsightsIcon },
];

const glass = (theme) => ({
  backgroundColor: alpha(theme.palette.background.paper, theme.palette.mode === 'dark' ? 0.78 : 0.8),
  backdropFilter: 'blur(18px) saturate(1.6)',
});

function NavLinks({ current, stacked }) {
  return PAGES.map(({ path, label, Icon }) => {
    const selected = current === path;
    return (
      <ButtonBase
        key={path}
        component={Link}
        to={path}
        aria-current={selected ? 'page' : undefined}
        sx={(theme) => ({
          flex: stacked ? 1 : 'none', flexDirection: stacked ? 'column' : 'row', gap: stacked ? 0.25 : 1,
          px: 2, py: stacked ? 0.875 : 1, borderRadius: stacked ? '20px' : 99,
          fontFamily: theme.typography.fontFamily, fontSize: stacked ? '0.8125rem' : '0.9375rem', fontWeight: 650,
          color: selected ? 'primary.main' : 'text.secondary',
          bgcolor: selected ? alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.2 : 0.12) : 'transparent',
          transition: 'background-color 200ms, color 200ms',
          '&:hover': { color: selected ? 'primary.main' : 'text.primary' },
          '&.Mui-focusVisible': { outline: `2px solid ${theme.palette.primary.main}`, outlineOffset: 2 },
        })}
      >
        <Icon sx={{ fontSize: stacked ? 24 : 20 }} />
        {label}
      </ButtonBase>
    );
  });
}

export default function Layout({ children, onOpenSettings }) {
  const { pathname } = useLocation();
  const current = PAGES.some((page) => page.path === pathname) ? pathname : '/';

  return (
    <Box sx={{ pb: { xs: 'calc(112px + env(safe-area-inset-bottom))', md: 6 } }}>
      <AppBar position="sticky" color="transparent" elevation={0} sx={[glass, { backgroundColor: (t) => alpha(t.palette.background.default, 0.82), pt: 'env(safe-area-inset-top)' }]}>
        <Container maxWidth="lg">
          <Toolbar disableGutters>
            <Box component="img" src={`${process.env.PUBLIC_URL}/favicon.svg`} alt="" sx={{ width: 32, height: 32, mr: 1.25 }} />
            <Typography variant="h2" component="span" sx={{ flexGrow: 1 }}>Action Tracker</Typography>
            <Box component="nav" aria-label="Main" sx={{ display: { xs: 'none', md: 'flex' }, gap: 0.5, mr: 1 }}>
              <NavLinks current={current} />
            </Box>
            <Tooltip title="Settings and backup">
              <IconButton onClick={onOpenSettings} aria-label="Settings and backup" edge="end"><SettingsOutlinedIcon /></IconButton>
            </Tooltip>
          </Toolbar>
        </Container>
      </AppBar>

      <Container component="main" maxWidth="lg" sx={{ pt: { xs: 1, md: 2 } }}>{children}</Container>

      <Box
        component="nav"
        aria-label="Main"
        sx={[glass, {
          display: { xs: 'flex', md: 'none' }, gap: 0.5, position: 'fixed', zIndex: 'appBar', left: 12, right: 12, mx: 'auto', maxWidth: 440,
          bottom: 'calc(12px + env(safe-area-inset-bottom))', p: 0.625, borderRadius: '26px',
          border: 1, borderColor: 'divider', boxShadow: '0 12px 32px -8px rgba(5,15,40,0.35)',
        }]}
      >
        <NavLinks current={current} stacked />
      </Box>
    </Box>
  );
}
