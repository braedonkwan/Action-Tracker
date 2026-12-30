import React, { useEffect, useMemo, useState } from 'react';
import {
  Autocomplete, Box, Button, Card, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, ToggleButton, ToggleButtonGroup, Typography, useMediaQuery,
} from '@mui/material';
import { addDays, differenceInCalendarDays, format } from 'date-fns';
import ActionBars from '../components/charts/ActionBars';
import ColumnChart from '../components/charts/ColumnChart';
import Heatmap from '../components/charts/Heatmap';
import StackedChart from '../components/charts/StackedChart';
import StatTile from '../components/StatTile';
import { useData } from '../context/DataContext';
import useCategoryColor from '../hooks/useCategoryColor';
import useNow from '../hooks/useNow';
import { getLocalData, setLocalData } from '../utils/indexedDBUtil';
import {
  RANGE_PRESETS, buildSeries, categoryOf, categorySlots, countByAction, countByDay, countByHour, countByWeekday, formatElapsed, latestLog, logsBetween, parseDayKey, resolveRange,
} from '../utils/stats';

const FILTERS_KEY = 'visualizeFilters';
const DEFAULT_FILTERS = { actionFilters: [], range: '30', startDate: null, endDate: null };

/** Read saved filters, including those from before range presets existed. */
function restoreFilters(saved) {
  if (!saved || typeof saved !== 'object') return DEFAULT_FILTERS;
  const date = (value) => (typeof value === 'string' && value ? value : null);
  const startDate = date(saved.startDate);
  const endDate = date(saved.endDate);
  const known = RANGE_PRESETS.some((p) => p.value === saved.range);
  return {
    actionFilters: Array.isArray(saved.actionFilters) ? saved.actionFilters.map(Number).filter(Number.isFinite) : [],
    range: known ? saved.range : startDate || endDate ? 'custom' : 'all',
    startDate,
    endDate,
  };
}

const MAX_COLORS = 8;

const UNIT = {
  day: { title: 'Per day', tick: 'MMM d', full: (d) => format(d, 'EEEE, MMM d, yyyy') },
  week: { title: 'Per week', tick: 'MMM d', full: (d) => `Week of ${format(d, 'MMM d, yyyy')}` },
  month: { title: 'Per month', tick: 'MMM yyyy', full: (d) => format(d, 'MMMM yyyy') },
};

function Panel({ title, action, children, sx }) {
  return (
    <Card component="section" aria-label={title} sx={{ p: 2, minWidth: 0, ...sx }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 32, mb: 1 }}>
        <Typography variant="h2">{title}</Typography>
        {action}
      </Box>
      {children}
    </Card>
  );
}

function changeText(current, previous, days) {
  if (current === previous) return `Same as the previous ${days} days`;
  const diff = Math.abs(current - previous);
  return `${diff} ${current > previous ? 'more' : 'fewer'} than the previous ${days} days`;
}

