import React, { useMemo, useState } from 'react';
import { Box, Button, Card, Chip, Collapse, IconButton, List, ListItem, ListItemText, Tooltip, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import UnarchiveOutlinedIcon from '@mui/icons-material/UnarchiveOutlined';
import { addDays, startOfDay } from 'date-fns';
import ActionCard from '../components/ActionCard';
import ActionDialog from '../components/ActionDialog';
import DeleteActionDialog from '../components/DeleteActionDialog';
import LogDialog from '../components/LogDialog';
import SkyHero from '../components/SkyHero';
import { useData } from '../context/DataContext';
import useCategoryColor from '../hooks/useCategoryColor';
import useNow from '../hooks/useNow';
import { categoryOf, goalStatus, groupActionsByCategory, groupLogsByAction, logsBetween } from '../utils/stats';

const NO_LOGS = [];

export default function TodayPage() {
  const { actions, logs, addLog, saveAction, deleteAction, notify } = useData();
  const now = useNow();
  const colorOf = useCategoryColor();
  const [category, setCategory] = useState(null);
  const [actionDialog, setActionDialog] = useState({ open: false, action: null });
  const [logDialog, setLogDialog] = useState({ open: false, action: null });
  const [deleting, setDeleting] = useState(null);
  const [showArchived, setShowArchived] = useState(false);

  const active = useMemo(() => actions.filter((a) => !a.archived), [actions]);
  const archived = useMemo(() => actions.filter((a) => a.archived), [actions]);
  const groups = useMemo(() => groupActionsByCategory(active), [active]);
  const logsByAction = useMemo(() => groupLogsByAction(logs), [logs]);

  const summary = useMemo(() => {
    const today = startOfDay(now);
    const tomorrow = addDays(today, 1);
    const goals = active
      .map((action) => ({ action, goal: goalStatus(action, logsByAction.get(action.id) || NO_LOGS, now) }))
      .filter(({ goal }) => goal);
    const top = goals.reduce((best, entry) => {
      const days = (g) => g.streak * (g.period === 'week' ? 7 : 1);
      return entry.goal.streak > 0 && (!best || days(entry.goal) > days(best.goal)) ? entry : best;
    }, null);
    return {
      today: logsBetween(logs, today, tomorrow).length,
      week: logsBetween(logs, addDays(today, -6), tomorrow).length,
      goals: goals.length,
      met: goals.filter(({ goal }) => goal.met).length,
      top,
    };
  }, [active, logs, logsByAction, now]);

  const shown = groups.some((g) => g.category === category) ? groups.filter((g) => g.category === category) : groups;
  const openNew = () => setActionDialog({ open: true, action: null });

  const setArchived = (action, value) => {
    const { archived: _old, ...rest } = action;
    saveAction(value ? { ...rest, archived: true } : rest);
    notify(value ? `Archived ${action.name}` : `Restored ${action.name}`, { onUndo: () => saveAction(action) });
  };

  return (
    <>
      <SkyHero
        now={now}
        progress={{ met: summary.met, total: summary.goals }}
        stats={active.length > 0 ? [
          { label: 'Logged today', value: summary.today },
          { label: 'Last 7 days', value: summary.week },
          {
            label: 'Top streak',
            value: summary.top ? `${summary.top.goal.streak} ${summary.top.goal.period}${summary.top.goal.streak === 1 ? '' : 's'}` : 'None yet',
            detail: summary.top?.action.name,
          },
        ] : null}
      />

      {actions.length === 0 && (
        <Card sx={{ p: { xs: 3, sm: 6 }, textAlign: 'center' }}>
          <Typography variant="h2" gutterBottom>Add something you want to keep track of</Typography>
          <Typography color="text.secondary" sx={{ maxWidth: 440, mx: 'auto', mb: 3 }}>
            It could be a habit to build, one to cut down on, or anything you want to count. Everything stays on this device.
          </Typography>
          <Button variant="contained" startIcon={<AddIcon />} onClick={openNew}>New action</Button>
        </Card>
      )}

      {actions.length > 0 && (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, mb: 2.5 }}>
          <Box role="group" aria-label="Filter by category" sx={{ display: 'flex', flexWrap: { sm: 'wrap' }, gap: 1, minWidth: 0, overflowX: { xs: 'auto', sm: 'visible' }, scrollbarWidth: 'none', py: 0.5 }}>
            {groups.length > 1 && [null, ...groups.map((g) => g.category)].map((name) => {
              const selected = name === (shown === groups ? null : category);
              return (
                <Chip
                  key={name ?? 'all'}
                  label={name ?? 'All'}
                  icon={name ? <Box component="span" sx={{ width: 10, height: 10, borderRadius: '50%', ml: '10px !important' }} style={{ backgroundColor: colorOf(name) }} /> : undefined}
                  onClick={() => setCategory(name)}
                  aria-pressed={selected}
                  variant="outlined"
                  sx={{ flexShrink: 0, bgcolor: selected ? 'action.selected' : 'background.paper', borderColor: selected ? 'text.primary' : 'divider' }}
                />
              );
            })}
          </Box>
          <Button
            variant="contained"
            onClick={openNew}
            aria-label="New action"
            sx={{ flexShrink: 0, minWidth: 44, height: 44, px: { xs: 0, sm: 2 }, gap: 1 }}
          >
            <AddIcon />
            <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>New action</Box>
          </Button>
        </Box>
      )}

      {shown.map((group) => (
        <Box component="section" key={group.category} aria-label={group.category} sx={{ mb: 3 }}>
          <Typography variant="h2" sx={{ mb: 1.25 }}>{group.category}</Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 310px), 1fr))', gap: 1.5 }}>
            {group.actions.map((action, index) => (
              <ActionCard
                key={action.id}
                action={action}
                logs={logsByAction.get(action.id) || NO_LOGS}
                now={now}
                color={colorOf(group.category)}
                index={index}
                onLog={addLog}
                onLogDetails={(a) => setLogDialog({ open: true, action: a })}
                onEdit={(a) => setActionDialog({ open: true, action: a })}
                onArchive={(a) => setArchived(a, true)}
                onDelete={setDeleting}
              />
            ))}
          </Box>
        </Box>
      ))}

      {archived.length > 0 && (
        <Box>
          <Button
            color="inherit"
            onClick={() => setShowArchived((v) => !v)}
            aria-expanded={showArchived}
            endIcon={showArchived ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          >
            Archived ({archived.length})
          </Button>
          <Collapse in={showArchived} unmountOnExit>
            <Card sx={{ mt: 1 }}>
              <List disablePadding>
                {archived.map((action) => (
                  <ListItem
                    key={action.id}
                    secondaryAction={(
                      <>
                        <Tooltip title="Restore">
                          <IconButton onClick={() => setArchived(action, false)} aria-label={`Restore ${action.name}`}><UnarchiveOutlinedIcon /></IconButton>
                        </Tooltip>
                        <Tooltip title="Delete">
                          <IconButton edge="end" onClick={() => setDeleting(action)} aria-label={`Delete ${action.name}`}><DeleteOutlineIcon /></IconButton>
                        </Tooltip>
                      </>
                    )}
                    sx={{ pr: 12 }}
                  >
                    <ListItemText primary={action.name} secondary={categoryOf(action)} />
                  </ListItem>
                ))}
              </List>
            </Card>
          </Collapse>
        </Box>
      )}

      <ActionDialog {...actionDialog} onClose={() => setActionDialog((d) => ({ ...d, open: false }))} />
      <LogDialog {...logDialog} onClose={() => setLogDialog((d) => ({ ...d, open: false }))} />
      <DeleteActionDialog
        action={deleting}
        logCount={deleting ? (logsByAction.get(deleting.id) || NO_LOGS).length : 0}
        onArchive={(a) => setArchived(a, true)}
        onDelete={deleteAction}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}
