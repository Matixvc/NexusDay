import { birthdayOccursOn } from './birthdayDates';
import { toDateKey } from '../utils/dates';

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
  const agendaFor = (dateKey) => {
    const selected = new Date(`${dateKey}T12:00:00`);
    const result = [];
    if (enabled.has('classes')) activities.filter((item) => Number(item?.day) === selected.getDay() && !item?.suspended?.[dateKey]).forEach((item) => result.push({ id: item.id, kind: 'class', time: item.start || '', title: item.title || item.name || 'Clase' }));
    if (enabled.has('events')) events.filter((item) => item?.dateKey === dateKey).forEach((item) => result.push({ id: item.id, kind: 'event', time: item.time || '', title: item.title || item.name || 'Evento' }));
    if (enabled.has('birthdays')) birthdays.filter((item) => birthdayOccursOn(item, dateKey)).forEach((item) => result.push({ id: item.id, kind: 'birthday', time: item.time || '', title: item.name || 'Cumpleaños' }));
    return result.sort((a, b) => String(a.time).localeCompare(String(b.time)) || a.title.localeCompare(b.title));
  };
  const cells = buildMonthGrid(visibleYear, visibleMonth).map((cell) => {
    const date = new Date(`${cell.dateKey}T12:00:00`);
    const markers = [];
    if (enabled.has('classes') && activities.some((item) => Number(item?.day) === date.getDay() && !item?.suspended?.[cell.dateKey])) markers.push('classes');
    if (enabled.has('events') && events.some((item) => item?.dateKey === cell.dateKey)) markers.push('events');
    if (enabled.has('birthdays') && birthdays.some((item) => birthdayOccursOn(item, cell.dateKey))) markers.push('birthdays');
    if (enabled.has('reminders') && events.some((item) => item?.dateKey === cell.dateKey && (item?.leadMinutes != null || item?.alarmLeadMinutes != null))) markers.push('reminders');
    return { ...cell, markers, agenda: agendaFor(cell.dateKey) };
  });
  const agenda = agendaFor(selectedDateKey);
  return { todayDateKey: toDateKey(now), visibleYear, visibleMonth, monthLabel: new Intl.DateTimeFormat('es', { month: 'long', year: 'numeric' }).format(new Date(visibleYear, visibleMonth, 1, 12)), selectedDateKey, cells, agenda, updatedAt: now.getTime() };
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

