import React, { useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import ActionIcon from '../ActionIcon';

const COLLAPSED = 8;

/** Ranked horizontal bars with the exact count at the end of each. */
export default function ActionBars({ rows, colorOf }) {
  const [all, setAll] = useState(false);
  const max = rows[0]?.count || 1;
  const total = rows.reduce((sum, row) => sum + row.count, 0);
  return (
    <>
      <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        {(all ? rows : rows.slice(0, COLLAPSED)).map((row) => (
          <Box component="li" key={row.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }} title={`${row.category}: ${Math.round((row.count / total) * 100)}% of entries shown`}>
            <ActionIcon icon={row.icon} color={colorOf(row.category)} size={36} />
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              <Typography variant="body2" sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{row.name}</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ flexGrow: 1 }}>
                  <Box sx={{ height: 12, minWidth: 6, borderRadius: '0 5px 5px 0', transition: 'width 500ms cubic-bezier(.2,.8,.2,1)' }} style={{ width: `${(row.count / max) * 100}%`, backgroundColor: colorOf(row.category) }} />
                </Box>
                <Typography variant="body2" sx={{ fontWeight: 700, minWidth: 28, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{row.count}</Typography>
              </Box>
            </Box>
          </Box>
        ))}
      </Box>
      {rows.length > COLLAPSED && (
        <Button size="small" onClick={() => setAll((v) => !v)} sx={{ mt: 1 }}>{all ? 'Show fewer' : `Show all ${rows.length}`}</Button>
      )}
    </>
  );
}
