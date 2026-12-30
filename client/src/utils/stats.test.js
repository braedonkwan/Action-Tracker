import {
  buildHeatmap,
  buildSeries,
  categorySlots,
  countByAction,
  countByHour,
  countByWeekday,
  describeGoal,
  formatElapsed,
  goalStatus,
  groupActionsByCategory,
  logsBetween,
  greetingAt,
  resolveRange,
  skyAt,
} from './stats';

const NOW = new Date(2026, 11, 30, 15, 0); // Wednesday
const at = (month, day, hour = 9) => new Date(2026, month - 1, day, hour).toISOString();
const logsOn = (...days) => days.map((day, i) => ({ id: i, actionId: 1, timestamp: at(12, day) }));
const created = (day) => new Date(2026, 11, day, 8).getTime();

describe('goalStatus', () => {
  const build = { id: created(20), name: 'Run', kind: 'build', target: 1, period: 'day' };
  const avoid = { id: created(20), name: 'Smoke', kind: 'break', target: 0, period: 'day' };

  test('is null for actions without a goal', () => {
    expect(goalStatus({ id: 1, name: 'x' }, [], NOW)).toBeNull();
  });

  test('today not done yet does not break a build streak', () => {
    expect(goalStatus(build, logsOn(27, 28, 29), NOW)).toMatchObject({ met: false, count: 0, streak: 3, best: 3 });
  });

  test('doing it today extends the streak', () => {
    expect(goalStatus(build, logsOn(28, 29, 30), NOW)).toMatchObject({ met: true, streak: 3 });
  });

  test('a missed day resets the streak but keeps the best', () => {
    expect(goalStatus(build, logsOn(21, 22, 23, 24, 29), NOW)).toMatchObject({ streak: 1, best: 4 });
  });

  test('a day only counts once its target is reached', () => {
    expect(goalStatus({ ...build, target: 2 }, logsOn(28, 28, 29), NOW)).toMatchObject({ streak: 0, best: 1 });
  });

  test('weekly goals count weeks', () => {
    // Weeks start on Sunday: Dec 13, Dec 20, Dec 27.
    const weekly = { ...build, id: created(13), target: 2, period: 'week' };
    expect(goalStatus(weekly, logsOn(14, 16, 21, 25, 28), NOW)).toMatchObject({ count: 1, met: false, streak: 2 });
  });

  test('avoiding counts clean days since the last slip', () => {
    expect(goalStatus(avoid, logsOn(25), NOW)).toMatchObject({ met: true, streak: 5, best: 5 });
  });

  test('a slip today resets an avoid streak immediately', () => {
    expect(goalStatus(avoid, logsOn(30), NOW)).toMatchObject({ met: false, streak: 0, best: 10 });
  });

  test('a limit allows logs up to the target', () => {
    expect(goalStatus({ ...avoid, target: 2 }, logsOn(29, 29, 30), NOW)).toMatchObject({ met: true, streak: 11 });
  });

  test('logs older than the action are still counted', () => {
    expect(goalStatus({ ...build, id: created(30) }, logsOn(28, 29), NOW).streak).toBe(2);
  });
});

test('describeGoal', () => {
  expect(describeGoal({})).toBe('No goal');
  expect(describeGoal({ kind: 'build', target: 3, period: 'week' })).toBe('At least 3 per week');
  expect(describeGoal({ kind: 'break', target: 0 })).toBe('Avoid completely');
  expect(describeGoal({ kind: 'break', target: 2, period: 'day' })).toBe('At most 2 per day');
});

