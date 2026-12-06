import { BIRTHDAY_LEADS, dropReminder, syncBirthdayAlarm, syncBirthdayReminder } from './reminders';
import { cancelAlarm } from './notifications';
import { notificationLinkPatch } from './recordNotifications';
export { birthdayDateKeyForYear, birthdayOccursOn, birthdayTurnsNext } from './birthdayDates';

export const BIRTHDAY_EMOJIS = ['🎂', '🎉', '🎈', '🎁', '⭐', '🌟', '🎧', '⚽', '📚', '🐱', '🐶', '✈️'];

export function blankBirthday(color, selectedDateKey = '') {
  const monthDay = /^\d{4}-(\d{2}-\d{2})$/.exec(String(selectedDateKey))?.[1] || '01-01';
  return {
    name: '',
    emoji: '🎂',
    dateKey: `2000-${monthDay}`,
    time: '09:00',
    daysBefore: 0,
    color,
    notificationId: null,
    alarmLeadMinutes: null,
    alarmNotificationId: null,
    alarmTime: '09:00',
  };
}

export function birthdayLeadLabel(daysBefore) {
  return BIRTHDAY_LEADS.find((item) => item.value === daysBefore)?.label || 'El mismo día';
}

async function cleanupUnlinkedNotifications(notificationId, alarmNotificationId) {
  if (notificationId) await dropReminder({ notificationId });
  if (alarmNotificationId) await cancelAlarm(alarmNotificationId);
}

export async function saveBirthdayRecord({ mode, id, values, addBirthday, updateBirthday }) {
  const payload = {
    name: values.name.trim(),
    emoji: values.emoji,
    dateKey: values.dateKey,
    time: values.time,
    daysBefore: values.daysBefore,
    color: values.color,
    alarmLeadMinutes: values.alarmLeadMinutes ?? null,
    alarmTime: values.alarmTime || '09:00',
  };

  let savedId = null;
  let notificationId = null;
  let alarmNotificationId = null;
  try {
    let record = { ...payload, notificationId: null, alarmNotificationId: null };
    const committed = mode === 'edit'
      ? await updateBirthday(id, current => { record = { ...current, ...payload }; return payload; })
      : await addBirthday(record);
    if (!committed) return { status: 'write-failed', notice: 'No se pudo guardar el cumpleaños.' };
    savedId = mode === 'edit' ? id : committed.id;
    const result = await syncBirthdayReminder({ id: savedId, ...payload }, record.notificationId);
    notificationId = result.notificationId;
    const alarm = await syncBirthdayAlarm({ id: savedId, ...payload }, record.alarmNotificationId);
    alarmNotificationId = alarm.alarmNotificationId;
    if (!await updateBirthday(savedId, notificationLinkPatch(record, Object.keys(payload), { notificationId, alarmNotificationId }))) throw new Error('BIRTHDAY_LINK_FAILED');
    return { ...result, notice: alarm.notice || result.notice };
  } catch {
    await cleanupUnlinkedNotifications(notificationId, alarmNotificationId);
    return savedId
      ? { status: 'link-failed', savedId, notice: 'El cumpleaños se guardó, pero sus avisos no pudieron vincularse.' }
      : { status: 'write-failed', notice: 'No se pudo guardar el cumpleaños.' };
  }
}

export async function deleteBirthdayRecord({ id, removeBirthday }) {
  let target;
  if (!await removeBirthday(id, removed => { target = removed; })) return false;
  if (target) await dropReminder(target);
  if (target?.alarmNotificationId) await cancelAlarm(target.alarmNotificationId);
  return true;
}
