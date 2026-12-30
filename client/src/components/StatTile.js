import React from 'react';
import { Card, Typography } from '@mui/material';

export default function StatTile({ label, value, detail }) {
  return (
    <Card sx={{ p: 2, minWidth: 0 }}>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography component="p" sx={{ fontSize: '1.625rem', fontWeight: 650, lineHeight: 1.3, overflowWrap: 'anywhere' }}>{value}</Typography>
      {detail && <Typography variant="body2" color="text.secondary">{detail}</Typography>}
    </Card>
  );
}
