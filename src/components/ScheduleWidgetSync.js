import { useEffect, useMemo, useSyncExternalStore } from 'react';
import { AppState, Platform } from 'react-native';
import { useAppData } from '../context/AppDataContext';
import { buildScheduleWidgetSnapshot } from '../services/scheduleWidgetSnapshot';
import { buildDayWidgetSnapshot } from '../services/dayWidgetSnapshot';
import { buildDayAgendaWidgetSnapshot, buildNextClassWidgetSnapshot, buildRoutinesWidgetSnapshot } from '../services/widgetSnapshots';
import { buildNotesWidgetSnapshot, buildQuickNoteSnapshot, buildStickyNoteSnapshot } from '../services/widgetNotesSnapshots';
import { buildCalendarWidgetWindow } from '../services/widgetCalendarMonth';
import { widgetRegistry } from '../services/widgetPersistence';
import { buildWidgetPalette } from '../services/widgetPalette';
import { useAccentTheme } from '../context/ThemeContext';

let publishing = false;
const publishedSignatures = new Map();

function safePublish(name, callback) {
  try { callback(); return true; } catch { console.warn(`[widget:${name}] publication failed`); return false; }
}

export function getWidgetContentSignature(snapshot) {
  const { updatedAt, ...content } = snapshot || {};
  // Calendar windows carry one generated timestamp per month as well as the root.
  if (Array.isArray(content.months)) {
    content.months = content.months.map(({ updatedAt: monthUpdatedAt, ...month }) => month);
  }
  return JSON.stringify(content);
}

function publishIfChanged(name, widget, snapshot) {
  const signature = getWidgetContentSignature(snapshot);
  if (publishedSignatures.get(name) === signature) return false;
  const published = safePublish(name, () => widget.updateSnapshot(snapshot));
  if (published) publishedSignatures.set(name, signature);
  return published;
}

export function publish(activities, routines, events, birthdays, notesOrShowDetails = [], showDetailsOrModules = false, widgetModules, configurations = [], palette = buildWidgetPalette()) {
  const legacyCall = typeof notesOrShowDetails === 'boolean';
  const notes = legacyCall ? [] : notesOrShowDetails;
  const showDetails = legacyCall ? notesOrShowDetails : showDetailsOrModules;
  if (legacyCall) widgetModules = showDetailsOrModules;
  if (publishing) return false;
  publishing = true;
  try {
    const scheduleWidget = widgetModules?.scheduleWidget || require('../widgets/ScheduleWidget').scheduleWidget;
    const dayWidget = widgetModules?.dayWidget || require('../widgets/DayWidget').dayWidget;
    const calendarWidget = widgetModules?.calendarWidget || require('../widgets/CalendarWidget').calendarWidget;
    const routinesWidget = widgetModules?.routinesWidget || require('../widgets/RoutinesWidget').routinesWidget;
    const nextClassWidget = widgetModules?.nextClassWidget || require('../widgets/NextClassWidget').nextClassWidget;
    const quickNoteWidget = widgetModules?.quickNoteWidget || require('../widgets/QuickNoteWidget').quickNoteWidget;
    const notesWidget = widgetModules?.notesWidget || require('../widgets/NotesWidget').notesWidget;
    const stickyNoteWidget = widgetModules?.stickyNoteWidget || require('../widgets/StickyNoteWidget').stickyNoteWidget;
    const daySnapshot = buildDayWidgetSnapshot({ activities, routines, events });
    const configuration = (type) => configurations.find(item => item.instanceId === `studio:${type}`) || {};
    const notesConfiguration = configuration('notes');
    const pageSize = notesConfiguration.presentation === 'large' ? 1 : notesConfiguration.presentation === 'small-3' ? 3 : 2;
    const dayAgenda = buildDayAgendaWidgetSnapshot({ activities, routines, events, showDetails });
    const withPalette = (snapshot) => ({ ...snapshot, palette });
    publishIfChanged('schedule', scheduleWidget, withPalette(buildScheduleWidgetSnapshot({ activities, showDetails })));
    publishIfChanged('day', dayWidget, withPalette({ ...daySnapshot, items: dayAgenda.items }));
    publishIfChanged('calendar', calendarWidget, withPalette(buildCalendarWidgetWindow({ activities, events, birthdays, categories: configuration('calendar').categories })));
    publishIfChanged('routines', routinesWidget, withPalette(buildRoutinesWidgetSnapshot({ routines })));
    publishIfChanged('next-class', nextClassWidget, withPalette(buildNextClassWidgetSnapshot({ activities, showDetails })));
    publishIfChanged('quick-note', quickNoteWidget, withPalette(buildQuickNoteSnapshot()));
    publishIfChanged('notes', notesWidget, withPalette(buildNotesWidgetSnapshot({ notes, pageSize, filter: notesConfiguration.filter })));
    publishIfChanged('sticky-note', stickyNoteWidget, withPalette(buildStickyNoteSnapshot({ notes, configuration: configuration('sticky-note') })));
  } finally { publishing = false; }
  return true;
}

export default function ScheduleWidgetSync() {
  const { activities, routines, events, birthdays, notes, settings, hydrated } = useAppData();
  const { accentId, surfaceId } = useAccentTheme();
  const palette = useMemo(() => buildWidgetPalette(surfaceId, accentId), [surfaceId, accentId]);
  const registry = useSyncExternalStore(widgetRegistry.subscribe, widgetRegistry.getSnapshot, widgetRegistry.getSnapshot);
  useEffect(() => { if (!registry.hydrated && !registry.busy) void widgetRegistry.hydrate(); }, [registry.hydrated, registry.busy]);

  useEffect(() => {
    if (Platform.OS !== 'android' || !hydrated || !registry.hydrated || registry.error) return undefined;
    const showDetails = settings?.scheduleWidgetShowDetails === true;
    let dayTimer;
    let disposed = false;
    const update = () => publish(activities, routines, events, birthdays, notes, showDetails, undefined, registry.instances, palette);
    const scheduleMidnightRefresh = () => {
      clearTimeout(dayTimer);
      const now = new Date();
      const midnight = new Date(now);
      midnight.setDate(midnight.getDate() + 1);
      midnight.setHours(0, 0, 0, 1500);
      dayTimer = setTimeout(() => {
        if (disposed) return;
        update();
        scheduleMidnightRefresh();
      }, Math.max(1000, midnight.getTime() - now.getTime()));
    };

    update();
    scheduleMidnightRefresh();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        update();
        scheduleMidnightRefresh();
      }
    });

    return () => {
      disposed = true;
      clearTimeout(dayTimer);
      subscription.remove();
    };
  }, [activities, routines, events, birthdays, notes, hydrated, settings?.scheduleWidgetShowDetails, registry.hydrated, registry.error, registry.instances, palette]);

  return null;
}