describe('ranges', () => {
  test('a preset covers today and the days before it', () => {
    const { start, end } = resolveRange({ range: '7' }, [], NOW);
    expect(start).toEqual(new Date(2026, 11, 24));
    expect(end).toEqual(new Date(2026, 11, 31));
  });

  test('a custom end date is exclusive', () => {
    const { start, end } = resolveRange({ range: 'custom', startDate: '2026-12-28', endDate: '2026-12-30' }, [], NOW);
    expect(logsBetween(logsOn(27, 28, 29, 30), start, end)).toHaveLength(2);
  });

  test('a reversed custom range is empty rather than broken', () => {
    const { start, end } = resolveRange({ range: 'custom', startDate: '2026-12-30', endDate: '2026-12-01' }, [], NOW);
    expect(buildSeries([], start, end).data).toEqual([]);
  });

  test('all time starts at the first log', () => {
    expect(resolveRange({ range: 'all' }, logsOn(12, 5, 20), NOW).start).toEqual(new Date(2026, 11, 5));
  });
});

describe('buildSeries', () => {
  test('fills empty days', () => {
    const { unit, data } = buildSeries(logsOn(28, 30, 30), new Date(2026, 11, 28), new Date(2026, 11, 31));
    expect(unit).toBe('day');
    expect(data.map((d) => d.count)).toEqual([1, 0, 2]);
  });

  test('uses weeks and months for longer ranges without losing logs', () => {
    const logs = [at(1, 5), at(6, 1), at(12, 30)].map((timestamp, id) => ({ id, actionId: 1, timestamp }));
    const year = buildSeries(logs, new Date(2026, 0, 1), new Date(2026, 11, 31));
    expect(year.unit).toBe('month');
    expect(year.data).toHaveLength(12);
    expect(year.data.reduce((sum, d) => sum + d.count, 0)).toBe(3);
    expect(buildSeries([], new Date(2026, 9, 2), new Date(2026, 11, 31)).unit).toBe('week');
  });
});

test('buildSeries splits each bucket by group', () => {
  const { data } = buildSeries(logsOn(30, 30, 30), new Date(2026, 11, 30), new Date(2026, 11, 31), (log) => (log.id ? 'B' : 'A'));
  expect(data).toEqual([{ date: '2026-12-30', count: 3, groups: { A: 1, B: 2 } }]);
});

test('categorySlots follows first use', () => {
  const slots = categorySlots([{ category: 'Mind' }, { category: 'Health' }, { category: 'Mind' }, {}]);
  expect([...slots]).toEqual([['Mind', 0], ['Health', 1], ['Uncategorized', 2]]);
});

test('sky and greeting follow the clock', () => {
  const at24 = (hour) => new Date(2026, 11, 30, hour);
  expect([4, 5, 8, 17, 20].map((h) => skyAt(at24(h)))).toEqual(['night', 'dawn', 'day', 'dusk', 'night']);
  expect([4, 5, 12, 17].map((h) => greetingAt(at24(h)))).toEqual(['Good evening', 'Good morning', 'Good afternoon', 'Good evening']);
});

test('buildHeatmap ends with the current week and blanks the future', () => {
  const { columns, max } = buildHeatmap(logsOn(28, 28, 30), 4, NOW);
  expect(columns).toHaveLength(4);
  expect(columns[3][1]).toEqual({ date: '2026-12-28', count: 2 });
  expect(columns[3][3]).toEqual({ date: '2026-12-30', count: 1 });
  expect(columns[3][4]).toBeNull();
  expect(max).toBe(2);
});

test('breakdowns', () => {
  const actions = [{ id: 1, name: 'Run', category: 'Health' }, { id: 2, name: 'Read' }];
  expect(countByAction(logsOn(28, 29), actions)).toEqual([{ id: 1, name: 'Run', icon: 'run', category: 'Health', count: 2 }]);
  expect(countByWeekday(logsOn(28, 30))[1]).toEqual({ label: 'Mon', count: 1 });
  expect(countByHour(logsOn(28))[9]).toEqual({ label: '9am', count: 1 });
  expect(groupActionsByCategory(actions).map((g) => g.category)).toEqual(['Health', 'Uncategorized']);
});

test('formatElapsed', () => {
  const ago = (minutes) => formatElapsed(new Date(NOW - minutes * 60000), NOW);
  expect(ago(0)).toBe('just now');
  expect(ago(59)).toBe('59m ago');
  expect(ago(125)).toBe('2h 5m ago');
  expect(ago(60 * 49)).toBe('2d 1h ago');
});
