import { birthdayDateKeyForYear } from './birthdayDates';
import { toDateKey, weekdayIndex } from '../utils/dates';

const pad = (value) => String(value).padStart(2, '0');
const keyFor = (year, month, day) => `${year}-${pad(month + 1)}-${pad(day)}`;

export function shiftWidgetMonth(year, month, delta) {
  const value = new Date(year, month + delta, 1, 12);
  return { year: value.getFullYear(), month: value.getMonth() };
}

export function buildMonthGrid(year, month, { weekStartsOn = 1 } = {}) {
  const first = new Date(year, month, 1, 12);
  const leading = (first.getDay() - weekStartsOn + 7) % 7;
  const start = new Date(year, month, 1 - leading, 12);
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return { dateKey: toDateKey(date), day: date.getDate(), inMonth: date.getMonth() === month };
  });
}

export function buildMonthlyCalendarSnapshot({ activities = [], events = [], birthdays = [], now = new Date(), visibleYear = now.getFullYear(), visibleMonth = now.getMonth(), selectedDateKey = toDateKey(now), categories = ['events', 'classes', 'birthdays', 'reminders'] } = {}) {
  const enabled = new Set(categories);
  const grid = buildMonthGrid(visibleYear, visibleMonth);
  const eventsByDate = groupBy(events, item => item?.dateKey);
  const classesByDay = groupBy(activities, item => Number(item?.day));
  const birthdaysByDate = new Map();
  if (enabled.has('birthdays')) {
    const years = new Set([...grid.map(cell => Number(cell.dateKey.slice(0, 4))), Number(selectedDateKey.slice(0, 4))]);
    for (const year of years) {
      for (const birthday of birthdays) {
        const key = birthdayDateKeyForYear(birthday, year);
        if (!key) continue;
        if (!birthdaysByDate.has(key)) birthdaysByDate.set(key, []);
        birthdaysByDate.get(key).push(birthday);
      }
    }
  }
  const contentFor = (dateKey) => {
    const day = weekdayIndex(new Date(`${dateKey}T12:00:00`));
    const classes = enabled.has('classes') ? (classesByDay.get(day) || []).filter(item => !item?.suspended?.[dateKey]) : [];
    const datedEvents = eventsByDate.get(dateKey) || [];
    const visibleEvents = enabled.has('events') ? datedEvents : [];
    const datedBirthdays = birthdaysByDate.get(dateKey) || [];
    const markers = [];
    if (classes.length) markers.push('classes');
    if (visibleEvents.length) markers.push('events');
    if (datedBirthdays.length) markers.push('birthdays');
    if (enabled.has('reminders') && datedEvents.some(item => (item?.leadMinutes != null && item.leadMinutes >= 0) || item?.alarmLeadMinutes != null)) markers.push('reminders');
    const agenda = [
      ...classes.map(item => ({ id: item.id, kind: 'class', time: item.start || '', title: item.title || item.name || 'Clase' })),
      ...visibleEvents.map(item => ({ id: item.id, kind: 'event', time: item.time || '', title: item.title || item.name || 'Evento' })),
      ...datedBirthdays.map(item => ({ id: item.id, kind: 'birthday', time: item.time || '', title: item.name || 'Cumpleaños' })),
    ].sort((a, b) => String(a.time).localeCompare(String(b.time)) || a.title.localeCompare(b.title));
    return { markers, agenda };
  };
  const cells = grid.map(cell => ({ ...cell, ...contentFor(cell.dateKey) }));
  const agenda = cells.find(cell => cell.dateKey === selectedDateKey)?.agenda || contentFor(selectedDateKey).agenda;
  return { todayDateKey: toDateKey(now), visibleYear, visibleMonth, monthLabel: new Intl.DateTimeFormat('es', { month: 'long', year: 'numeric' }).format(new Date(visibleYear, visibleMonth, 1, 12)), selectedDateKey, cells, agenda, updatedAt: now.getTime() };
}

function groupBy(items, keyForItem) {
  const groups = new Map();
  for (const item of items) {
    const key = keyForItem(item);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  return groups;
}

export function buildCalendarWidgetWindow(input = {}) {
  const now = input.now || new Date();
  const centerYear = now.getFullYear();
  const centerMonth = now.getMonth();
  const months = [-1, 0, 1].map((offset) => {
    const shifted = shiftWidgetMonth(centerYear, centerMonth, offset);
    return buildMonthlyCalendarSnapshot({ ...input, visibleYear: shifted.year, visibleMonth: shifted.month, selectedDateKey: offset === 0 ? toDateKey(now) : keyFor(shifted.year, shifted.month, 1) });
  });
  return { ...months[1], monthIndex: 1, months };
}

export function selectWidgetDate(snapshot, dateKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateKey))) return snapshot;
  return { ...snapshot, selectedDateKey: dateKey };
}

