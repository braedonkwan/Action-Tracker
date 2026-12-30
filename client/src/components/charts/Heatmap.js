import React, { useMemo, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { format } from 'date-fns';
import { buildHeatmap, parseDayKey } from '../../utils/stats';

/** One square per day, darker (or brighter, in dark mode) for busier days. */
export default function Heatmap({ logs, weeks, now }) {
  const { chart } = useTheme().palette;
  const [picked, setPicked] = useState(null);
  const { columns, max } = useMemo(() => buildHeatmap(logs, weeks, now), [logs, weeks, now]);

  const colorOf = (count) => (count === 0 ? chart.empty : chart.ramp[Math.ceil((count / max) * chart.ramp.length) - 1]);
  const cells = columns.flat();
  const activeDays = cells.filter((cell) => cell?.count > 0).length;
  const cellAt = (event) => cells[event.target.dataset?.index];
  const pick = (event) => setPicked(cellAt(event) || null);

  // Label a column when its month differs from the one before it.
  const monthOf = (w) => format(parseDayKey(columns[w][0].date), 'MMM');
  const monthStarts = columns.map((_, w) => w > 0 && monthOf(w) !== monthOf(w - 1));

  return (
    <Box>
      <Box
        role="img"
        aria-label={`Activity calendar: something logged on ${activeDays} of the last ${cells.filter(Boolean).length} days`}
        sx={{ display: 'grid', gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))`, gap: '2px' }}
        onMouseOver={pick}
        onMouseLeave={() => setPicked(null)}
        onClick={pick}
      >
        {columns.map((_, w) => (
          <Typography key={`m${w}`} component="span" color="text.secondary" sx={{ fontSize: '0.6875rem', height: 18, overflow: 'visible', whiteSpace: 'nowrap' }}>
            {monthStarts[w] && w < weeks - 1 ? monthOf(w) : ''}
          </Typography>
        ))}
        {Array.from({ length: 7 }, (_, d) => columns.map((column, w) => (
          <Box
            key={`${w}-${d}`}
            data-index={w * 7 + d}
            sx={{ aspectRatio: '1', borderRadius: '3px', '&:hover': column[d] ? { outline: '2px solid', outlineColor: 'text.primary' } : undefined }}
            style={{ backgroundColor: column[d] ? colorOf(column[d].count) : 'transparent' }}
          />
        )))}
      </Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 1, mt: 1.5, minHeight: 24 }}>
        <Typography variant="body2" color={picked ? 'text.primary' : 'text.secondary'}>
          {picked ? `${format(parseDayKey(picked.date), 'EEE, MMM d, yyyy')}: ${picked.count} logged` : `Active on ${activeDays} ${activeDays === 1 ? 'day' : 'days'}`}
        </Typography>
        <Box aria-hidden sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Typography variant="body2" color="text.secondary">Less</Typography>
          {[chart.empty, ...chart.ramp].map((color) => <Box key={color} sx={{ width: 12, height: 12, borderRadius: '3px', bgcolor: color }} />)}
          <Typography variant="body2" color="text.secondary">More</Typography>
        </Box>
      </Box>
    </Box>
  );
}
