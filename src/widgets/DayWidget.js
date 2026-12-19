import { createWidget } from 'expo-widgets';
import { Column, Text } from '@expo/ui/jetpack-compose';
import { background, fillMaxSize, paddingAll } from '@expo/ui/jetpack-compose/modifiers';

function DayWidget(props, environment) {
  'widget';
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const stale = props?.dateKey !== today;
  const dark = environment?.colorScheme !== 'light';
  const fallback = dark
    ? { background: '#151A1E', surface: '#151A1E', text: '#F2F7F8', textMuted: '#A8B7BC', accent: '#C4B5FD', accentText: '#0A0A0A', border: '#304047', success: '#B8F2D0', danger: '#FFB4AB' }
    : { background: '#F4F7F8', surface: '#F4F7F8', text: '#172126', textMuted: '#5C6A70', accent: '#6546D7', accentText: '#FFFFFF', border: '#D9DFEA', success: '#176756', danger: '#A32230' };
  const palette = { ...fallback, ...(props?.palette || {}) };
  const items = Array.isArray(props?.items) ? props.items : [];
  const nextItem = items.find((item) => item && !item.finished)
    || (props?.nextClass ? { kind: 'class', time: props.nextClass.start, title: props.nextClass.title || 'Próxima clase' } : null)
    || (props?.nextEvent ? { kind: 'event', time: props.nextEvent.time, title: props.nextEvent.title || 'Próximo evento' } : null);
  const pendingCount = Number.isFinite(Number(props?.pendingCount))
    ? Number(props.pendingCount)
    : (Number.isFinite(Number(props?.pendingRoutineCount))
      ? Number(props.pendingRoutineCount)
      : items.filter((item) => item && !item.finished).length);
  const error = props?.status === 'error';
  const empty = props?.status === 'empty' || (!stale && !error && !nextItem);
  return (
    <Column verticalArrangement="spaceBetween" modifiers={[fillMaxSize(), paddingAll(8), background(palette.background)]}>
      <Text color={palette.accent} fontSize={11} fontWeight="700" maxLines={1} overflow="ellipsis">Hoy · {props?.dateLabel || today}</Text>
      {stale || error ? (
        <Column>
          <Text color={palette.text} fontSize={16} fontWeight="700" maxLines={1} overflow="ellipsis">{error ? 'No se pudo actualizar' : 'Datos pendientes'}</Text>
          <Text color={palette.textMuted} fontSize={11} maxLines={1} overflow="ellipsis">{error ? 'Reintenta al abrir la app' : 'Abre la app para actualizar'}</Text>
        </Column>
      ) : empty ? (
        <Column>
          <Text color={palette.text} fontSize={16} fontWeight="700" maxLines={1} overflow="ellipsis">Día libre</Text>
          <Text color={palette.textMuted} fontSize={11} maxLines={1} overflow="ellipsis">No hay actividades</Text>
        </Column>
      ) : (
        <Column>
          <Text color={palette.text} fontSize={16} fontWeight="700" maxLines={1} overflow="ellipsis">{nextItem.title || 'Próxima actividad'}</Text>
          <Text color={palette.textMuted} fontSize={11} maxLines={1} overflow="ellipsis">{nextItem.time || '--:--'}</Text>
        </Column>
      )}
      <Text color={palette.textMuted} fontSize={11} maxLines={1} overflow="ellipsis">{empty ? 'Sin pendientes' : `${pendingCount} pendientes`}</Text>
    </Column>
  );
}

export const dayWidget = createWidget('DayWidget', DayWidget, {
  dateKey: '', dateLabel: '', updatedAt: 0, status: 'stale', nextClass: null, pendingRoutineCount: 0, nextEvent: null, items: [],
});
