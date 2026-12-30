import React, { useState } from 'react';
import { Box, Button, Card, IconButton, ListItemIcon, Menu, MenuItem, Tooltip, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import AddIcon from '@mui/icons-material/Add';
import ArchiveOutlinedIcon from '@mui/icons-material/ArchiveOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import ErrorIcon from '@mui/icons-material/Error';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import ScheduleIcon from '@mui/icons-material/Schedule';
import { addDays, format } from 'date-fns';
import { countByDay, dayKey, formatElapsed, goalStatus, latestLog } from '../utils/stats';

function progressText({ kind, period, target, count, met }) {
  const when = period === 'week' ? 'this week' : 'today';
  if (kind === 'build') return `${count} of ${target} ${when}`;
  if (target === 0) return met ? `Avoided ${when}` : `${count} ${when}, goal is none`;
  return `${count} ${when}, limit ${target}`;
}

function WeekStrip({ logs, now }) {
  const { chart } = useTheme().palette;
  const counts = countByDay(logs);
  const days = Array.from({ length: 7 }, (_, i) => addDays(now, i - 6));
  const total = days.reduce((sum, day) => sum + (counts.get(dayKey(day)) || 0), 0);
  return (
    <Box role="img" aria-label={`${total} logged in the last 7 days`} sx={{ display: 'flex', gap: 0.75 }}>
      {days.map((day) => {
        const count = counts.get(dayKey(day)) || 0;
        return (
          <Box key={dayKey(day)} title={`${format(day, 'EEE, MMM d')}: ${count}`} sx={{ textAlign: 'center' }}>
            <Box sx={{ width: 16, height: 16, borderRadius: '5px', bgcolor: count ? chart.series : chart.empty }} />
            <Typography component="span" color="text.secondary" sx={{ fontSize: '0.6875rem', lineHeight: 1.4 }}>
              {format(day, 'EEEEE')}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
}

export default function ActionCard({ action, logs, now, onLog, onLogDetails, onEdit, onArchive, onDelete }) {
  const [anchor, setAnchor] = useState(null);
  const goal = goalStatus(action, logs, now);
  const last = latestLog(logs);

  const choose = (handler) => () => { setAnchor(null); handler(action); };

  return (
    <Card sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography variant="h2" component="h3" sx={{ overflowWrap: 'anywhere' }}>{action.name}</Typography>
          {goal && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.25 }}>
              {goal.met && <CheckCircleIcon color="success" sx={{ fontSize: 16 }} titleAccess="On track" />}
              {!goal.met && goal.kind === 'break' && <ErrorIcon color="error" sx={{ fontSize: 16 }} titleAccess="Over your limit" />}
              <Typography variant="body2">{progressText(goal)}</Typography>
            </Box>
          )}
          <Typography variant="body2" color="text.secondary">
            {last ? `Logged ${formatElapsed(new Date(last.timestamp), now)}` : 'Not logged yet'}
          </Typography>
        </Box>
        <IconButton size="small" onClick={(e) => setAnchor(e.currentTarget)} aria-label={`More options for ${action.name}`} sx={{ mt: -0.5, mr: -1 }}>
          <MoreVertIcon fontSize="small" />
        </IconButton>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 1, mt: 'auto' }}>
        <WeekStrip logs={logs} now={now} />
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {goal && goal.streak > 0 && (
            <Tooltip title={`Current streak. Best: ${goal.best} ${goal.period}${goal.best === 1 ? '' : 's'}`}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25 }}>
                <LocalFireDepartmentIcon sx={{ fontSize: 18, color: '#e76624' }} />
                <Typography variant="body2" sx={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                  {goal.streak}{goal.period === 'week' ? 'w' : 'd'}
                </Typography>
              </Box>
            </Tooltip>
          )}
          <Button
            variant={action.kind === 'break' ? 'outlined' : 'contained'}
            startIcon={<AddIcon />}
            onClick={() => onLog(action)}
            aria-label={`Log ${action.name}`}
          >
            Log
          </Button>
        </Box>
      </Box>

      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
        <MenuItem onClick={choose(onLogDetails)}><ListItemIcon><ScheduleIcon fontSize="small" /></ListItemIcon>Log with time or note</MenuItem>
        <MenuItem onClick={choose(onEdit)}><ListItemIcon><EditOutlinedIcon fontSize="small" /></ListItemIcon>Edit</MenuItem>
        <MenuItem onClick={choose(onArchive)}><ListItemIcon><ArchiveOutlinedIcon fontSize="small" /></ListItemIcon>Archive</MenuItem>
        <MenuItem onClick={choose(onDelete)}><ListItemIcon><DeleteOutlineIcon fontSize="small" /></ListItemIcon>Delete</MenuItem>
      </Menu>
    </Card>
  );
}
