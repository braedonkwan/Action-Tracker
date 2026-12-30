import React from 'react';
import { Box, Typography } from '@mui/material';
import { keyframes } from '@mui/material/styles';
import { format } from 'date-fns';
import { greetingAt, skyAt } from '../utils/stats';
import Ring from './Ring';

const SCENES = {
  dawn: { sky: 'linear-gradient(165deg, #26336f 0%, #7d4a8c 42%, #ee8469 78%, #ffca8c 100%)', back: '#5a3a74', front: '#2a2350' },
  day: { sky: 'linear-gradient(165deg, #0d489c 0%, #1f74c8 45%, #63b4ec 78%, #b5e2fa 100%)', back: '#2a78b8', front: '#0c3a70' },
  dusk: { sky: 'linear-gradient(165deg, #1b1d50 0%, #63367f 42%, #dc6069 76%, #ffb36b 100%)', back: '#5b2f6b', front: '#23173f' },
  night: { sky: 'linear-gradient(165deg, #060a1d 0%, #131f4c 55%, #2f4390 100%)', back: '#16235a', front: '#0b1230' },
};

const SUN = { disc: 'radial-gradient(circle at 38% 32%, #fff8dc, #ffd766 60%, #ffbf3f)', glow: '255, 214, 110' };
const MOON = { disc: 'radial-gradient(circle at 38% 32%, #ffffff, #dfe7fb 60%, #b9c7ec)', glow: '190, 208, 255' };

// Scattered, but the same on every render.
const scatter = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const STARS = Array.from({ length: 40 }, (_, i) => ({ left: scatter(i + 1) * 100, top: scatter(i + 101) * 64, size: 1 + scatter(i + 201) * 1.6, delay: scatter(i + 301) * 4 }));

const twinkle = keyframes`50% { opacity: 0.25; }`;
const drift = keyframes`from { transform: translateX(-24px); } to { transform: translateX(24px); }`;
const spin = keyframes`to { transform: rotate(1turn); }`;
const rise = keyframes`from { transform: translateY(36px); opacity: 0; }`;

function Cloud({ sx }) {
  return (
    <Box
      sx={{
        position: 'absolute', width: 150, height: 34, borderRadius: 99, bgcolor: '#fff', opacity: 0.3, filter: 'blur(4px)',
        animation: `${drift} 16s ease-in-out infinite alternate`,
        '&::before': { content: '""', position: 'absolute', left: 30, top: -24, width: 58, height: 58, borderRadius: '50%', bgcolor: 'inherit' },
        '&::after': { content: '""', position: 'absolute', left: 74, top: -12, width: 42, height: 42, borderRadius: '50%', bgcolor: 'inherit' },
        ...sx,
      }}
    />
  );
}

