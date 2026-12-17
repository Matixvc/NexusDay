import { createWidget } from 'expo-widgets';
import { Column, Text } from '@expo/ui/jetpack-compose';
import { background, fillMaxSize, paddingAll } from '@expo/ui/jetpack-compose/modifiers';

function DayWidget(props, environment) {
  'widget';
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const stale = props?.dateKey !== today;
  const dark = environment?.colorScheme !== 'light';
  const width = environment?.widgetSize?.width || 240;
  const height = environment?.widgetSize?.height || 240;
  const fallback = dark
    ? { background: '#151A1E', surface: '#151A1E', text: '#F2F7F8', textMuted: '#A8B7BC', accent: '#C4B5FD', accentText: '#0A0A0A', border: '#304047', success: '#B8F2D0', danger: '#FFB4AB' }
    : { background: '#F4F7F8', surface: '#F4F7F8', text: '#172126', textMuted: '#5C6A70', accent: '#6546D7', accentText: '#FFFFFF', border: '#D9DFEA', success: '#176756', danger: '#A32230' };
  const palette = { ...fallback, ...(props?.palette || {}) };
  const items = Array.isArray(props?.items) ? props.items : [];
  return (
    <Column verticalArrangement="spaceBetween" modifiers={[fillMaxSize(), paddingAll(14), background(palette.background)]}>
      <Text color={palette.accent} fontSize={12} fontWeight="700" maxLines={1} overflow="ellipsis">Mi día</Text>
      <Text color={palette.textMuted} fontSize={12} maxLines={1}>{props?.dateLabel || today}</Text>
      {stale ? (
        <Column><Text color={palette.text} fontSize={17} fontWeight="700" maxLines={1}>Datos pendientes</Text><Text color={palette.textMuted} fontSize={13}>Abre la app para actualizar.</Text></Column>
      ) : props?.status === 'empty' ? (
        <Text color={palette.text} fontSize={18} fontWeight="700">Día libre</Text>
      ) : items.length ? (
        <Column>{items.slice(0, Math.max(1, Math.min(width >= 330 ? 6 : 4, Math.floor((height - 90) / 28)))).map((item) => (
          <Text textDecoration={item.kind === 'routine' && item.finished ? 'lineThrough' : 'none'} key={`${item.kind}-${item.id}`} color={item.finished ? palette.textMuted : palette.text} fontSize={13} maxLines={2} overflow="ellipsis">{item.kind === 'class' ? 'Clase · ' : item.kind === 'routine' ? 'Rutina · ' : 'Evento · '}{item.time ? `${item.time} · ` : ''}{item.title}{item.finished && item.kind !== 'routine' ? ' · Pasada' : ''}</Text>
        ))}</Column>
      ) : (
        <Column>
          <Text color={palette.text} fontSize={16} fontWeight="700" maxLines={1}>{props?.nextClass ? `Próxima clase · ${props.nextClass.start}` : 'Sin clases próximas'}</Text>
          <Text color={palette.textMuted} fontSize={13} maxLines={1}>{props?.pendingRoutineCount ? `${props.pendingRoutineCount} rutinas pendientes` : 'Sin rutinas pendientes'}</Text>
          <Text color={palette.textMuted} fontSize={13} maxLines={1}>{props?.nextEvent ? `Próximo evento · ${props.nextEvent.time}` : 'Sin eventos próximos'}</Text>
        </Column>
      )}
      <Text color={palette.textMuted} fontSize={11}>{stale ? 'Información desactualizada' : 'Hoy'}</Text>
    </Column>
  );
}

export const dayWidget = createWidget('DayWidget', DayWidget, {
  dateKey: '', dateLabel: '', updatedAt: 0, status: 'stale', nextClass: null, pendingRoutineCount: 0, nextEvent: null, items: [],
});
