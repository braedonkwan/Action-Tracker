import {
  addDays,
  addMonths,
  addWeeks,
  differenceInCalendarDays,
  format,
  parse,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import { iconOf } from './icons';

// Everything here is pure and works in the user's local time zone.

export const dayKey = (date) => format(date, 'yyyy-MM-dd');
export const parseDayKey = (key) => parse(key, 'yyyy-MM-dd', new Date());

export const UNCATEGORIZED = 'Uncategorized';
export const categoryOf = (action) => action?.category || UNCATEGORIZED;

/** Group logs by action id: Map<actionId, log[]> */
export function groupLogsByAction(logs) {
  const map = new Map();
  logs.forEach((log) => {
    if (!map.has(log.actionId)) map.set(log.actionId, []);
    map.get(log.actionId).push(log);
  });
  return map;
}

/** Group actions by category, keeping the order categories were first used. */
export function groupActionsByCategory(actions) {
  const map = new Map();
  actions.forEach((action) => {
    const category = categoryOf(action);
    if (!map.has(category)) map.set(category, []);
    map.get(category).push(action);
  });
  return Array.from(map, ([category, items]) => ({
    category,
    actions: items.sort((a, b) => a.name.localeCompare(b.name)),
  }));
}

/** Each category's place in the colour order: first used, first served. */
export function categorySlots(actions) {
  return new Map([...new Set(actions.map(categoryOf))].map((category, slot) => [category, slot]));
}

/** dawn, day, dusk or night, for the sky on the Today screen. */
export function skyAt(date) {
  const hour = date.getHours();
  if (hour >= 5 && hour < 8) return 'dawn';
  if (hour >= 8 && hour < 17) return 'day';
  if (hour >= 17 && hour < 20) return 'dusk';
  return 'night';
}

export function greetingAt(date) {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function countByDay(logs) {
  const map = new Map();
  logs.forEach((log) => {
    const key = dayKey(new Date(log.timestamp));
    map.set(key, (map.get(key) || 0) + 1);
  });
  return map;
}

export function latestLog(logs) {
  return logs.reduce(
    (latest, log) => (!latest || new Date(log.timestamp) > new Date(latest.timestamp) ? log : latest),
    null
  );
}

const periodStart = (date, period) => (period === 'week' ? startOfWeek(date) : startOfDay(date));
const nextPeriod = (date, period) => (period === 'week' ? addWeeks(date, 1) : addDays(date, 1));

/** Action ids are creation times, so they tell us when tracking began. */
function trackingStart(action, logDates, now) {
  const candidates = [now, ...logDates];
  const created = new Date(action.id);
  if (created.getFullYear() >= 2000 && created < now) candidates.push(created);
  return candidates.reduce((min, d) => (d < min ? d : min));
}

/**
 * Progress and streaks for an action with a goal, or null when it has none.
 *
 * kind 'build': at least `target` logs per period.
 * kind 'break': at most `target` logs per period (0 = avoid completely).
 *
 * An unfinished period never breaks a 'build' streak: there is still time left.
 */
export function goalStatus(action, logs, now = new Date()) {
  if (action.kind !== 'build' && action.kind !== 'break') return null;
  const period = action.period === 'week' ? 'week' : 'day';
  const isBuild = action.kind === 'build';
  const target = action.target ?? (isBuild ? 1 : 0);

  const dates = logs.map((log) => new Date(log.timestamp));
  const counts = new Map();
  dates.forEach((date) => {
    const key = dayKey(periodStart(date, period));
    counts.set(key, (counts.get(key) || 0) + 1);
  });

  const current = periodStart(now, period);
  const currentKey = dayKey(current);
  const count = counts.get(currentKey) || 0;
  const isOk = (n) => (isBuild ? n >= target : n <= target);

  let streak = 0;
  let best = 0;
  let cursor = periodStart(trackingStart(action, dates, now), period);
  while (cursor <= current) {
    const key = dayKey(cursor);
    if (isOk(counts.get(key) || 0)) streak += 1;
    else if (!(isBuild && key === currentKey)) streak = 0;
    best = Math.max(best, streak);
    cursor = nextPeriod(cursor, period);
  }

  return { kind: action.kind, period, target, count, met: isOk(count), streak, best };
}

export function describeGoal(action) {
  if (action.kind !== 'build' && action.kind !== 'break') return 'No goal';
  const per = action.period === 'week' ? 'week' : 'day';
  if (action.kind === 'build') return `At least ${action.target ?? 1} per ${per}`;
  const limit = action.target ?? 0;
  return limit === 0 ? 'Avoid completely' : `At most ${limit} per ${per}`;
}

export const RANGE_PRESETS = [
  { value: '7', label: '7 days' },
  { value: '30', label: '30 days' },
  { value: '90', label: '90 days' },
  { value: '365', label: '1 year' },
  { value: 'all', label: 'All time' },
  { value: 'custom', label: 'Custom' },
];

/**
 * Resolve a range choice to { start, end }, where `end` is exclusive.
 * A custom end date is itself exclusive: "until Dec 30" stops before Dec 30.
 */
export function resolveRange({ range, startDate, endDate }, logs, now = new Date()) {
  const tomorrow = addDays(startOfDay(now), 1);
  const firstLog = logs.reduce((min, log) => {
    const date = new Date(log.timestamp);
    return date < min ? date : min;
  }, now);

  if (range === 'custom') {
    const end = endDate ? parseDayKey(endDate) : tomorrow;
    const start = startDate ? parseDayKey(startDate) : startOfDay(firstLog);
    return { start, end: end < start ? start : end };
  }
  if (range === 'all') return { start: startOfDay(firstLog), end: tomorrow };
  return { start: addDays(tomorrow, -Number(range)), end: tomorrow };
}

export function logsBetween(logs, start, end) {
  return logs.filter((log) => {
    const date = new Date(log.timestamp);
    return date >= start && date < end;
  });
}

/**
 * Totals over time with empty periods filled in, bucketed to stay readable.
 * Each row also has `groups`: its count split by `groupOf(log)`.
 */
export function buildSeries(logs, start, end, groupOf = () => 'all') {
  const days = differenceInCalendarDays(end, start);
  const unit = days <= 45 ? 'day' : days <= 200 ? 'week' : 'month';
  const floor = { day: startOfDay, week: startOfWeek, month: startOfMonth }[unit];
  const step = { day: addDays, week: addWeeks, month: addMonths }[unit];

  const buckets = new Map();
  logs.forEach((log) => {
    const key = dayKey(floor(new Date(log.timestamp)));
    if (!buckets.has(key)) buckets.set(key, { count: 0, groups: {} });
    const bucket = buckets.get(key);
    const group = groupOf(log);
    bucket.count += 1;
    bucket.groups[group] = (bucket.groups[group] || 0) + 1;
  });

  const data = [];
  for (let cursor = floor(start); cursor < end; cursor = step(cursor, 1)) {
    const key = dayKey(cursor);
    data.push({ date: key, ...(buckets.get(key) || { count: 0, groups: {} }) });
  }
  return { unit, data };
}

/** Weeks (Sunday first) ending with the current one; future days are null. */
export function buildHeatmap(logs, weeks, now = new Date()) {
  const counts = countByDay(logs);
  const first = addWeeks(startOfWeek(now), -(weeks - 1));
  let max = 0;
  const columns = Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (__, d) => {
      const date = addDays(first, w * 7 + d);
      if (date > now) return null;
      const key = dayKey(date);
      const count = counts.get(key) || 0;
      max = Math.max(max, count);
      return { date: key, count };
    })
  );
  return { columns, max };
}

export function countByAction(logs, actions) {
  return actions
    .map((action) => ({
      id: action.id,
      name: action.name,
      icon: iconOf(action),
      category: categoryOf(action),
      count: logs.filter((log) => log.actionId === action.id).length,
    }))
    .filter((row) => row.count > 0)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function countByWeekday(logs) {
  const counts = Array(7).fill(0);
  logs.forEach((log) => { counts[new Date(log.timestamp).getDay()] += 1; });
  return WEEKDAYS.map((label, i) => ({ label, count: counts[i] }));
}

export const hourLabel = (hour) => `${hour % 12 || 12}${hour < 12 ? 'am' : 'pm'}`;

export function countByHour(logs) {
  const counts = Array(24).fill(0);
  logs.forEach((log) => { counts[new Date(log.timestamp).getHours()] += 1; });
  return counts.map((count, hour) => ({ label: hourLabel(hour), count }));
}

export function formatElapsed(from, now = new Date()) {
  const minutes = Math.max(0, Math.floor((now - from) / 60000));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ${minutes % 60}m ago`;
  return `${Math.floor(hours / 24)}d ${hours % 24}h ago`;
}
