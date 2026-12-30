import React, { useMemo, useState } from 'react';
import { Box, Button, Card, IconButton, InputAdornment, List, ListItem, ListItemText, MenuItem, TextField, Tooltip, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import SearchIcon from '@mui/icons-material/Search';
import { format, isToday, isYesterday } from 'date-fns';
import ActionIcon from '../components/ActionIcon';
import LogDialog from '../components/LogDialog';
import { useData } from '../context/DataContext';
import useCategoryColor from '../hooks/useCategoryColor';
import { iconOf } from '../utils/icons';
import { categoryOf, dayKey, parseDayKey } from '../utils/stats';

const DAYS_PER_PAGE = 30;

function dayTitle(key) {
  const date = parseDayKey(key);
  if (isToday(date)) return 'Today';
  if (isYesterday(date)) return 'Yesterday';
  return format(date, 'EEEE, MMMM d, yyyy');
}

export default function HistoryPage() {
  const { actions, logs, deleteLog } = useData();
  const colorOf = useCategoryColor();
  const [search, setSearch] = useState('');
  const [month, setMonth] = useState('all'); // 'all', 'yyyy' or 'yyyy-MM'
  const [visibleDays, setVisibleDays] = useState(DAYS_PER_PAGE);
  const [dialog, setDialog] = useState({ open: false, log: null, action: null });

  const entries = useMemo(() => {
    const byId = new Map(actions.map((a) => [a.id, a]));
    return logs
      .map((log) => {
        const action = byId.get(log.actionId);
        const date = new Date(log.timestamp);
        return { log, action, date, day: dayKey(date), name: action?.name || 'Deleted action', category: action ? categoryOf(action) : '' };
      })
      .sort((a, b) => b.date - a.date);
  }, [actions, logs]);

  const periods = useMemo(() => {
    const years = new Map();
    entries.forEach(({ day }) => {
      const year = day.slice(0, 4);
      if (!years.has(year)) years.set(year, new Set());
      years.get(year).add(day.slice(0, 7));
    });
    return Array.from(years, ([year, months]) => ({ year, months: [...months] }));
  }, [entries]);

  // Deleting the last entry of a month removes that choice.
  const period = periods.some((p) => p.year === month || p.months.includes(month)) ? month : 'all';

  const days = useMemo(() => {
    const text = search.trim().toLowerCase();
    const map = new Map();
    entries.forEach((entry) => {
      if (period !== 'all' && !entry.day.startsWith(period)) return;
      if (text && ![entry.name, entry.category, entry.log.note || ''].some((s) => s.toLowerCase().includes(text))) return;
      if (!map.has(entry.day)) map.set(entry.day, []);
      map.get(entry.day).push(entry);
    });
    return Array.from(map);
  }, [entries, period, search]);

  const total = days.reduce((sum, [, list]) => sum + list.length, 0);
  const filtering = period !== 'all' || search.trim() !== '';

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 2.5 }}>
        <Typography variant="h1">History</Typography>
        <Button
          variant="outlined"
          startIcon={<AddIcon />}
          disabled={!actions.some((a) => !a.archived)}
          onClick={() => setDialog({ open: true, log: null, action: null })}
        >
          Add entry
        </Button>
      </Box>

      {logs.length > 0 && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mb: 1.5 }}>
          <TextField
            type="search"
            placeholder="Search history"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setVisibleDays(DAYS_PER_PAGE); }}
            slotProps={{
              htmlInput: { 'aria-label': 'Search history' },
              input: { startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> },
            }}
            sx={{ flex: '1 1 260px' }}
          />
          <TextField
            select
            label="Period"
            value={period}
            onChange={(e) => { setMonth(e.target.value); setVisibleDays(DAYS_PER_PAGE); }}
            sx={{ flex: '0 1 200px', minWidth: 170 }}
          >
            <MenuItem value="all">All time</MenuItem>
            {periods.flatMap(({ year, months }) => [
              <MenuItem key={year} value={year}>All of {year}</MenuItem>,
              ...months.map((m) => (
                <MenuItem key={m} value={m} sx={{ pl: 4 }}>{format(parseDayKey(`${m}-01`), 'MMMM yyyy')}</MenuItem>
              )),
            ])}
          </TextField>
        </Box>
      )}

      {filtering && total > 0 && (
        <Typography variant="body2" color="text.secondary" role="status" sx={{ mb: 1.5 }}>
          {total} {total === 1 ? 'entry' : 'entries'}
        </Typography>
      )}

      {total === 0 && (
        <Card sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary">
            {logs.length === 0 ? 'Entries you log will show up here.' : 'No entries match. Try another search or period.'}
          </Typography>
        </Card>
      )}

      {days.slice(0, visibleDays).map(([key, list]) => (
        <Box component="section" key={key} sx={{ mb: 2.5 }}>
          <Typography variant="h3" component="h2" sx={{ mb: 1 }}>{dayTitle(key)}</Typography>
          <Card>
            <List disablePadding>
              {list.map(({ log, action, date, name, category }, index) => (
                <ListItem
                  key={log.id}
                  divider={index < list.length - 1}
                  secondaryAction={(
                    <>
                      <Tooltip title="Edit">
                        <IconButton onClick={() => setDialog({ open: true, log, action })} aria-label={`Edit ${name} at ${format(date, 'p')}`}>
                          <EditOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton edge="end" onClick={() => deleteLog(log)} aria-label={`Delete ${name} at ${format(date, 'p')}`}>
                          <DeleteOutlineIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </>
                  )}
                  sx={{ pr: 12, gap: 1.5 }}
                >
                  <ActionIcon icon={iconOf(action)} color={colorOf(category)} />
                  <ListItemText
                    primary={name}
                    primaryTypographyProps={{ fontWeight: 600 }}
                    secondary={(
                      <>
                        {[format(date, 'p'), category].filter(Boolean).join(' · ')}
                        {log.note && <Box component="span" sx={{ display: 'block', color: 'text.primary', whiteSpace: 'pre-line' }}>{log.note}</Box>}
                      </>
                    )}
                    sx={{ overflowWrap: 'anywhere' }}
                  />
                </ListItem>
              ))}
            </List>
          </Card>
        </Box>
      ))}

      {days.length > visibleDays && (
        <Button fullWidth onClick={() => setVisibleDays((n) => n + DAYS_PER_PAGE)}>Show older entries</Button>
      )}

      <LogDialog {...dialog} onClose={() => setDialog((d) => ({ ...d, open: false }))} />
    </>
  );
}
