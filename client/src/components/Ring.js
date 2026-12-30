import React from 'react';
import { Box } from '@mui/material';
import { keyframes } from '@mui/material/styles';

const fill = keyframes`from { stroke-dashoffset: 1; }`;

/** A circular progress track around its children. `value` runs from 0 to 1. */
export default function Ring({ value, size, stroke, color, track, children }) {
  const amount = Math.min(1, Math.max(0, value));
  const circle = { cx: size / 2, cy: size / 2, r: (size - stroke) / 2, fill: 'none', strokeWidth: stroke };
  return (
    <Box sx={{ position: 'relative', width: size, height: size, flexShrink: 0, display: 'grid', placeItems: 'center' }}>
      <Box component="svg" aria-hidden viewBox={`0 0 ${size} ${size}`} sx={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }}>
        <circle {...circle} stroke={track} />
        {amount > 0 && (
          <Box
            component="circle"
            {...circle}
            stroke={color}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1 1.1"
            strokeDashoffset={1 - amount}
            sx={{ transition: 'stroke-dashoffset 600ms cubic-bezier(.2,.8,.2,1)', animation: `${fill} 900ms cubic-bezier(.2,.8,.2,1)` }}
          />
        )}
      </Box>
      {children}
    </Box>
  );
}
