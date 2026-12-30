import React, { useRef, useState } from 'react';
import {
  Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, ToggleButton, ToggleButtonGroup, Typography,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import UploadIcon from '@mui/icons-material/Upload';
import { useData } from '../context/DataContext';
import { downloadFile, parseBackup, toBackup, toCsv } from '../utils/data';
import { dayKey } from '../utils/stats';

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export default function SettingsDialog({ open, onClose, mode, setMode }) {
  const { actions, logs, importData } = useData();
  const fileInput = useRef(null);
  const [backup, setBackup] = useState(null);
  const [error, setError] = useState('');

  const close = () => { onClose(); setBackup(null); setError(''); };
  const hasData = actions.length + logs.length > 0;

  const readFile = async (event) => {
    const file = event.target.files[0];
    event.target.value = ''; // so the same file can be chosen again
    if (!file) return;
    setBackup(null);
    setError('');
    try {
      setBackup(parseBackup(await file.text()));
    } catch (e) {
      setError(e.message);
    }
  };

  const restore = (how) => {
    const { skipped, ...data } = backup;
    importData(data, how);
    close();
  };

  return (
    <Dialog open={open} onClose={close} fullWidth maxWidth="xs">
      <DialogTitle>Settings</DialogTitle>
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Box>
          <Typography variant="h3" component="h3" id="appearance-label" sx={{ mb: 1 }}>Appearance</Typography>
          <ToggleButtonGroup exclusive fullWidth size="small" value={mode} onChange={(_, value) => value && setMode(value)} aria-labelledby="appearance-label">
            <ToggleButton value="system">System</ToggleButton>
            <ToggleButton value="light">Light</ToggleButton>
            <ToggleButton value="dark">Dark</ToggleButton>
          </ToggleButtonGroup>
        </Box>

        <Box>
          <Typography variant="h3" component="h3" gutterBottom>Your data</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            Your data is stored only in this browser. Download a backup to keep it safe or move it to another device.
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            <Button
              variant="outlined"
              startIcon={<DownloadIcon />}
              disabled={!hasData}
              onClick={() => downloadFile(`action-tracker-${dayKey(new Date())}.json`, toBackup({ actions, logs }), 'application/json')}
            >
              Download backup
            </Button>
            <Button variant="outlined" startIcon={<UploadIcon />} onClick={() => fileInput.current.click()}>Restore backup</Button>
            <Button
              startIcon={<DownloadIcon />}
              disabled={logs.length === 0}
              // The leading byte order mark makes Excel read the file as UTF-8.
              onClick={() => downloadFile(`action-tracker-${dayKey(new Date())}.csv`, `\uFEFF${toCsv({ actions, logs })}`, 'text/csv')}
            >
              Export CSV
            </Button>
          </Box>
          <input ref={fileInput} type="file" accept=".json,application/json" hidden onChange={readFile} data-testid="backup-file" />

          {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
          {backup && (
            <Alert severity="info" icon={false} sx={{ mt: 2 }}>
              This backup has {plural(backup.actions.length, 'action', 'actions')} and {plural(backup.logs.length, 'entry', 'entries')}.
              {backup.skipped > 0 && ` ${plural(backup.skipped, 'item', 'items')} could not be read and will be skipped.`}
              {hasData && ' Merge adds what is missing here. Replace swaps out everything on this device.'}
              <Box sx={{ display: 'flex', gap: 1, mt: 1.5 }}>
                {hasData && <Button size="small" variant="contained" onClick={() => restore('merge')}>Merge</Button>}
                <Button size="small" variant={hasData ? 'outlined' : 'contained'} onClick={() => restore('replace')}>
                  {hasData ? 'Replace' : 'Restore'}
                </Button>
              </Box>
            </Alert>
          )}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}><Button onClick={close}>Done</Button></DialogActions>
    </Dialog>
  );
}
