import React, { useState } from 'react';
import { Autocomplete, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material';
import { endOfDay, format } from 'date-fns';
import { useData } from '../context/DataContext';
import { categoryOf } from '../utils/stats';

const INPUT_FORMAT = "yyyy-MM-dd'T'HH:mm";

function LogForm({ log, action: initialAction, onClose }) {
  const { actions, addLog, updateLog } = useData();
  const initialTime = format(log ? new Date(log.timestamp) : new Date(), INPUT_FORMAT);
  const [action, setAction] = useState(initialAction || null);
  const [time, setTime] = useState(initialTime);
  const [note, setNote] = useState(log?.note || '');

  const options = actions
    .filter((a) => !a.archived || a.id === initialAction?.id)
    .sort((a, b) => categoryOf(a).localeCompare(categoryOf(b)) || a.name.localeCompare(b.name));
  const date = new Date(time);
  const latest = endOfDay(new Date());
  const timeOk = time !== '' && !Number.isNaN(date.getTime()) && date <= latest;

  const submit = (event) => {
    event.preventDefault();
    if (!action || !timeOk) return;
    // Keep the original seconds unless the time was really changed.
    const timestamp = log && time === initialTime ? log.timestamp : date.toISOString();
    const text = note.trim();
    if (log) {
      const { note: _old, ...rest } = log;
      updateLog({ ...rest, actionId: action.id, timestamp, ...(text ? { note: text } : {}) });
    } else {
      addLog(action, { timestamp, note: text });
    }
    onClose();
  };

  return (
    <Box component="form" onSubmit={submit}>
      <DialogTitle>{log ? 'Edit entry' : 'Add entry'}</DialogTitle>
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Autocomplete
          options={options}
          groupBy={categoryOf}
          getOptionLabel={(a) => a.name}
          getOptionKey={(a) => a.id}
          isOptionEqualToValue={(a, b) => a.id === b.id}
          value={action}
          onChange={(_, value) => setAction(value)}
          renderInput={(params) => <TextField {...params} label="Action" required />}
          sx={{ mt: 1 }}
        />
        <TextField
          label="When"
          type="datetime-local"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          required
          error={!timeOk}
          helperText={timeOk ? undefined : 'Choose a time today or earlier.'}
          slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: format(latest, INPUT_FORMAT) } }}
        />
        <TextField label="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} multiline maxRows={4} />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>Cancel</Button>
        <Button type="submit" variant="contained">{log ? 'Save' : 'Add entry'}</Button>
      </DialogActions>
    </Box>
  );
}

/** Add an entry (optionally for a given action), or edit an existing `log`. */
export default function LogDialog({ open, log, action, onClose }) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <LogForm log={log} action={action} onClose={onClose} />
    </Dialog>
  );
}
