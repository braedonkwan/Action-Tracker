import React from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Box, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';

function ChartTooltip({ active, payload, title }) {
  if (!active || !payload?.length) return null;
  const { count } = payload[0].payload;
  return (
    <Box sx={{ bgcolor: 'background.paper', border: 1, borderColor: 'divider', borderRadius: 2, px: 1.5, py: 1, boxShadow: 3 }}>
      <Typography variant="body2" color="text.secondary">{title(payload[0].payload)}</Typography>
      <Typography variant="body2" sx={{ fontWeight: 600 }}>{count} logged</Typography>
    </Box>
  );
}

/** Single-series columns. `data` rows are { [xKey], count }. */
export default function ColumnChart({ data, xKey, height = 220, tickFormatter, interval, title, label }) {
  const { palette } = useTheme();
  const tick = { fill: palette.text.secondary, fontSize: 12 };
  return (
    <Box role="img" aria-label={label}>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: -24 }} accessibilityLayer={false}>
          <CartesianGrid vertical={false} stroke={palette.chart.grid} />
          <XAxis dataKey={xKey} tickFormatter={tickFormatter} interval={interval} minTickGap={16} tick={tick} tickLine={false} axisLine={{ stroke: palette.chart.axis }} />
          <YAxis allowDecimals={false} tick={tick} tickLine={false} axisLine={false} />
          <Tooltip cursor={{ fill: palette.action.hover }} content={<ChartTooltip title={title} />} />
          <Bar dataKey="count" fill={palette.chart.series} maxBarSize={24} radius={[4, 4, 0, 0]} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </Box>
  );
}
