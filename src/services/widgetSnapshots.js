import { toDateKey, weekdayIndex } from '../utils/dates';

function clock(now) {
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export function widgetActionTarget(kind, entityId, dateKey, snapshotAt, desired = '') {
  return ['nex1', kind, encodeURIComponent(String(entityId)), dateKey, Number(snapshotAt), desired].join('|');
}

export function parseWidgetActionTarget(target) {
  const [version, kind, encodedId, dateKey, snapshotAt, desired, extra] = String(target || '').split('|');
  if (version !== 'nex1' || extra !== undefined || !['set-routine', 'suspend-class'].includes(kind)) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey || '') || !Number.isFinite(Number(snapshotAt))) return null;
  let entityId;
  try { entityId = decodeURIComponent(encodedId); } catch { return null; }
  if (!entityId) return null;
  if (kind === 'set-routine' && !['0', '1'].includes(desired)) return null;
  if (kind === 'suspend-class' && desired !== '') return null;
  return { kind, entityId, dateKey, snapshotAt: Number(snapshotAt), desiredCompleted: desired === '1' };
}

export function buildRoutinesWidgetSnapshot({ routines = [], now = new Date(), includedIds = null } = {}) {
  const dateKey = toDateKey(now);
  const day = weekdayIndex(now);
  const updatedAt = now.getTime();
  const included = Array.isArray(includedIds) ? new Set(includedIds) : null;
  const items = routines
    .filter((item) => item?.enabled !== false && Array.isArray(item?.weekdays) && item.weekdays.includes(day))
    .filter((item) => !included || included.has(item.id))
    .map((item) => {
      const completed = Array.isArray(item.completedDates) && item.completedDates.includes(dateKey);
      return {
        id: String(item.id),
        name: String(item.name || 'Rutina'),
        completed,
        startTime: item.startTime ? String(item.startTime) : null,
        target: widgetActionTarget('set-routine', item.id, dateKey, updatedAt, completed ? '0' : '1'),
      };
    })
    .sort((a, b) => Number(a.completed) - Number(b.completed) || String(a.startTime || '99:99').localeCompare(String(b.startTime || '99:99')) || a.name.localeCompare(b.name));
  const completedCount = items.filter((item) => item.completed).length;
  return {
    dateKey,
    updatedAt,
    status: items.length ? 'ready' : 'empty',
    total: items.length,
    completedCount,
    progress: items.length ? completedCount / items.length : 0,
    items,
    actionStatus: null,
    actionError: null,
  };
}

export function buildNextClassWidgetSnapshot({ activities = [], now = new Date(), showDetails = false } = {}) {
  const dateKey = toDateKey(now);
  const day = weekdayIndex(now);
  const updatedAt = now.getTime();
  const currentTime = clock(now);
  const scheduled = activities
    .filter((item) => Number(item?.day) === day)
    .slice()
    .sort((a, b) => String(a.start || '').localeCompare(String(b.start || '')));
  const active = scheduled.filter((item) => !item?.suspended?.[dateKey]);
  const suspended = scheduled.filter((item) => item?.suspended?.[dateKey]);
  const current = active.find((item) => String(item.start || '') <= currentTime && currentTime < String(item.end || ''));
  const next = current || active.find((item) => String(item.end || item.start || '') > currentTime);
  const last = active.filter((item) => String(item.end || '') <= currentTime).at(-1) || suspended.at(-1) || null;
  const selected = next || last;
  const state = selected?.suspended?.[dateKey] ? 'suspended'
    : current ? 'current'
      : next ? 'pending'
        : last ? 'finished'
          : scheduled.length ? 'suspended' : 'empty';
  return {
    dateKey,
    updatedAt,
    status: scheduled.length ? 'ready' : 'empty',
    state,
    allFinished: Boolean(last && !next),
    classItem: selected ? {
      id: String(selected.id),
      title: showDetails ? String(selected.title || 'Clase') : null,
      location: showDetails && selected.location ? String(selected.location) : null,
      start: String(selected.start || ''),
      end: String(selected.end || ''),
      target: widgetActionTarget('suspend-class', selected.id, dateKey, updatedAt),
    } : null,
    confirmationTarget: null,
    actionStatus: null,
    actionError: null,
  };
}

export function buildDayAgendaWidgetSnapshot({ activities = [], routines = [], events = [], now = new Date(), showDetails = false } = {}) {
  const dateKey = toDateKey(now);
  const day = weekdayIndex(now);
  const currentTime = clock(now);
  const classes = activities.filter((item) => Number(item?.day) === day && !item?.suspended?.[dateKey]).map((item) => ({
    id: String(item.id), kind: 'class', time: String(item.start || ''), end: String(item.end || ''),
    title: showDetails ? String(item.title || 'Clase') : 'Clase', finished: String(item.end || '') <= currentTime,
  }));
  const routineItems = routines.filter((item) => item?.enabled !== false && item?.weekdays?.includes(day)).map((item) => ({
    id: String(item.id), kind: 'routine', time: String(item.startTime || ''), title: String(item.name || 'Rutina'),
    finished: item?.completedDates?.includes(dateKey) === true,
  }));
  const eventItems = events.filter((item) => item?.dateKey === dateKey).map((item) => ({
    id: String(item.id), kind: 'event', time: String(item.time || ''), title: showDetails ? String(item.title || 'Evento') : 'Evento',
    finished: String(item.time || '') < currentTime,
  }));
  const items = [...classes, ...routineItems, ...eventItems].sort((a, b) => String(a.time || '99:99').localeCompare(String(b.time || '99:99')));
  return { dateKey, updatedAt: now.getTime(), status: items.length ? 'ready' : 'empty', items };
}
