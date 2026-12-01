import { createRoutineRepository } from './routines';
import { KEYS, loadJSONStrict, loadValue, mutateCollection, saveJSONStrict } from './storage';
import { createWidgetActionCoordinator } from './widgetSystem';
import { createWidgetDomainExecutor, widgetEventToAction } from './widgetDomainActions';
import { buildDayAgendaWidgetSnapshot, buildNextClassWidgetSnapshot, buildRoutinesWidgetSnapshot } from './widgetSnapshots';
import { buildDayWidgetSnapshot } from './dayWidgetSnapshot';
import { buildScheduleWidgetSnapshot } from './scheduleWidgetSnapshot';
import { buildCalendarWidgetSnapshot } from './calendarWidgetSnapshot';
import { syncClassReminder } from './reminders';
import * as Notif from './notifications';
import { dayWidget } from '../widgets/DayWidget';
import { routinesWidget } from '../widgets/RoutinesWidget';
import { nextClassWidget } from '../widgets/NextClassWidget';
import { scheduleWidget } from '../widgets/ScheduleWidget';
import { calendarWidget } from '../widgets/CalendarWidget';

function publishSnapshot(widget, snapshot) {
  try { widget.updateSnapshot(snapshot); return true; }
  catch { return false; }
}

async function publishAll({ activities, routines, events, birthdays, showDetails, actionError = null }) {
  const day = buildDayWidgetSnapshot({ activities, routines, events });
  const agenda = buildDayAgendaWidgetSnapshot({ activities, routines, events, showDetails });
  const routinesSnapshot = { ...buildRoutinesWidgetSnapshot({ routines }), actionStatus: null, actionError };
  const classSnapshot = { ...buildNextClassWidgetSnapshot({ activities, showDetails }), actionStatus: null, actionError };
  const results = [
    publishSnapshot(dayWidget, { ...day, items: agenda.items }),
    publishSnapshot(routinesWidget, routinesSnapshot),
    publishSnapshot(nextClassWidget, classSnapshot),
    publishSnapshot(scheduleWidget, buildScheduleWidgetSnapshot({ activities, showDetails })),
    publishSnapshot(calendarWidget, buildCalendarWidgetSnapshot({ activities, events, birthdays })),
  ];
  if (results.some((value) => !value)) throw new Error('snapshot-refresh-failed');
}

export async function runWidgetHeadlessAction(taskData = {}) {
  const action = widgetEventToAction({ source: taskData.source, target: taskData.target, timestamp: taskData.timestamp || Date.now() });
  if (!action) return { ok: false, error: 'invalid-action' };

  let activities = await loadJSONStrict(KEYS.activities);
  const [events, birthdays, settings] = await Promise.all([
    loadJSONStrict(KEYS.events), loadJSONStrict(KEYS.birthdays), loadValue(KEYS.settings, {}),
  ]);
  const repository = createRoutineRepository({
    read: () => loadJSONStrict(KEYS.routines),
    write: (items) => saveJSONStrict(KEYS.routines, items),
    createId: () => 'headless-unused',
  });
  const hydrated = await repository.hydrate();
  if (!hydrated.ok) return { ok: false, error: hydrated.error };

  const updateActivity = async (id, patch) => {
    const changed = await mutateCollection(KEYS.activities, (current) => {
      if (!current.some((item) => String(item.id) === String(id))) return null;
      return current.map((item) => String(item.id) === String(id) ? { ...item, ...patch } : item);
    });
    if (changed) activities = activities.map((item) => String(item.id) === String(id) ? { ...item, ...patch } : item);
    return changed;
  };
  const execute = createWidgetDomainExecutor({
    getState: () => ({ activities, routines: repository.getSnapshot().items }),
    toggleRoutineCompletion: repository.toggleCompletion,
    updateActivity,
    cancelNotification: Notif.cancel,
    scheduleClassReminder: syncClassReminder,
  });
  const coordinator = createWidgetActionCoordinator({
    execute,
    refresh: async () => publishAll({
      activities,
      routines: repository.getSnapshot().items,
      events,
      birthdays,
      showDetails: settings?.scheduleWidgetShowDetails === true,
    }),
  });
  const result = await coordinator.dispatch(action);
  if (!result.ok) {
    await publishAll({
      activities,
      routines: repository.getSnapshot().items,
      events,
      birthdays,
      showDetails: settings?.scheduleWidgetShowDetails === true,
      actionError: result.error,
    }).catch(() => undefined);
  }
  return result;
}
