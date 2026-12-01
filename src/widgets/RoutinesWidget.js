import { createWidget } from 'expo-widgets';
import { Column, Row, Text, TextButton, LinearProgressIndicator } from '@expo/ui/jetpack-compose';
import { background, fillMaxSize, fillMaxWidth, paddingAll } from '@expo/ui/jetpack-compose/modifiers';

function RoutinesWidget(props, environment) {
  'widget';
  const dark = environment?.colorScheme !== 'light';
  const width = environment?.widgetSize?.width || 240;
  const compact = width < 220;
  const surface = dark ? '#151A1E' : '#F4F7F8';
  const primary = dark ? '#F2F7F8' : '#172126';
  const muted = dark ? '#A8B7BC' : '#5C6A70';
  const accent = '#00C7D9';
  const items = Array.isArray(props?.items) ? props.items : [];
  const visible = items.slice(0, width >= 320 ? 5 : 3);
  return (
    <Column verticalArrangement="spaceBetween" modifiers={[fillMaxSize(), paddingAll(14), background(surface)]}>
      <Row horizontalArrangement="spaceBetween">
        <Text color={accent} fontSize={12} fontWeight="700">NEX · RUTINAS</Text>
        <Text color={muted} fontSize={12}>{props?.completedCount || 0}/{props?.total || 0}</Text>
      </Row>
      <LinearProgressIndicator progress={Number(props?.progress || 0)} color={accent} trackColor={dark ? '#304047' : '#D5E2E5'} modifiers={[fillMaxWidth()]} />
      {props?.actionStatus === 'pending' ? <Text color="#F4C95D" fontSize={12}>Guardando cambio…</Text> : null}
      {props?.actionError ? <Text color="#FF8A80" fontSize={12}>No se pudo guardar. Toca para reintentar.</Text> : null}
      {props?.status === 'empty' ? (
        <Column><Text color={primary} fontSize={18} fontWeight="700">Día libre</Text><Text color={muted} fontSize={13}>No tienes rutinas para hoy.</Text></Column>
      ) : compact ? (
        <Column><Text color={primary} fontSize={28} fontWeight="800">{Math.round(Number(props?.progress || 0) * 100)}%</Text><Text color={muted} fontSize={13}>Completado hoy</Text></Column>
      ) : (
        <Column>
          {visible.map((item) => (
            <TextButton key={item.id} target={item.target} onClick={() => ({ ...props, actionStatus: 'pending', actionError: null })}>
              <Text color={item.completed ? muted : primary} fontSize={13} maxLines={1} overflow="ellipsis">{item.completed ? '✓ ' : '○ '}{item.name}</Text>
            </TextButton>
          ))}
        </Column>
      )}
      <Text color={muted} fontSize={11}>{props?.dateKey || 'Hoy'}</Text>
    </Column>
  );
}

export const routinesWidget = createWidget('RoutinesWidget', RoutinesWidget, {
  dateKey: '', updatedAt: 0, status: 'empty', total: 0, completedCount: 0, progress: 0, items: [], actionStatus: null, actionError: null,
});
