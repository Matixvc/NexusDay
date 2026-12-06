import { syncEventAlarm, syncEventReminder } from './reminders';
import { cancel } from './notifications';
import { notificationLinkPatch } from './recordNotifications';

/** Persist identity/content before changing native notifications; compensate unlinked IDs. */
export async function saveEventRecord({ mode, id, payload, addEvent, updateEvent }) {
  let savedId = mode === 'edit' ? id : null;
  let dataSaved = false;
  let notificationId = null;
  let alarmNotificationId = null;
  try {
    let record = { ...payload, notificationId: null, alarmNotificationId: null };
    const committed = mode === 'edit'
      ? await updateEvent(id, current => { record = { ...current, ...payload }; return payload; })
      : await addEvent(record);
    if (!committed) return { status: 'write-failed', notice: 'No se pudo guardar el evento.' };
    dataSaved = true;
    if (mode !== 'edit') savedId = committed.id;

    const reminder = await syncEventReminder({ ...record, id: savedId }, record.notificationId);
    notificationId = reminder.notificationId;
    const alarm = await syncEventAlarm({ ...record, id: savedId }, record.alarmNotificationId);
    alarmNotificationId = alarm.alarmNotificationId;
    if (!await updateEvent(savedId, notificationLinkPatch(record, Object.keys(payload), { notificationId, alarmNotificationId }))) throw new Error('EVENT_LINK_FAILED');
    return { status: 'saved', savedId, notice: alarm.notice || reminder.notice };
  } catch {
    await Promise.all([notificationId, alarmNotificationId].filter(Boolean).map(cancel));
    return dataSaved
      ? { status: 'link-failed', savedId, notice: 'El evento se guardó, pero sus avisos no pudieron vincularse. Puedes reintentar.' }
      : { status: 'write-failed', notice: 'No se pudo guardar el evento.' };
  }
}
