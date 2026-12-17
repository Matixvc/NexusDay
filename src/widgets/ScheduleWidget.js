import { createWidget } from 'expo-widgets';
import { Column, Text } from '@expo/ui/jetpack-compose';
import { background, fillMaxSize, paddingAll } from '@expo/ui/jetpack-compose/modifiers';

function ScheduleWidget(props, environment) {
  'widget';

  const current = new Date();
  const localDateKey = `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}-${String(current.getDate()).padStart(2, '0')}`;
  const stale = props?.dateKey !== localDateKey;
  const dark = environment?.colorScheme !== 'light';
  const fallback = dark
    ? { background: '#151A1E', surface: '#151A1E', text: '#F2F7F8', textMuted: '#A8B7BC', accent: '#B8F2D0', accentText: '#0A0A0A', border: '#304047', success: '#B8F2D0', danger: '#FFB4AB' }
    : { background: '#F4F7F8', surface: '#F4F7F8', text: '#172126', textMuted: '#5C6A70', accent: '#176756', accentText: '#FFFFFF', border: '#D9DFEA', success: '#176756', danger: '#A32230' };
  const palette = { ...fallback, ...(props?.palette || {}) };
  const currentClass = props?.currentClass;
  const nextClass = props?.nextClass;
  const state = stale ? 'pending'
    : props?.status === 'error' ? 'error'
      : props?.status === 'empty' ? 'empty'
        : props?.status === 'free' ? 'free'
          : props?.status === 'suspended' ? 'suspended'
            : currentClass ? 'current'
              : nextClass ? 'next'
                : 'finished';
  const stateLabel = state === 'current' ? 'En curso'
    : state === 'next' ? 'Próxima'
      : state === 'free' ? 'Libre hoy'
        : state === 'suspended' ? 'Suspendido'
          : state === 'error' ? 'Error'
            : state === 'pending' ? 'Pendiente'
              : state === 'empty' ? 'Sin horario'
                : 'Finalizado';
  const title = state === 'current' ? (currentClass?.title || 'Clase actual')
    : state === 'next' ? (nextClass?.title || 'Próxima clase')
      : state === 'free' ? 'No hay clases'
        : state === 'suspended' ? 'Clases suspendidas'
          : state === 'error' ? 'No se pudo actualizar'
            : state === 'pending' ? 'Horario pendiente'
              : state === 'empty' ? 'Sin clases'
                : 'Terminaste tus clases';
  const item = state === 'current' ? currentClass : state === 'next' ? nextClass : null;
  const detail = item
    ? `${item.start || '--:--'} – ${item.end || '--:--'}${item.location ? ` · ${item.location}` : ''}`
    : state === 'free' ? 'No hay clases programadas'
      : state === 'suspended' ? 'No tienes clases activas hoy'
        : state === 'error' ? 'Reintenta al abrir la app'
          : state === 'pending' ? 'Abre la app para actualizar'
            : state === 'empty' ? 'Añade tu primera clase'
              : 'No quedan clases';

  return (
    <Column
      verticalArrangement="spaceBetween"
      modifiers={[fillMaxSize(), paddingAll(12), background(palette.background)]}
    >
      <Text color={palette.textMuted} fontSize={11} maxLines={1} overflow="ellipsis">
        MI HORARIO · {props?.dateLabel || localDateKey}
      </Text>
      <Text color={palette.accent} fontSize={12} fontWeight="700" maxLines={1} overflow="ellipsis">
        {stateLabel}
      </Text>
      <Text color={palette.text} fontSize={16} fontWeight="700" maxLines={2} overflow="ellipsis">
        {title}
      </Text>
      <Text color={palette.textMuted} fontSize={11} maxLines={1} overflow="ellipsis">
        {detail}
      </Text>
    </Column>
  );
}

export const scheduleWidget = createWidget('ScheduleWidget', ScheduleWidget, {
  dateKey: '',
  updatedAt: 0,
  status: 'stale',
  classes: [],
  nextClass: null,
});
