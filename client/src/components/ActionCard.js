import React, { useState } from 'react';
import { Box, Button, Card, IconButton, ListItemIcon, Menu, MenuItem, Tooltip, Typography } from '@mui/material';
import { alpha, keyframes, useTheme } from '@mui/material/styles';
import AddIcon from '@mui/icons-material/AddRounded';
import ArchiveOutlinedIcon from '@mui/icons-material/ArchiveOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircleRounded';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import ErrorIcon from '@mui/icons-material/ErrorRounded';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartmentRounded';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import ScheduleIcon from '@mui/icons-material/Schedule';
import { addDays, format } from 'date-fns';
import { iconOf } from '../utils/icons';
import { countByDay, dayKey, formatElapsed, goalStatus, latestLog } from '../utils/stats';
import ActionIcon from './ActionIcon';
import Burst from './Burst';
import Ring from './Ring';

const appear = keyframes`from { opacity: 0; transform: translateY(14px); }`;
const pop = keyframes`40% { transform: scale(1.14); }`;

function progressText({ kind, period, target, count, met }) {
  const when = period === 'week' ? 'this week' : 'today';
  if (kind === 'build') return `${count} of ${target} ${when}`;
  if (target === 0) return met ? `Avoided ${when}` : `${count} ${when}, goal is none`;
  return `${count} ${when}, limit ${target}`;
}

function WeekStrip({ logs, now, color }) {
  const { chart, text } = useTheme().palette;
  const counts = countByDay(logs);
  const days = Array.from({ length: 7 }, (_, i) => addDays(now, i - 6));
  const total = days.reduce((sum, day) => sum + (counts.get(dayKey(day)) || 0), 0);
  return (
    <Box role="img" aria-label={`${total} logged in the last 7 days`} sx={{ display: 'flex', gap: 0.625 }}>
      {days.map((day, i) => {
        const count = counts.get(dayKey(day)) || 0;
        return (
          <Box key={dayKey(day)} title={`${format(day, 'EEE, MMM d')}: ${count}`} sx={{ textAlign: 'center' }}>
            <Box sx={{ width: 16, height: 24, borderRadius: '6px', transition: 'background-color 300ms' }} style={{ backgroundColor: count ? color : chart.empty }} />
            <Typography component="span" sx={{ fontSize: '0.75rem', lineHeight: 1.5, color: i === 6 ? text.primary : text.secondary, fontWeight: i === 6 ? 700 : 500 }}>
              {format(day, 'EEEEE')}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
}

export default function ActionCard({ action, logs, now, color, index, onLog, onLogDetails, onEdit, onArchive, onDelete }) {
  const { palette } = useTheme();
  const [anchor, setAnchor] = useState(null);
  const [burst, setBurst] = useState({ key: 0, big: false });
  const goal = goalStatus(action, logs, now);
  const last = latestLog(logs);
  const over = goal?.kind === 'break' && !goal.met;

  // Building towards a target fills the ring; a limit shows whether it holds.
  const ringValue = !goal ? 0 : goal.kind === 'build' ? goal.count / goal.target : 1;

  const choose = (handler) => () => { setAnchor(null); handler(action); };
  const log = () => {
    // Celebrate progress, but not another cigarette.
    if (action.kind !== 'break') {
      const reached = goal?.kind === 'build' && goal.count + 1 === goal.target;
      setBurst((b) => ({ key: b.key + 1, big: reached }));
    }
    onLog(action);
  };

  return (
    <Card
      sx={{
        p: 2, display: 'flex', flexDirection: 'column', gap: 2, overflow: 'visible',
        background: goal?.kind === 'build' && goal.met
          ? `linear-gradient(135deg, ${alpha(color, palette.mode === 'dark' ? 0.2 : 0.13)}, ${alpha(color, 0.02)} 70%), ${palette.background.paper}`
          : undefined,
        animation: `${appear} 450ms cubic-bezier(.2,.8,.2,1) backwards`,
        transition: 'border-color 200ms',
        '&:hover': { borderColor: alpha(color, 0.55) },
      }}
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box key={burst.key} sx={{ animation: burst.key ? `${pop} 420ms ease-out` : undefined }}>
          <Ring value={ringValue} size={60} stroke={5} color={over ? palette.error.main : color} track={goal ? palette.chart.empty : 'transparent'}>
            <ActionIcon icon={iconOf(action)} color={color} size={44} />
          </Ring>
        </Box>
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography variant="h2" component="h3" sx={{ overflowWrap: 'anywhere' }}>{action.name}</Typography>
          {goal && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              {goal.met && <CheckCircleIcon color="success" sx={{ fontSize: 17 }} titleAccess="On track" />}
              {over && <ErrorIcon color="error" sx={{ fontSize: 17 }} titleAccess="Over your limit" />}
              <Typography variant="body2" sx={{ fontWeight: 600 }}>{progressText(goal)}</Typography>
            </Box>
          )}
          <Typography variant="body2" color="text.secondary">
            {last ? `Logged ${formatElapsed(new Date(last.timestamp), now)}` : 'Not logged yet'}
          </Typography>
        </Box>
        <IconButton size="small" onClick={(e) => setAnchor(e.currentTarget)} aria-label={`More options for ${action.name}`} sx={{ alignSelf: 'flex-start', mr: -1 }}>
          <MoreVertIcon fontSize="small" />
        </IconButton>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mt: 'auto' }}>
        <WeekStrip logs={logs} now={now} color={color} />
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 'auto' }}>
          {goal && goal.streak > 0 && (
            <Tooltip title={`Current streak. Best: ${goal.best} ${goal.period}${goal.best === 1 ? '' : 's'}`}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <LocalFireDepartmentIcon sx={{ fontSize: 20, color: '#f0701f' }} />
                <Typography variant="body2" sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                  {goal.streak}{goal.period === 'week' ? 'w' : 'd'}
                </Typography>
              </Box>
            </Tooltip>
          )}
          <Box sx={{ position: 'relative' }}>
            {burst.key > 0 && <Burst key={burst.key} color={color} big={burst.big} />}
            <Button
              startIcon={<AddIcon />}
              onClick={log}
              aria-label={`Log ${action.name}`}
              sx={{
                minHeight: 44, px: 1.5, color: 'text.primary', bgcolor: alpha(color, palette.mode === 'dark' ? 0.24 : 0.16),
                transition: 'background-color 200ms, transform 120ms',
                '&:hover': { bgcolor: alpha(color, palette.mode === 'dark' ? 0.4 : 0.3) },
                '&:active': { transform: 'scale(0.94)' },
              }}
            >
              Log
            </Button>
          </Box>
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
