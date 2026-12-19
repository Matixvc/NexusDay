import { createWidget } from 'expo-widgets';
import { Column, Text, TextButton, LinearProgressIndicator } from '@expo/ui/jetpack-compose';
import { background, fillMaxSize, fillMaxWidth, paddingAll } from '@expo/ui/jetpack-compose/modifiers';

function RoutinesWidget(props, environment) {
  'widget';
  const dark = environment?.colorScheme !== 'light';
  const fallback = dark
    ? { background: '#151A1E', surface: '#151A1E', text: '#F2F7F8', textMuted: '#A8B7BC', accent: '#C4B5FD', accentText: '#0A0A0A', border: '#304047', success: '#B8F2D0', danger: '#FFB4AB' }
    : { background: '#F4F7F8', surface: '#F4F7F8', text: '#172126', textMuted: '#5C6A70', accent: '#6546D7', accentText: '#FFFFFF', border: '#D9DFEA', success: '#176756', danger: '#A32230' };
  const palette = { ...fallback, ...(props?.palette || {}) };
  const items = (Array.isArray(props?.items) ? props.items : []).filter(item => item && typeof item === 'object')
    .slice().sort((a, b) => Number(Boolean(a.completed)) - Number(Boolean(b.completed)));
  const progress = Number.isFinite(Number(props?.progress)) ? Math.max(0, Math.min(1, Number(props.progress))) : 0;
  const primary = items[0] || null;
  const error = Boolean(props?.actionError);
  const empty = props?.status === 'empty' || !primary;
  return (
    <Column verticalArrangement="spaceBetween" modifiers={[fillMaxSize(), paddingAll(8), background(palette.background)]}>
      {error ? (
        <Column>
          <Text color={palette.danger} fontSize={16} fontWeight="700" maxLines={1} overflow="ellipsis">No se pudo guardar</Text>
          <Text color={palette.textMuted} fontSize={11} maxLines={1} overflow="ellipsis">Reintenta desde la rutina</Text>
        </Column>
      ) : empty ? (
        <Column>
          <Text color={palette.text} fontSize={16} fontWeight="700" maxLines={1} overflow="ellipsis">Día libre</Text>
          <Text color={palette.textMuted} fontSize={11} maxLines={1} overflow="ellipsis">Sin rutinas hoy</Text>
        </Column>
      ) : (
        <Column>
          <Text color={palette.text} fontSize={24} fontWeight="700" maxLines={1} overflow="ellipsis">{Math.round(progress * 100)}%</Text>
          <LinearProgressIndicator progress={progress} color={palette.accent} trackColor={palette.border} modifiers={[fillMaxWidth()]} />
        </Column>
      )}
      {!empty ? (
        <TextButton target={primary.target} onClick={() => ({ ...props, actionStatus: 'pending', actionError: null })}>
          <Text textDecoration={primary.completed ? 'lineThrough' : 'none'} color={primary.completed ? palette.textMuted : palette.text} fontSize={12} maxLines={1} overflow="ellipsis">{primary.completed ? 'Marcar pendiente · ' : 'Marcar · '}{primary.name}</Text>
        </TextButton>
      ) : null}
      <TextButton target="nexopen|routines|today">
        <Text color={palette.accent} fontSize={12} fontWeight="700" maxLines={1} overflow="ellipsis">Ver todas</Text>
      </TextButton>
    </Column>
  );
}

export const routinesWidget = createWidget('RoutinesWidget', RoutinesWidget, {
  dateKey: '', updatedAt: 0, status: 'empty', total: 0, completedCount: 0, progress: 0, items: [], actionStatus: null, actionError: null,
});
