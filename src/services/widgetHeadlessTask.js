import { routineStore } from './routineStore';
import { KEYS, loadJSONStrict, loadValue, mutateCollection } from './storage';
import { createWidgetActionCoordinator } from './widgetSystem';
import { createWidgetDomainExecutor, widgetEventToAction } from './widgetDomainActions';
import { buildDayAgendaWidgetSnapshot, buildNextClassWidgetSnapshot, buildRoutinesWidgetSnapshot } from './widgetSnapshots';
import { buildDayWidgetSnapshot } from './dayWidgetSnapshot';
import { buildScheduleWidgetSnapshot } from './scheduleWidgetSnapshot';
import { buildCalendarWidgetWindow } from './widgetCalendarMonth';
import { syncClassReminder } from './reminders';
import * as Notif from './notifications';
import { dayWidget } from '../widgets/DayWidget';
import { routinesWidget } from '../widgets/RoutinesWidget';
import { nextClassWidget } from '../widgets/NextClassWidget';
import { scheduleWidget } from '../widgets/ScheduleWidget';
import { calendarWidget } from '../widgets/CalendarWidget';
import { widgetRegistry } from './widgetPersistence';
import { buildWidgetPalette } from './widgetPalette';

function publishSnapshot(widget, snapshot) {
  try { widget.updateSnapshot(snapshot); return true; }
  catch { return false; }
}

async function publishAll({ activities, routines, events, birthdays, showDetails, actionError = null, palette = buildWidgetPalette() }) {
  if (!widgetRegistry.getSnapshot().hydrated) await widgetRegistry.hydrate();
  const registry = widgetRegistry.getSnapshot();
  const categories = registry.instances.find(item => item.instanceId === 'studio:calendar')?.categories;
  const day = buildDayWidgetSnapshot({ activities, routines, events });
  const agenda = buildDayAgendaWidgetSnapshot({ activities, routines, events, showDetails });
  const routinesSnapshot = { ...buildRoutinesWidgetSnapshot({ routines }), actionStatus: null, actionError };
  const classSnapshot = { ...buildNextClassWidgetSnapshot({ activities, showDetails }), actionStatus: null, actionError };
  const withPalette = (snapshot) => ({ ...snapshot, palette });
  const results = [
    publishSnapshot(dayWidget, withPalette({ ...day, items: agenda.items })),
    publishSnapshot(routinesWidget, withPalette(routinesSnapshot)),
    publishSnapshot(nextClassWidget, withPalette(classSnapshot)),
    publishSnapshot(scheduleWidget, withPalette(buildScheduleWidgetSnapshot({ activities, showDetails }))),
    !registry.error && publishSnapshot(calendarWidget, withPalette(buildCalendarWidgetWindow({ activities, events, birthdays, categories }))),
  ];
  if (results.some((value) => !value)) throw new Error('snapshot-refresh-failed');
}

let actionQueue = Promise.resolve();
export function runWidgetHeadlessAction(taskData = {}) {
  const task = actionQueue.then(() => executeHeadlessAction(taskData));
  actionQueue = task.catch(() => undefined);
  return task;
}

async function executeHeadlessAction(taskData) {
  const action = widgetEventToAction({ source: taskData.source, target: taskData.target, timestamp: taskData.timestamp || Date.now() });
  if (!action) return { ok: false, error: 'invalid-action' };

  let activities = await loadJSONStrict(KEYS.activities);
  const [events, birthdays, settings, accentId, surfaceId] = await Promise.all([
    loadJSONStrict(KEYS.events), loadJSONStrict(KEYS.birthdays), loadValue(KEYS.settings, {}),
    loadValue(KEYS.accent, null), loadValue(KEYS.surface, null),
  ]);
  const palette = buildWidgetPalette(surfaceId, accentId);
  const repository = routineStore;
  const hydrated = await repository.hydrate();
  if (!hydrated.ok) return { ok: false, error: hydrated.error };

  const updateActivity = async (id, patch) => {
    let confirmed;
    const changed = await mutateCollection(KEYS.activities, (current) => {
      if (!current.some((item) => String(item.id) === String(id))) return null;
      confirmed = current.map((item) => String(item.id) === String(id)
        ? { ...item, ...patch, ...(patch.suspended ? { suspended: { ...item.suspended, ...patch.suspended } } : {}) } : item);
      return confirmed;
    });
    if (changed) activities = confirmed;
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
      palette,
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
      palette,
    }).catch(() => undefined);
  }
  return result;
}
