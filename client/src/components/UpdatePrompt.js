import React, { useEffect, useState } from 'react';
import { Button, Snackbar } from '@mui/material';
import * as serviceWorkerRegistration from '../serviceWorkerRegistration';

/** Registers the service worker and offers a reload once a new version is ready. */
export default function UpdatePrompt() {
  const [waiting, setWaiting] = useState(null);

  useEffect(() => {
    serviceWorkerRegistration.register({ onUpdate: (registration) => setWaiting(registration.waiting) });
  }, []);

  const update = () => {
    navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true });
    waiting.postMessage({ type: 'SKIP_WAITING' });
  };

  return (
    <Snackbar
      open={Boolean(waiting)}
      message="A new version is ready"
      anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      action={(
        <>
          <Button size="small" color="inherit" onClick={() => setWaiting(null)}>Later</Button>
          <Button size="small" color="inherit" onClick={update} sx={{ fontWeight: 700 }}>Update</Button>
        </>
      )}
    />
  );
}
