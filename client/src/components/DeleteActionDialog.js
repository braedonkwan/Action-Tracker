import React from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';

export default function DeleteActionDialog({ action, logCount, onArchive, onDelete, onClose }) {
  return (
    <Dialog open={Boolean(action)} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>Delete {action?.name}?</DialogTitle>
      <DialogContent>
        <DialogContentText>
          {logCount === 0
            ? 'It has no entries.'
            : `Its ${logCount === 1 ? 'entry' : `${logCount} entries`} will be deleted too.${action?.archived ? '' : ' Archive it instead to keep the history.'}`}
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>Cancel</Button>
        {logCount > 0 && !action?.archived && <Button onClick={() => { onArchive(action); onClose(); }}>Archive</Button>}
        <Button color="error" variant="contained" onClick={() => { onDelete(action); onClose(); }}>Delete</Button>
      </DialogActions>
    </Dialog>
  );
}
