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
  const primary = dark ? '#F2F7F8' : '#172126';
  const muted = dark ? '#A8B7BC' : '#5C6A70';
  const items = Array.isArray(props?.items) ? props.items : [];
  return (
    <Column verticalArrangement="spaceBetween" modifiers={[fillMaxSize(), paddingAll(14), background(dark ? '#151A1E' : '#F4F7F8')]}>
      <Text color="#00C7D9" fontSize={12} fontWeight="700" maxLines={1} overflow="ellipsis">NEXUSDAY · MI DÍA</Text>
      <Text color={muted} fontSize={12} maxLines={1}>{props?.dateLabel || today}</Text>
      {stale ? (
        <Column><Text color={primary} fontSize={17} fontWeight="700" maxLines={1}>Datos pendientes</Text><Text color={muted} fontSize={13}>Abre NexusDay para actualizar.</Text></Column>
      ) : props?.status === 'empty' ? (
        <Text color={primary} fontSize={18} fontWeight="700">Tu día está vacío</Text>
      ) : width >= 260 && items.length ? (
        <Column>{items.slice(0, width >= 330 ? 5 : 3).map((item) => (
          <Text key={`${item.kind}-${item.id}`} color={item.finished ? muted : primary} fontSize={13} maxLines={1} overflow="ellipsis">{item.finished ? '✓ ' : ''}{item.time ? `${item.time} · ` : ''}{item.title}</Text>
        ))}</Column>
      ) : (
        <Column>
          <Text color={primary} fontSize={16} fontWeight="700" maxLines={1}>{props?.nextClass ? `Próxima clase · ${props.nextClass.start}` : 'Sin clases próximas'}</Text>
          <Text color={muted} fontSize={13} maxLines={1}>{props?.pendingRoutineCount ? `${props.pendingRoutineCount} rutinas pendientes` : 'Sin rutinas pendientes'}</Text>
          <Text color={muted} fontSize={13} maxLines={1}>{props?.nextEvent ? `Próximo evento · ${props.nextEvent.time}` : 'Sin eventos próximos'}</Text>
        </Column>
      )}
      <Text color={muted} fontSize={11}>{stale ? 'Información desactualizada' : 'Consulta; usa los widgets dedicados para actuar.'}</Text>
    </Column>
  );
}

export const dayWidget = createWidget('DayWidget', DayWidget, {
  dateKey: '', dateLabel: '', updatedAt: 0, status: 'stale', nextClass: null, pendingRoutineCount: 0, nextEvent: null, items: [],
});