export default function InsightsPage() {
  const { actions, logs } = useData();
  const now = useNow();
  const colorOf = useCategoryColor();
  const wide = useMediaQuery((theme) => theme.breakpoints.up('md'));
  const [filters, setFilters] = useState(null);
  const [asTable, setAsTable] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getLocalData(FILTERS_KEY).catch(() => null).then((saved) => { if (!cancelled) setFilters(restoreFilters(saved)); });
    return () => { cancelled = true; };
  }, []);

  const update = (patch) => {
    const next = { ...filters, ...patch };
    setFilters(next);
    setLocalData(FILTERS_KEY, next).catch(() => {}); // only a convenience; safe to lose
  };

  const options = useMemo(
    () => [...actions].sort((a, b) => categoryOf(a).localeCompare(categoryOf(b)) || a.name.localeCompare(b.name)),
    [actions]
  );

  const view = useMemo(() => {
    if (!filters) return null;
    const selected = actions.filter((a) => filters.actionFilters.includes(a.id));
    const shownActions = selected.length ? selected : actions;
    const ids = new Set(shownActions.map((a) => a.id));
    const matching = logs.filter((log) => ids.has(log.actionId));
    const { start, end } = resolveRange(filters, matching, now);
    const inRange = logsBetween(matching, start, end);
    const days = Math.max(1, differenceInCalendarDays(end, start));
    const byId = new Map(actions.map((a) => [a.id, a]));
    const slots = categorySlots(actions);
    const groupOf = (log) => {
      const category = categoryOf(byId.get(log.actionId));
      return slots.get(category) < MAX_COLORS ? category : 'Other categories';
    };
    const present = new Set(inRange.map(groupOf));
    const isPreset = !['all', 'custom'].includes(filters.range);
    return {
      selected,
      matching,
      inRange,
      days,
      previous: isPreset ? logsBetween(matching, addDays(start, -days), start).length : null,
      activeDays: countByDay(inRange).size,
      last: latestLog(inRange),
      series: buildSeries(inRange, start, end, groupOf),
      groups: [...[...slots.keys()].slice(0, MAX_COLORS), 'Other categories'].filter((name) => present.has(name)),
      byAction: countByAction(inRange, shownActions),
      byWeekday: countByWeekday(inRange),
      byHour: countByHour(inRange),
    };
  }, [actions, logs, filters, now]);

  if (!view) return null;

  if (logs.length === 0) {
    return (
      <>
        <Typography variant="h1" sx={{ mb: 2.5 }}>Insights</Typography>
        <Card sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary">Log a few actions and your patterns will show up here.</Typography>
        </Card>
      </>
    );
  }

  const { inRange, series, days, last } = view;
  const groups = view.groups.map((name) => ({ name, color: colorOf(name) }));
  const unit = UNIT[series.unit];
  const average = inRange.length / days;

  return (
    <>
      <Typography variant="h1" sx={{ mb: 2.5 }}>Insights</Typography>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 1.5, mb: 2.5 }}>
        <ToggleButtonGroup
          exclusive
          size="small"
          value={filters.range}
          onChange={(_, range) => range && update({ range })}
          aria-label="Time range"
          sx={{ width: { xs: '100%', sm: 'auto' }, '& .MuiToggleButton-root': { flex: { xs: 1, sm: 'none' }, px: { xs: 0.5, sm: 1.5 }, height: 40, lineHeight: 1.2, whiteSpace: { sm: 'nowrap' } } }}
        >
          {RANGE_PRESETS.map(({ value, label }) => <ToggleButton key={value} value={value}>{label}</ToggleButton>)}
        </ToggleButtonGroup>
        <Autocomplete
          multiple
          size="small"
          limitTags={2}
          disableCloseOnSelect
          options={options}
          groupBy={categoryOf}
          getOptionLabel={(a) => a.name}
          getOptionKey={(a) => a.id}
          value={view.selected}
          onChange={(_, value) => update({ actionFilters: value.map((a) => a.id) })}
          renderInput={(params) => <TextField {...params} label="Actions" placeholder={view.selected.length ? undefined : 'All actions'} slotProps={{ inputLabel: { ...params.InputLabelProps, shrink: true } }} />}
          sx={{ flex: '1 1 240px' }}
        />
        {filters.range === 'custom' && (
          <Box sx={{ display: 'flex', gap: 1.5, width: { xs: '100%', sm: 'auto' } }}>
            <TextField label="From" type="date" value={filters.startDate || ''} onChange={(e) => update({ startDate: e.target.value || null })} slotProps={{ inputLabel: { shrink: true } }} sx={{ flex: 1 }} />
            <TextField
              label="Until"
              type="date"
              value={filters.endDate || ''}
              onChange={(e) => update({ endDate: e.target.value || null })}
              helperText="This day is not included"
              slotProps={{ inputLabel: { shrink: true } }}
              sx={{ flex: 1 }}
            />
          </Box>
        )}
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 1.5, mb: 1.5 }}>
        <StatTile label="Total logged" value={inRange.length.toLocaleString()} detail={view.previous === null ? undefined : changeText(inRange.length, view.previous, days)} />
        <StatTile label="Daily average" value={average.toFixed(average > 0 && average < 1 ? 2 : 1)} />
        <StatTile label="Active days" value={`${view.activeDays} of ${days}`} />
        <StatTile label="Last logged" value={last ? formatElapsed(new Date(last.timestamp), now).replace(' ago', '') : 'None'} detail={last && now - new Date(last.timestamp) >= 60000 ? 'ago' : undefined} />
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' }, gap: 1.5 }}>
        <Panel
          title={unit.title}
          action={<Button size="small" onClick={() => setAsTable((v) => !v)}>{asTable ? 'Show chart' : 'Show table'}</Button>}
          sx={{ gridColumn: '1 / -1' }}
        >
          {asTable ? (
            <TableContainer sx={{ maxHeight: 280 }}>
              <Table size="small" stickyHeader>
                <TableHead><TableRow><TableCell>Date</TableCell><TableCell align="right">Logged</TableCell>{groups.length > 1 && groups.map(({ name }) => <TableCell key={name} align="right">{name}</TableCell>)}</TableRow></TableHead>
                <TableBody>
                  {[...series.data].reverse().map((row) => (
                    <TableRow key={row.date}>
                      <TableCell>{unit.full(parseDayKey(row.date))}</TableCell>
                      <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>{row.count}</TableCell>
                      {groups.length > 1 && groups.map(({ name }) => (
                        <TableCell key={name} align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>{row.groups[name] || 0}</TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <StackedChart
              data={series.data}
              groups={groups}
              tickFormatter={(key) => format(parseDayKey(key), unit.tick)}
              title={(row) => unit.full(parseDayKey(row.date))}
              label={`${unit.title}: ${inRange.length} logged in total`}
            />
          )}
        </Panel>

        <Panel title={wide ? 'Last 12 months' : 'Last 6 months'} sx={{ gridColumn: '1 / -1' }}>
          <Heatmap logs={view.matching} weeks={wide ? 53 : 26} now={now} />
        </Panel>

        <Panel title="By action" sx={{ gridRow: { md: 'span 2' } }}>
          {view.byAction.length ? <ActionBars rows={view.byAction} colorOf={colorOf} /> : <Typography color="text.secondary">Nothing logged in this range.</Typography>}
        </Panel>
        <Panel title="By day of the week">
          <ColumnChart data={view.byWeekday} interval={0} label="Entries by day of the week" />
        </Panel>
        <Panel title="By time of day">
          <ColumnChart data={view.byHour} interval={5} label="Entries by hour of the day" />
        </Panel>
      </Box>
    </>
  );
}
