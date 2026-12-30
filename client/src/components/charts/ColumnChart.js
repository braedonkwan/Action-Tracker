import React from 'react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Box, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { label, count } = payload[0].payload;
  return (
    <Box sx={{ bgcolor: 'background.paper', border: 1, borderColor: 'divider', borderRadius: 1, px: 1.5, py: 1, boxShadow: 6 }}>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography variant="body2" sx={{ fontWeight: 700 }}>{count} logged</Typography>
    </Box>
  );
}

/** Single-series columns with the busiest one emphasised. Rows are { label, count }. */
export default function ColumnChart({ data, height = 180, interval, label }) {
  const { palette } = useTheme();
  const tick = { fill: palette.text.secondary, fontSize: 12 };
  const max = Math.max(...data.map((row) => row.count));
  return (
    <Box role="img" aria-label={label}>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: -24 }} accessibilityLayer={false}>
          <CartesianGrid vertical={false} stroke={palette.chart.grid} />
          <XAxis dataKey="label" interval={interval} tick={tick} tickLine={false} axisLine={{ stroke: palette.chart.axis }} />
          <YAxis allowDecimals={false} tick={tick} tickLine={false} axisLine={false} />
          <Tooltip cursor={{ fill: palette.action.hover }} content={<ChartTooltip />} />
          <Bar dataKey="count" maxBarSize={24} radius={[5, 5, 0, 0]} isAnimationActive={false}>
            {data.map((row) => <Cell key={row.label} fill={row.count === max ? palette.chart.series : palette.chart.muted} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Box>
  );
}
