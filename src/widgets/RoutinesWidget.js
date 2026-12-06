import { createWidget } from 'expo-widgets';
import { Column, Text, TextButton, LinearProgressIndicator } from '@expo/ui/jetpack-compose';
import { background, fillMaxSize, fillMaxWidth, paddingAll } from '@expo/ui/jetpack-compose/modifiers';

function RoutinesWidget(props, environment) {
  'widget';
  const dark = environment?.colorScheme !== 'light';
  const width = environment?.widgetSize?.width || 240;
  const height = environment?.widgetSize?.height || 240;
  const compact = width < 220 || height < 190;
  const surface = dark ? '#151A1E' : '#F4F7F8';
  const primary = dark ? '#F2F7F8' : '#172126';
  const muted = dark ? '#A8B7BC' : '#5C6A70';
  const accent = (dark ? '#C4B5FD' : '#6546D7');
  const items = (Array.isArray(props?.items) ? props.items : []).filter(item => item && typeof item === 'object')
    .slice().sort((a, b) => Number(Boolean(a.completed)) - Number(Boolean(b.completed)));
  const progress = Number.isFinite(Number(props?.progress)) ? Math.max(0, Math.min(1, Number(props.progress))) : 0;
  const pageSize = Math.max(1, Math.min(5, Math.floor((height - 160) / 44)));
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const requestedPage = Number.isFinite(Number(props?.page)) ? Math.floor(Number(props.page)) : 0;
  const page = Math.max(0, Math.min(pageCount - 1, requestedPage));
  const visible = items.slice(page * pageSize, (page + 1) * pageSize);
  return (
    <Column verticalArrangement="spaceBetween" modifiers={[fillMaxSize(), paddingAll(14), background(surface)]}>
      <Column modifiers={[paddingAll(4)]}>
        <Text color={accent} fontSize={12} fontWeight="700">Rutinas</Text>
        <Text color={muted} fontSize={12}>{props?.completedCount || 0} de {props?.total || 0} completadas</Text>
      </Column>
      <LinearProgressIndicator progress={progress} color={accent} trackColor={dark ? '#304047' : '#D5E2E5'} modifiers={[fillMaxWidth()]} />
      {props?.actionStatus === 'pending' ? <Text color="#F4C95D" fontSize={12}>Guardando cambio…</Text> : null}
      {props?.actionError ? <Text color={dark ? '#FFB4AB' : '#A32230'} fontSize={12}>No se guardó · Reintenta</Text> : null}
      {props?.status === 'empty' ? (
        <Column><Text color={primary} fontSize={18} fontWeight="700">Día libre</Text></Column>
      ) : compact ? (
        <Column><Text color={primary} fontSize={24} fontWeight="700">{Math.round(progress * 100)}%</Text><Text color={muted} fontSize={13}>Completado hoy</Text></Column>
      ) : (
        <Column>
          {visible.map((item) => (
            <TextButton key={item.id} target={item.target} onClick={() => ({ ...props, actionStatus: 'pending', actionError: null })}>
              <Column modifiers={[paddingAll(8)]}><Text textDecoration={item.completed ? 'lineThrough' : 'none'} color={item.completed ? muted : primary} fontSize={13} maxLines={1} overflow="ellipsis">{item.completed ? '✓ ' : '○ '}{item.name}</Text></Column>
            </TextButton>
          ))}
        </Column>
      )}
      {!compact && pageCount > 1 ? <TextButton onClick={() => ({ ...props, page: (page + 1) % pageCount })}><Column modifiers={[paddingAll(8)]}><Text color={accent} fontSize={12}>Siguiente · {page + 1}/{pageCount}</Text></Column></TextButton> : <TextButton target="nexopen|routines|today"><Column modifiers={[paddingAll(8)]}><Text color={accent} fontSize={12}>Ver rutinas</Text></Column></TextButton>}
    </Column>
  );
}

export const routinesWidget = createWidget('RoutinesWidget', RoutinesWidget, {
  dateKey: '', updatedAt: 0, status: 'empty', total: 0, completedCount: 0, progress: 0, items: [], actionStatus: null, actionError: null,
});
