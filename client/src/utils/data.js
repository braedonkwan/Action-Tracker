// Validation, ids, and import/export for the user's data.
import { format } from 'date-fns';
import { ICON_NAMES } from './icons';
import { categoryOf } from './stats';

let lastId = 0;

/** Numeric, time-based ids (as existing data uses) that never repeat in a burst. */
export function newId() {
  lastId = Math.max(Date.now(), lastId + 1);
  return lastId;
}

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const isId = (value) => typeof value === 'number' && Number.isFinite(value);

export function normalizeAction(raw) {
  if (!isObject(raw) || !isId(raw.id) || typeof raw.name !== 'string' || !raw.name.trim()) return null;
  const action = {
    id: raw.id,
    name: raw.name.trim(),
    category: typeof raw.category === 'string' ? raw.category.trim() : '',
  };
  if (raw.kind === 'build' || raw.kind === 'break') {
    const min = raw.kind === 'build' ? 1 : 0;
    const target = Math.floor(Number(raw.target ?? min));
    action.kind = raw.kind;
    action.target = Number.isFinite(target) ? Math.max(min, target) : min;
    action.period = raw.period === 'week' ? 'week' : 'day';
  }
  if (ICON_NAMES.includes(raw.icon)) action.icon = raw.icon;
  if (raw.archived === true) action.archived = true;
  return action;
}

export function normalizeLog(raw) {
  if (!isObject(raw) || !isId(raw.actionId) || typeof raw.timestamp !== 'string') return null;
  const date = new Date(raw.timestamp);
  if (Number.isNaN(date.getTime())) return null;
  const log = {
    id: isId(raw.id) ? raw.id : newId(), // the first version saved logs without ids
    actionId: raw.actionId,
    timestamp: date.toISOString(),
  };
  if (typeof raw.note === 'string' && raw.note.trim()) log.note = raw.note.trim();
  return log;
}

const normalizeAll = (list, normalize) => (Array.isArray(list) ? list.map(normalize).filter(Boolean) : []);

export const normalizeData = ({ actions, logs }) => ({
  actions: normalizeAll(actions, normalizeAction),
  logs: normalizeAll(logs, normalizeLog),
});

export function toBackup({ actions, logs }, now = new Date()) {
  return JSON.stringify(
    { app: 'action-tracker', version: 1, exportedAt: now.toISOString(), actions, logs },
    null,
    2
  );
}

/** Parse a backup file. Throws an Error with a message fit to show the user. */
export function parseBackup(text) {
  let raw;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('That file is not valid JSON.');
  }
  if (!isObject(raw) || !Array.isArray(raw.actions) || !Array.isArray(raw.logs)) {
    throw new Error('That file is not an Action Tracker backup.');
  }
  const data = normalizeData(raw);
  const skipped = raw.actions.length + raw.logs.length - data.actions.length - data.logs.length;
  if (skipped > 0 && data.actions.length + data.logs.length === 0) {
    throw new Error('Nothing in that backup could be read.');
  }
  return { ...data, skipped };
}

const mergeById = (current, incoming) => {
  const known = new Set(current.map((item) => item.id));
  return [...current, ...incoming.filter((item) => !known.has(item.id))];
};

/** Add what is missing; anything already here wins over the backup. */
export const mergeData = (current, incoming) => ({
  actions: mergeById(current.actions, incoming.actions),
  logs: mergeById(current.logs, incoming.logs),
});

const csvCell = (value) => (/[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value);

export function toCsv({ actions, logs }) {
  const byId = new Map(actions.map((action) => [action.id, action]));
  const rows = [...logs]
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
    .map((log) => {
      const action = byId.get(log.actionId);
      const date = new Date(log.timestamp);
      return [
        format(date, 'yyyy-MM-dd'),
        format(date, 'HH:mm'),
        action?.name || 'Deleted action',
        action ? categoryOf(action) : '',
        log.note || '',
      ];
    });
  return [['Date', 'Time', 'Action', 'Category', 'Note'], ...rows]
    .map((row) => row.map(csvCell).join(','))
    .join('\r\n');
}

export function downloadFile(name, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
