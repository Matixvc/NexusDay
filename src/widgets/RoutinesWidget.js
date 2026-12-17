import { createWidget } from 'expo-widgets';
import { Column, Text, TextButton, LinearProgressIndicator } from '@expo/ui/jetpack-compose';
import { background, fillMaxSize, fillMaxWidth, paddingAll } from '@expo/ui/jetpack-compose/modifiers';

function RoutinesWidget(props, environment) {
  'widget';
  const dark = environment?.colorScheme !== 'light';
  const width = environment?.widgetSize?.width || 240;
  const height = environment?.widgetSize?.height || 240;
  const compact = width < 220 || height < 190;
  const fallback = dark
    ? { background: '#151A1E', surface: '#151A1E', text: '#F2F7F8', textMuted: '#A8B7BC', accent: '#C4B5FD', accentText: '#0A0A0A', border: '#304047', success: '#B8F2D0', danger: '#FFB4AB' }
    : { background: '#F4F7F8', surface: '#F4F7F8', text: '#172126', textMuted: '#5C6A70', accent: '#6546D7', accentText: '#FFFFFF', border: '#D9DFEA', success: '#176756', danger: '#A32230' };
  const palette = { ...fallback, ...(props?.palette || {}) };
  const items = (Array.isArray(props?.items) ? props.items : []).filter(item => item && typeof item === 'object')
    .slice().sort((a, b) => Number(Boolean(a.completed)) - Number(Boolean(b.completed)));
  const progress = Number.isFinite(Number(props?.progress)) ? Math.max(0, Math.min(1, Number(props.progress))) : 0;
  const pageSize = Math.max(1, Math.min(5, Math.floor((height - 160) / 44)));
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const requestedPage = Number.isFinite(Number(props?.page)) ? Math.floor(Number(props.page)) : 0;
  const page = Math.max(0, Math.min(pageCount - 1, requestedPage));
  const visible = items.slice(page * pageSize, (page + 1) * pageSize);
  return (
    <Column verticalArrangement="spaceBetween" modifiers={[fillMaxSize(), paddingAll(14), background(palette.background)]}>
      <Column modifiers={[paddingAll(4)]}>
        <Text color={palette.accent} fontSize={12} fontWeight="700">Rutinas</Text>
        <Text color={palette.textMuted} fontSize={12}>{props?.completedCount || 0} de {props?.total || 0} completadas</Text>
      </Column>
      <LinearProgressIndicator progress={progress} color={palette.accent} trackColor={palette.border} modifiers={[fillMaxWidth()]} />
      {props?.actionStatus === 'pending' ? <Text color={palette.accent} fontSize={12}>Guardando cambio…</Text> : null}
      {props?.actionError ? <Text color={palette.danger} fontSize={12}>No se guardó · Reintenta</Text> : null}
      {props?.status === 'empty' ? (
        <Column><Text color={palette.text} fontSize={18} fontWeight="700">Día libre</Text></Column>
      ) : compact ? (
        <Column><Text color={palette.text} fontSize={24} fontWeight="700">{Math.round(progress * 100)}%</Text><Text color={palette.textMuted} fontSize={13}>Completado hoy</Text></Column>
      ) : (
        <Column>
          {visible.map((item) => (
            <TextButton key={item.id} target={item.target} onClick={() => ({ ...props, actionStatus: 'pending', actionError: null })}>
              <Column modifiers={[paddingAll(8)]}><Text textDecoration={item.completed ? 'lineThrough' : 'none'} color={item.completed ? palette.textMuted : palette.text} fontSize={13} maxLines={1} overflow="ellipsis">{item.completed ? '✓ ' : '○ '}{item.name}</Text></Column>
            </TextButton>
          ))}
        </Column>
      )}
      {!compact && pageCount > 1 ? <TextButton onClick={() => ({ ...props, page: (page + 1) % pageCount })}><Column modifiers={[paddingAll(8)]}><Text color={palette.accent} fontSize={12}>Siguiente · {page + 1}/{pageCount}</Text></Column></TextButton> : <TextButton target="nexopen|routines|today"><Column modifiers={[paddingAll(8)]}><Text color={palette.accent} fontSize={12}>Ver rutinas</Text></Column></TextButton>}
    </Column>
  );
}

export const routinesWidget = createWidget('RoutinesWidget', RoutinesWidget, {
  dateKey: '', updatedAt: 0, status: 'empty', total: 0, completedCount: 0, progress: 0, items: [], actionStatus: null, actionError: null,
});
