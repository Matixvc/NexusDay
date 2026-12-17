import { createWidget } from 'expo-widgets';
import { Column, Text, TextButton } from '@expo/ui/jetpack-compose';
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
  const finished = props?.state === 'finished';
  const stateLabel = props?.state === 'current' ? 'EN CURSO' : props?.state === 'suspended' ? 'SUSPENDIDA' : finished ? 'FINALIZADA' : 'PRÓXIMA CLASE';
  return (
    <Column verticalArrangement="spaceBetween" modifiers={[fillMaxSize(), paddingAll(14), background(palette.background)]}>
      <Column modifiers={[paddingAll(4)]}><Text color={accent} fontSize={12} fontWeight="700">Clase</Text><Text color={palette.textMuted} fontSize={11}>Hoy</Text></Column>
      {props?.status === 'empty' || !item ? (
        <Column><Text color={palette.text} fontSize={18} fontWeight="700">Sin clases hoy</Text></Column>
      ) : (
        <Column>
          {props?.allFinished ? <Text color={palette.textMuted} fontSize={12}>Clases finalizadas por hoy</Text> : <Text color={accent} fontSize={12} fontWeight="700">{stateLabel}</Text>}
          <Text textDecoration={finished ? 'lineThrough' : 'none'} color={finished ? palette.textMuted : palette.text} fontSize={17} fontWeight="700" maxLines={1} overflow="ellipsis">{item.title || 'Clase'}</Text>
          <Text color={palette.textMuted} fontSize={13} maxLines={1}>{item.start} – {item.end}</Text>
          {item.location ? <Text color={palette.textMuted} fontSize={12} maxLines={2} overflow="ellipsis">{item.location}</Text> : null}
        </Column>
      )}
      {props?.actionStatus === 'pending' ? <Text color={palette.textMuted} fontSize={12}>Guardando…</Text> : null}
      {props?.actionError ? <Text color={palette.danger} fontSize={12}>No se guardó · Reintenta</Text> : null}
      {item && !finished && (props?.state !== 'suspended' || props?.actionError) ? (
        props?.confirmationTarget === item.target ? (
          <Column modifiers={[paddingAll(4)]}>
            <TextButton target={item.target} onClick={() => ({ ...props, actionStatus: 'pending', actionError: null })}><Column modifiers={[paddingAll(8)]}><Text color={palette.danger}>Sí, suspender</Text></Column></TextButton>
            <TextButton target="cancel-suspension" onClick={() => ({ ...props, confirmationTarget: null })}><Column modifiers={[paddingAll(8)]}><Text color={palette.textMuted}>Cancelar</Text></Column></TextButton>
          </Column>
        ) : <TextButton target="confirm-suspension" onClick={() => ({ ...props, confirmationTarget: item.target })}><Column modifiers={[paddingAll(8)]}><Text color={accent}>Suspender hoy</Text></Column></TextButton>
      ) : null}
    </Column>
  );
}

export const nextClassWidget = createWidget('NextClassWidget', NextClassWidget, {
  dateKey: '', updatedAt: 0, status: 'empty', state: 'empty', allFinished: false, classItem: null, confirmationTarget: null, actionStatus: null, actionError: null,
});
