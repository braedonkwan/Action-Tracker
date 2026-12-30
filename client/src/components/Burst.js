import React from 'react';
import { Box } from '@mui/material';
import { keyframes, useTheme } from '@mui/material/styles';

const fly = keyframes`
  0% { transform: translate(-50%, -50%) scale(0.4); opacity: 1; }
  70% { opacity: 1; }
  100% { transform: translate(calc(-50% + var(--x)), calc(-50% + var(--y))) rotate(var(--r)) scale(0.9); opacity: 0; }
`;

/** A one-off burst of confetti from its parent's centre. Remount to replay. */
export default function Burst({ color, big }) {
  const { categories } = useTheme().palette.chart;
  const count = big ? 26 : 9;
  const colors = big ? [color, ...categories.slice(0, 5)] : [color];
  return (
    <Box aria-hidden sx={{ position: 'absolute', left: '50%', top: '50%', pointerEvents: 'none', zIndex: 2, '@media (prefers-reduced-motion: reduce)': { display: 'none' } }}>
      {Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * 2 * Math.PI + (i % 3) * 0.2;
        const distance = (big ? 64 : 34) + (i % 4) * (big ? 20 : 6);
        return (
          <Box
            key={i}
            component="span"
            sx={{ position: 'absolute', borderRadius: i % 2 ? '50%' : '2px', animation: `${fly} ${big ? 950 : 550}ms cubic-bezier(.1,.7,.3,1) both` }}
            style={{
              width: big ? 8 : 6,
              height: big ? 8 : 6,
              backgroundColor: colors[i % colors.length],
              '--x': `${Math.cos(angle) * distance}px`,
              '--y': `${Math.sin(angle) * distance}px`,
              '--r': `${i * 47}deg`,
            }}
          />
        );
      })}
    </Box>
  );
}
