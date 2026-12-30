import React from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Box, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';

const GAP = 2;

/** One part of a column: rounded only at the column's top, with a gap above others. */
function Segment({ x, y, width, height, fill, payload, group, groups }) {
  if (!height || height <= 0) return null;
  const top = groups.filter(({ name }) => payload.groups[name]).pop()?.name === group;
  const inset = top || height <= GAP * 2 ? 0 : GAP;
  const h = height - inset;
  const r = top ? Math.min(5, width / 2, h) : 0;
  const y0 = y + inset;
  return <path fill={fill} d={`M${x} ${y0 + h}V${y0 + r}Q${x} ${y0} ${x + r} ${y0}H${x + width - r}Q${x + width} ${y0} ${x + width} ${y0 + r}V${y0 + h}Z`} />;
}

function Dot({ color }) {
  return <Box component="span" sx={{ width: 10, height: 10, borderRadius: '50%', flexShrink: 0 }} style={{ backgroundColor: color }} />;
}

function StackTooltip({ active, payload, groups, title }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <Box sx={{ bgcolor: 'background.paper', border: 1, borderColor: 'divider', borderRadius: 1, px: 1.5, py: 1, boxShadow: 6 }}>
      <Typography variant="body2" color="text.secondary">{title(row)}</Typography>
      <Typography variant="body2" sx={{ fontWeight: 700 }}>{row.count} logged</Typography>
      {groups.length > 1 && [...groups].reverse().filter(({ name }) => row.groups[name]).map(({ name, color }) => (
        <Typography key={name} variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <Dot color={color} />{name}<Box component="span" sx={{ ml: 'auto', pl: 2, fontVariantNumeric: 'tabular-nums' }}>{row.groups[name]}</Box>
        </Typography>
      ))}
    </Box>
  );
}

/** Columns over time, split by category. `groups` is [{ name, color }] in stacking order. */
export default function StackedChart({ data, groups, tickFormatter, title, label, height = 300 }) {
  const { palette } = useTheme();
  const tick = { fill: palette.text.secondary, fontSize: 12 };
  return (
    <>
      <Box role="img" aria-label={label}>
        <ResponsiveContainer width="100%" height={height}>
          <BarChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: -24 }} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke={palette.chart.grid} />
            <XAxis dataKey="date" tickFormatter={tickFormatter} minTickGap={16} tick={tick} tickLine={false} axisLine={{ stroke: palette.chart.axis }} />
            <YAxis allowDecimals={false} tick={tick} tickLine={false} axisLine={false} />
            <Tooltip cursor={{ fill: palette.action.hover }} content={<StackTooltip groups={groups} title={title} />} />
            {groups.map(({ name, color }) => (
              <Bar
                key={name}
                name={name}
                stackId="all"
                dataKey={(row) => row.groups[name] || 0}
                fill={color}
                maxBarSize={24}
                shape={<Segment group={name} groups={groups} />}
                isAnimationActive={false}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </Box>
      {groups.length > 1 && (
        <Box component="ul" aria-label="Categories" sx={{ listStyle: 'none', m: 0, mt: 1, p: 0, display: 'flex', flexWrap: 'wrap', columnGap: 2, rowGap: 0.5 }}>
          {groups.map(({ name, color }) => (
            <Typography key={name} component="li" variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}><Dot color={color} />{name}</Typography>
          ))}
        </Box>
      )}
    </>
  );
}