/** The Today header: a sky for the time of day whose sun or moon shows progress. */
export default function SkyHero({ now, progress, stats }) {
  const time = skyAt(now);
  const scene = SCENES[time];
  const body = time === 'night' ? MOON : SUN;
  const done = progress && progress.total > 0 && progress.met === progress.total;

  return (
    <Box
      component="header"
      sx={{ position: 'relative', overflow: 'hidden', borderRadius: { xs: '24px', md: '32px' }, color: '#fff', background: scene.sky, mb: 3, isolation: 'isolate' }}
    >
      <Box aria-hidden sx={{ position: 'absolute', inset: 0, zIndex: -1 }}>
        {(time === 'night' || time === 'dusk') && STARS.slice(0, time === 'night' ? 40 : 16).map((star, i) => (
          <Box
            key={i}
            sx={{ position: 'absolute', borderRadius: '50%', bgcolor: '#fff', opacity: 0.85, animation: `${twinkle} 4s ease-in-out infinite` }}
            style={{ left: `${star.left}%`, top: `${star.top}%`, width: star.size, height: star.size, animationDelay: `${star.delay}s` }}
          />
        ))}
        {(time === 'day' || time === 'dawn') && (
          <>
            <Cloud sx={{ right: '36%', top: 62, display: { xs: 'none', sm: 'block' } }} />
            <Cloud sx={{ right: '2%', top: { xs: 32, md: 150 }, scale: '0.7', animationDuration: '22s' }} />
          </>
        )}
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, px: { xs: 2.5, md: 5 }, pt: { xs: 3, md: 4.5 }, pb: { xs: 1, md: 0 } }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontWeight: 600 }}>{format(now, 'EEEE, MMM d')}</Typography>
          <Typography variant="h1" sx={{ fontSize: { xs: '2rem', sm: '2.75rem', md: '3.5rem' }, mt: 0.5 }}>{greetingAt(now)}</Typography>
          {done && <Typography sx={{ fontWeight: 600, mt: 1 }}>Every goal is on track.</Typography>}
        </Box>
        <Box sx={{ position: 'relative', flexShrink: 0, width: { xs: 118, md: 148 }, height: { xs: 118, md: 148 }, mr: { md: 5 }, display: 'grid', gridTemplate: '100% / 100%', placeItems: 'center' }}>
          {/* Light sits at z-index -1 so that the hills, drawn later, cover it. */}
          {done && (
            <Box
              aria-hidden
              sx={{
                position: 'absolute', inset: -100, zIndex: -1, borderRadius: '50%', animation: `${spin} 80s linear infinite`,
                background: `repeating-conic-gradient(rgba(${body.glow}, 0.34) 0deg 9deg, transparent 9deg 24deg)`,
                maskImage: 'radial-gradient(circle, #000 35%, transparent 70%)',
              }}
            />
          )}
          <Box aria-hidden sx={{ position: 'absolute', inset: 4, zIndex: -1, borderRadius: '50%', boxShadow: `0 0 ${done ? 110 : 70}px 6px rgba(${body.glow}, ${done ? 0.75 : 0.45})` }} />
          <Box sx={{ scale: { xs: '0.8', md: '1' }, animation: `${rise} 900ms cubic-bezier(.2,.8,.2,1)` }}>
            <Ring value={progress?.total ? progress.met / progress.total : 0} size={148} stroke={9} color="#fff" track={progress?.total ? 'rgba(255,255,255,0.28)' : 'transparent'}>
              <Box
                role={progress?.total ? 'img' : undefined}
                aria-label={progress?.total ? `${progress.met} of ${progress.total} goals on track` : undefined}
                sx={{ width: 116, height: 116, borderRadius: '50%', background: body.disc, color: '#3a2a05', display: 'grid', placeContent: 'center', textAlign: 'center', ...(time === 'night' && { color: '#18224a' }) }}
              >
                {progress?.total > 0 && (
                  <>
                    <Typography variant="figure" component="span" sx={{ fontSize: '2.125rem', lineHeight: 1 }}>{progress.met}/{progress.total}</Typography>
                    <Typography component="span" sx={{ fontSize: '0.875rem', fontWeight: 650 }}>goals</Typography>
                  </>
                )}
              </Box>
            </Ring>
          </Box>
        </Box>
      </Box>

      <Box component="svg" aria-hidden viewBox="0 0 1200 110" preserveAspectRatio="none" sx={{ display: 'block', width: '100%', height: { xs: 52, md: 84 }, mt: { xs: 0, md: -2.5 }, mb: '-1px', position: 'relative', zIndex: -1 }}>
        <path d="M0 74C150 20 300 18 470 58S800 92 930 44s200-30 270-8v74H0z" fill={scene.back} />
        <path d="M0 96C180 52 330 108 540 92S880 48 1200 88v22H0z" fill={scene.front} />
      </Box>
      <Box sx={{ bgcolor: scene.front, px: { xs: 2.5, md: 5 }, pt: 0.5, pb: { xs: 2.5, md: 3 }, minHeight: 28 }}>
        {stats && (
          <Box component="dl" sx={{ m: 0, display: 'grid', gridTemplateColumns: { xs: 'repeat(3, auto)', sm: 'repeat(3, 1fr)' }, justifyContent: { xs: 'space-between', sm: 'normal' }, columnGap: { xs: 1.5, md: 4 } }}>
            {stats.map(({ label, value, detail }) => (
              <Box key={label} sx={{ display: 'flex', flexDirection: 'column-reverse', justifyContent: 'flex-end', minWidth: 0 }}>
                <Typography component="dt" variant="body2" sx={{ color: 'rgba(255,255,255,0.8)' }}>{label}</Typography>
                <Typography component="dd" variant="figure" sx={{ m: 0, whiteSpace: { xs: 'nowrap', md: 'normal' }, fontSize: { xs: '1.5rem', md: '1.875rem' } }}>
                  {value}
                  {detail && <Typography component="span" variant="body2" sx={{ ml: 1, color: 'rgba(255,255,255,0.8)', display: { xs: 'none', md: 'inline' } }}>{detail}</Typography>}
                </Typography>
              </Box>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
}
