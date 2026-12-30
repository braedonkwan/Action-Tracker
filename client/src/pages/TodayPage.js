import React, { useMemo, useState } from 'react';
import { Box, Button, Card, Chip, Collapse, IconButton, List, ListItem, ListItemText, Tooltip, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import UnarchiveOutlinedIcon from '@mui/icons-material/UnarchiveOutlined';
import { addDays, format, startOfDay } from 'date-fns';
import ActionCard from '../components/ActionCard';
import ActionDialog from '../components/ActionDialog';
import DeleteActionDialog from '../components/DeleteActionDialog';
import LogDialog from '../components/LogDialog';
import StatTile from '../components/StatTile';
import { useData } from '../context/DataContext';
import useNow from '../hooks/useNow';
import { categoryOf, goalStatus, groupActionsByCategory, groupLogsByAction, logsBetween } from '../utils/stats';

const NO_LOGS = [];

export default function TodayPage() {
  const { actions, logs, addLog, saveAction, deleteAction, notify } = useData();
  const now = useNow();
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
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 2.5 }}>
        <Box>
          <Typography variant="h1">Today</Typography>
          <Typography color="text.secondary">{format(now, 'EEEE, MMMM d')}</Typography>
        </Box>
        {actions.length > 0 && <Button variant="outlined" startIcon={<AddIcon />} onClick={openNew}>New action</Button>}
      </Box>

      {actions.length === 0 && (
        <Card sx={{ p: { xs: 3, sm: 6 }, textAlign: 'center' }}>
          <Typography variant="h2" gutterBottom>Add something you want to keep track of</Typography>
          <Typography color="text.secondary" sx={{ maxWidth: 440, mx: 'auto', mb: 3 }}>
            It could be a habit to build, one to cut down on, or anything you want to count. Everything stays on this device.
          </Typography>
          <Button variant="contained" startIcon={<AddIcon />} onClick={openNew}>New action</Button>
        </Card>
      )}

      {active.length > 0 && (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 1.5, mb: 3 }}>
          <StatTile label="Logged today" value={summary.today} />
          <StatTile label="Last 7 days" value={summary.week} />
          <StatTile label="Goals on track" value={summary.goals ? `${summary.met} of ${summary.goals}` : 'None set'} />
          <StatTile
            label="Longest current streak"
            value={summary.top ? `${summary.top.goal.streak} ${summary.top.goal.period}${summary.top.goal.streak === 1 ? '' : 's'}` : 'None yet'}
            detail={summary.top?.action.name}
          />
        </Box>
      )}

      {groups.length > 1 && (
        <Box role="group" aria-label="Filter by category" sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2.5 }}>
          {[null, ...groups.map((g) => g.category)].map((name) => {
            const selected = name === (shown === groups ? null : category);
            return (
              <Chip
                key={name ?? 'all'}
                label={name ?? 'All'}
                onClick={() => setCategory(name)}
                aria-pressed={selected}
                color={selected ? 'primary' : 'default'}
                variant={selected ? 'filled' : 'outlined'}
              />
            );
          })}
        </Box>
      )}

      {shown.map((group) => (
        <Box component="section" key={group.category} aria-label={group.category} sx={{ mb: 3 }}>
          <Typography variant="h3" component="h2" color="text.secondary" sx={{ mb: 1 }}>{group.category}</Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 310px), 1fr))', gap: 1.5 }}>
            {group.actions.map((action) => (
              <ActionCard
                key={action.id}
                action={action}
                logs={logsByAction.get(action.id) || NO_LOGS}
                now={now}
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
