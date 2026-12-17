import { createWidget } from 'expo-widgets';
import { Column, Row, Text, TextButton } from '@expo/ui/jetpack-compose';
import { background, fillMaxSize, paddingAll } from '@expo/ui/jetpack-compose/modifiers';

function NextClassWidget(props, environment) {
  'widget';
  const dark = environment?.colorScheme !== 'light';
  const fallback = dark
    ? { background: '#151A1E', surface: '#151A1E', text: '#F2F7F8', textMuted: '#A8B7BC', accent: '#C4B5FD', accentText: '#0A0A0A', border: '#304047', success: '#B8F2D0', danger: '#FFB4AB' }
    : { background: '#F4F7F8', surface: '#F4F7F8', text: '#172126', textMuted: '#5C6A70', accent: '#6546D7', accentText: '#FFFFFF', border: '#D9DFEA', success: '#176756', danger: '#A32230' };
  const palette = { ...fallback, ...(props?.palette || {}) };
  const accent = props?.state === 'current' ? palette.success : palette.accent;
  const item = props?.classItem;
  const empty = props?.status === 'empty' || !item;
  const finished = props?.state === 'finished';
  const suspended = props?.state === 'suspended';
  const error = Boolean(props?.actionError);
  const stateLabel = error ? 'Error'
    : empty ? 'Sin clases'
      : props?.state === 'current' ? 'En curso'
        : suspended ? 'Suspendida'
          : finished ? 'Finalizada'
            : 'Próxima';
  const title = error ? 'No se pudo guardar'
    : empty ? 'Hoy está libre'
      : item.title || 'Clase';
  const time = error ? 'Reintenta más tarde'
    : empty ? 'No hay horario'
      : `${item.start || '--:--'} – ${item.end || '--:--'}`;
  const showAction = item && !finished && (props?.state !== 'suspended' || props?.actionError);
  const confirming = showAction && props?.confirmationTarget === item.target;
  return (
    <Column verticalArrangement="spaceBetween" modifiers={[fillMaxSize(), paddingAll(12), background(palette.background)]}>
      <Text color={accent} fontSize={12} fontWeight="700" maxLines={1} overflow="ellipsis">{stateLabel}</Text>
      <Text textDecoration={finished ? 'lineThrough' : 'none'} color={finished ? palette.textMuted : palette.text} fontSize={16} fontWeight="700" maxLines={1} overflow="ellipsis">{title}</Text>
      <Text color={palette.textMuted} fontSize={11} maxLines={1} overflow="ellipsis">{time}</Text>
      {!empty && item.location && !error ? (
        <Text color={palette.textMuted} fontSize={11} maxLines={1} overflow="ellipsis">{item.location}</Text>
      ) : null}
      {showAction ? (
        confirming ? (
          <Row horizontalArrangement="spaceBetween">
            <TextButton target={item.target} onClick={() => ({ ...props, actionStatus: 'pending', actionError: null })}>
              <Text color={palette.danger} fontSize={12} maxLines={1} overflow="ellipsis">Sí, suspender</Text>
            </TextButton>
            <TextButton target="cancel-suspension" onClick={() => ({ ...props, confirmationTarget: null })}>
              <Text color={palette.textMuted} fontSize={12} maxLines={1} overflow="ellipsis">Cancelar</Text>
            </TextButton>
          </Row>
        ) : (
          <TextButton target="confirm-suspension" onClick={() => ({ ...props, confirmationTarget: item.target })}>
            <Text color={accent} fontSize={12} fontWeight="700" maxLines={1} overflow="ellipsis">Suspender hoy</Text>
          </TextButton>
        )
      ) : null}
    </Column>
  );
}

export const nextClassWidget = createWidget('NextClassWidget', NextClassWidget, {
  dateKey: '', updatedAt: 0, status: 'empty', state: 'empty', allFinished: false, classItem: null, confirmationTarget: null, actionStatus: null, actionError: null,
});
