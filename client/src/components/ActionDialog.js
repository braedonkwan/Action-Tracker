import React, { useState } from 'react';
import {
  Autocomplete, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, TextField, ToggleButton, ToggleButtonGroup, Typography,
} from '@mui/material';
import { useData } from '../context/DataContext';
import { newId } from '../utils/data';

const KINDS = [
  { value: 'track', label: 'Just track' },
  { value: 'build', label: 'Do more' },
  { value: 'break', label: 'Do less' },
];

const HINTS = {
  track: 'Count it, with no goal.',
  build: 'Set a minimum. Your streak grows each time you reach it.',
  break: 'Set a limit, or 0 to avoid it completely. Your streak grows while you stay within it.',
};

function ActionForm({ action, onClose }) {
  const { actions, saveAction, notify } = useData();
  const [name, setName] = useState(action?.name || '');
  const [category, setCategory] = useState(action?.category || '');
  const [kind, setKind] = useState(action?.kind || 'track');
  const [target, setTarget] = useState(String(action?.target ?? 1));
  const [period, setPeriod] = useState(action?.period || 'day');

  const categories = [...new Set(actions.map((a) => a.category).filter(Boolean))];
  const min = kind === 'build' ? 1 : 0;
  const targetNumber = Number(target);
  const targetOk = kind === 'track' || (target !== '' && Number.isInteger(targetNumber) && targetNumber >= min);
  const duplicate = actions.some((a) => (
    a.id !== action?.id
    && a.name.toLowerCase() === name.trim().toLowerCase()
    && a.category.toLowerCase() === category.trim().toLowerCase()
  ));

  const changeKind = (_, next) => {
    if (!next) return;
    setKind(next);
    if (next !== action?.kind) setTarget(next === 'break' ? '0' : '1');
    else setTarget(String(action.target));
  };

  const submit = (event) => {
    event.preventDefault();
    if (!name.trim() || !category.trim() || !targetOk || duplicate) return;
    saveAction({
      id: action?.id ?? newId(),
      name: name.trim(),
      category: category.trim(),
      ...(kind === 'track' ? {} : { kind, target: targetNumber, period }),
      ...(action?.archived ? { archived: true } : {}),
    });
    notify(action ? `Saved ${name.trim()}` : `Added ${name.trim()}`);
    onClose();
  };

  return (
    <Box component="form" onSubmit={submit}>
      <DialogTitle>{action ? 'Edit action' : 'New action'}</DialogTitle>
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <TextField
          label="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
          required
          autoComplete="off"
          error={duplicate}
          helperText={duplicate ? 'This category already has an action with that name.' : undefined}
          sx={{ mt: 1 }}
        />
        <Autocomplete
          freeSolo
          options={categories}
          inputValue={category}
          onInputChange={(_, value) => setCategory(value)}
          renderInput={(params) => <TextField {...params} label="Category" required />}
        />
        <Box>
          <Typography variant="h3" component="p" id="goal-label" sx={{ mb: 1 }}>Goal</Typography>
          <ToggleButtonGroup exclusive fullWidth size="small" value={kind} onChange={changeKind} aria-labelledby="goal-label">
            {KINDS.map(({ value, label }) => <ToggleButton key={value} value={value}>{label}</ToggleButton>)}
          </ToggleButtonGroup>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>{HINTS[kind]}</Typography>
        </Box>
        {kind !== 'track' && (
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              label={kind === 'build' ? 'At least' : 'At most'}
              type="number"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              error={!targetOk}
              helperText={targetOk ? undefined : `Enter a whole number, ${min} or more.`}
              slotProps={{ htmlInput: { min, step: 1, inputMode: 'numeric' } }}
              sx={{ flex: 1 }}
            />
            <TextField select label="Per" value={period} onChange={(e) => setPeriod(e.target.value)} sx={{ flex: 1 }}>
              <MenuItem value="day">Day</MenuItem>
              <MenuItem value="week">Week</MenuItem>
            </TextField>
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>Cancel</Button>
        <Button type="submit" variant="contained">{action ? 'Save' : 'Add action'}</Button>
      </DialogActions>
    </Box>
  );
}

export default function ActionDialog({ open, action, onClose }) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <ActionForm key={action?.id ?? 'new'} action={action} onClose={onClose} />
    </Dialog>
  );
}
