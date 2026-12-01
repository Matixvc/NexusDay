import { parseWidgetActionTarget } from './widgetSnapshots';
import { weekdayIndex, fromDateKey } from '../utils/dates';

export function widgetEventToAction(event) {
  const parsed = parseWidgetActionTarget(event?.target);
  if (!parsed) return null;
  return {
    id: `${event.source}:${event.target}`,
    widgetType: parsed.kind === 'set-routine' ? 'routines' : 'next-class',
    ...parsed,
    createdAt: Number(event.timestamp),
  };
}

export function createWidgetDomainExecutor({ getState, toggleRoutineCompletion, updateActivity, cancelNotification, scheduleClassReminder }) {
  return async (action) => {
    const state = getState();
    if (action.kind === 'set-routine') {
      const routine = state.routines.find((item) => String(item.id) === action.entityId);
      if (!routine || !routine.weekdays?.includes(weekdayIndex(fromDateKey(action.dateKey)))) return { ok: false, error: 'routine-not-available' };
      const completed = routine.completedDates?.includes(action.dateKey) === true;
      if (completed === action.desiredCompleted) return { ok: true, value: { status: completed ? 'completed' : 'pending' } };
      return toggleRoutineCompletion(routine.id, action.dateKey);
    }
    if (action.kind === 'suspend-class') {
      const activity = state.activities.find((item) => String(item.id) === action.entityId);
      if (!activity || Number(activity.day) !== weekdayIndex(fromDateKey(action.dateKey))) return { ok: false, error: 'class-not-available' };
      if (activity.suspended?.[action.dateKey]) return { ok: true, value: { status: 'already-suspended' } };
      if (activity.notificationId && (!cancelNotification || !await cancelNotification(activity.notificationId))) return { ok: false, error: 'notification-cancel-failed' };
      const suspended = { ...(activity.suspended || {}), [action.dateKey]: true };
      if (!await updateActivity(activity.id, { suspended, notificationId: null })) return { ok: false, error: 'storage-write-failed' };
      const reminder = scheduleClassReminder
        ? await scheduleClassReminder({ ...activity, suspended }, null)
        : { notificationId: null, status: 'deferred', notice: 'Reconciliación de avisos pendiente.' };
      if (reminder.notificationId && !await updateActivity(activity.id, { notificationId: reminder.notificationId })) {
        if (cancelNotification) await cancelNotification(reminder.notificationId);
        return { ok: false, error: 'reminder-link-failed', committed: true };
      }
      if (!['scheduled', 'disabled', 'skipped', 'deferred'].includes(reminder.status)) {
        return { ok: false, error: 'reminder-reconciliation-failed', committed: true };
      }
      return { ok: true, value: { status: reminder.status, warning: reminder.notice || null } };
    }
    return { ok: false, error: 'unsupported-widget-action' };
  };
}
