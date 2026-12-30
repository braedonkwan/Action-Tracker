import { mergeData, newId, normalizeAction, normalizeData, parseBackup, toBackup, toCsv } from './data';

const actions = [{ id: 1, name: 'Run', category: 'Health' }];
const logs = [{ id: 10, actionId: 1, timestamp: '2026-12-30T12:00:00.000Z' }];

test('data saved by earlier versions loads unchanged', () => {
  expect(normalizeData({ actions, logs })).toEqual({ actions, logs });
});

test('logs without an id are given a unique one', () => {
  const legacy = [1, 2].map(() => ({ actionId: 1, timestamp: logs[0].timestamp }));
  const ids = normalizeData({ actions, logs: legacy }).logs.map((log) => log.id);
  expect(new Set(ids).size).toBe(2);
});

test('missing data becomes empty lists', () => {
  expect(normalizeData({ actions: null, logs: null })).toEqual({ actions: [], logs: [] });
});

test('newId never repeats in a burst', () => {
  expect(new Set(Array.from({ length: 100 }, newId)).size).toBe(100);
});

test('goals are kept within sensible limits', () => {
  expect(normalizeAction({ id: 1, name: 'a', kind: 'build', target: 0 })).toMatchObject({ target: 1, period: 'day' });
  expect(normalizeAction({ id: 1, name: 'a', kind: 'break', target: -4, period: 'week' })).toMatchObject({ target: 0, period: 'week' });
  expect(normalizeAction({ id: 1, name: 'a', kind: 'nope', icon: 'nope' })).toEqual({ id: 1, name: 'a', category: '' });
});

describe('backups', () => {
  test('round-trip', () => {
    const data = {
      actions: [{ ...actions[0], kind: 'build', target: 2, period: 'week', icon: 'run', archived: true }],
      logs: [{ ...logs[0], note: 'Rainy, but "fun"' }],
    };
    expect(parseBackup(toBackup(data))).toEqual({ ...data, skipped: 0 });
  });

  test('reject files that are not backups', () => {
    expect(() => parseBackup('nope')).toThrow('not valid JSON');
    expect(() => parseBackup('{"a":1}')).toThrow('not an Action Tracker backup');
    expect(() => parseBackup('null')).toThrow('not an Action Tracker backup');
    expect(() => parseBackup('{"actions":[{}],"logs":[]}')).toThrow('could be read');
  });

  test('skip unreadable entries and say how many', () => {
    const text = JSON.stringify({ actions: [...actions, { id: 'x' }], logs: [...logs, { actionId: 1, timestamp: 'never' }] });
    expect(parseBackup(text)).toEqual({ actions, logs, skipped: 2 });
  });

  test('merging adds only what is missing', () => {
    const incoming = { actions: [{ id: 1, name: 'Old name' }, { id: 2, name: 'Read' }], logs };
    const merged = mergeData({ actions, logs }, incoming);
    expect(merged.actions.map((a) => a.name)).toEqual(['Run', 'Read']);
    expect(merged.logs).toHaveLength(1);
  });
});

test('CSV escapes quotes, commas and new lines', () => {
  const csv = toCsv({ actions: [{ id: 1, name: 'Run, fast' }], logs: [{ ...logs[0], note: 'a "b"\nc' }] });
  const [header, ...rest] = csv.split('\r\n');
  expect(header).toBe('Date,Time,Action,Category,Note');
  expect(rest.join('')).toContain('"Run, fast",Uncategorized,"a ""b""\nc"');
});
