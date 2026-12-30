import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Button, Snackbar } from '@mui/material';
import { getLocalData, setLocalData } from '../utils/indexedDBUtil';
import { mergeData, newId, normalizeData } from '../utils/data';

const DataContext = createContext(null);

export const useData = () => useContext(DataContext);

/** Save `value` whenever it changes after the initial load. */
function usePersisted(key, value, loaded, onError) {
  const saved = useRef(undefined);
  useEffect(() => {
    if (!loaded) return;
    if (saved.current === undefined) {
      saved.current = value; // what we just loaded; nothing to write
      return;
    }
    if (saved.current === value) return;
    saved.current = value;
    setLocalData(key, value).catch(onError);
  }, [key, value, loaded, onError]);
}

export function DataProvider({ children }) {
  const [actions, setActions] = useState([]);
  const [logs, setLogs] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | failed
  const [notice, setNotice] = useState(null);
  const [noticeOpen, setNoticeOpen] = useState(false);

  const notify = useCallback((message, options = {}) => {
    setNotice({ key: newId(), message, ...options });
    setNoticeOpen(true);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [storedActions, storedLogs] = await Promise.all([getLocalData('actions'), getLocalData('logs')]);
        if (cancelled) return;
        const data = normalizeData({ actions: storedActions, logs: storedLogs });
        setActions(data.actions);
        setLogs(data.logs);
        setStatus('ready');
      } catch (error) {
        console.error('Could not read saved data:', error);
        if (!cancelled) setStatus('failed');
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const handleSaveError = useCallback((error) => {
    console.error('Could not save data:', error);
    notify('Your last change could not be saved on this device.', { severity: 'error' });
  }, [notify]);

  const ready = status === 'ready';
  usePersisted('actions', actions, ready, handleSaveError);
  usePersisted('logs', logs, ready, handleSaveError);

  const value = useMemo(() => {
    const saveAction = (action) => {
      setActions((prev) => (
        prev.some((a) => a.id === action.id)
          ? prev.map((a) => (a.id === action.id ? action : a))
          : [...prev, action]
      ));
    };

    const deleteLogs = (removed) => {
      const ids = new Set(removed.map((log) => log.id));
      setLogs((prev) => prev.filter((log) => !ids.has(log.id)));
    };

    const deleteAction = (action) => {
      const index = actions.findIndex((a) => a.id === action.id);
      const removedLogs = logs.filter((log) => log.actionId === action.id);
      setActions((prev) => prev.filter((a) => a.id !== action.id));
      deleteLogs(removedLogs);
      notify(`Deleted ${action.name}`, {
        onUndo: () => {
          setActions((prev) => [...prev.slice(0, index), action, ...prev.slice(index)]);
          setLogs((prev) => [...prev, ...removedLogs]);
        },
      });
    };

    const addLog = (action, { timestamp = new Date().toISOString(), note } = {}) => {
      const log = { id: newId(), actionId: action.id, timestamp, ...(note ? { note } : {}) };
      setLogs((prev) => [...prev, log]);
      notify(`Logged ${action.name}`, { onUndo: () => deleteLogs([log]) });
    };

    const updateLog = (log) => {
      setLogs((prev) => prev.map((l) => (l.id === log.id ? log : l)));
      notify('Entry updated');
    };

    const deleteLog = (log) => {
      deleteLogs([log]);
      notify('Entry deleted', { onUndo: () => setLogs((prev) => [...prev, log]) });
    };

    const importData = (incoming, mode) => {
      const next = mode === 'merge' ? mergeData({ actions, logs }, incoming) : incoming;
      setActions(next.actions);
      setLogs(next.logs);
      notify(mode === 'merge' ? 'Backup merged' : 'Backup restored', {
        onUndo: () => { setActions(actions); setLogs(logs); },
      });
    };

    return { actions, logs, saveAction, deleteAction, addLog, updateLog, deleteLog, importData, notify };
  }, [actions, logs, notify]);

  const closeNotice = (_, reason) => { if (reason !== 'clickaway') setNoticeOpen(false); };

  if (status === 'loading') return null;
  if (status === 'failed') {
    return (
      <Alert
        severity="error"
        sx={{ m: 2 }}
        action={<Button color="inherit" onClick={() => window.location.reload()}>Try again</Button>}
      >
        Your saved data could not be opened. Nothing has been changed. Private browsing or full storage can cause this.
      </Alert>
    );
  }

  return (
    <DataContext.Provider value={value}>
      {children}
      <Snackbar
        key={notice?.key}
        open={noticeOpen}
        autoHideDuration={notice?.onUndo ? 7000 : 4000}
        onClose={closeNotice}
        message={notice?.severity ? undefined : notice?.message}
        action={notice?.onUndo && (
          <Button size="small" color="inherit" onClick={() => { notice.onUndo(); setNoticeOpen(false); }} sx={{ fontWeight: 700 }}>
            Undo
          </Button>
        )}
        sx={{ bottom: { xs: 'calc(96px + env(safe-area-inset-bottom))', md: 24 } }}
      >
        {notice?.severity ? <Alert severity={notice.severity} variant="filled">{notice.message}</Alert> : undefined}
      </Snackbar>
    </DataContext.Provider>
  );
}
