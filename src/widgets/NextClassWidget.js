import { createWidget } from 'expo-widgets';
import { Column, Row, Text, TextButton } from '@expo/ui/jetpack-compose';
import { background, fillMaxSize, paddingAll } from '@expo/ui/jetpack-compose/modifiers';

function NextClassWidget(props, environment) {
  'widget';
  const dark = environment?.colorScheme !== 'light';
  const surface = dark ? '#151A1E' : '#F4F7F8';
  const primary = dark ? '#F2F7F8' : '#172126';
  const muted = dark ? '#A8B7BC' : '#5C6A70';
  const accent = props?.state === 'current' ? '#B8F2D0' : '#B78CFF';
  const item = props?.classItem;
  const finished = props?.state === 'finished';
  const stateLabel = props?.state === 'current' ? 'EN CURSO' : props?.state === 'suspended' ? 'SUSPENDIDA' : finished ? 'FINALIZADA' : 'PRÓXIMA CLASE';
  return (
    <Column verticalArrangement="spaceBetween" modifiers={[fillMaxSize(), paddingAll(14), background(surface)]}>
      <Row horizontalArrangement="spaceBetween"><Text color={accent} fontSize={12} fontWeight="700">NEX · CLASE</Text><Text color={muted} fontSize={11}>{props?.dateKey || 'Hoy'}</Text></Row>
      {props?.status === 'empty' || !item ? (
        <Column><Text color={primary} fontSize={18} fontWeight="700">Sin clases hoy</Text><Text color={muted} fontSize={13}>Tu horario está libre.</Text></Column>
      ) : (
        <Column>
          {props?.allFinished ? <Text color={muted} fontSize={12}>Clases finalizadas por hoy</Text> : <Text color={accent} fontSize={12} fontWeight="700">{stateLabel}</Text>}
          <Text color={finished ? muted : primary} fontSize={19} fontWeight="700" maxLines={1} overflow="ellipsis">{finished ? '✓ ' : ''}{item.title || 'Detalles protegidos'}</Text>
          <Text color={muted} fontSize={13}>{item.start} – {item.end}{item.location ? ` · ${item.location}` : ''}</Text>
        </Column>
      )}
      {props?.actionStatus === 'pending' ? <Text color="#F4C95D" fontSize={12}>Suspendiendo y reconciliando avisos…</Text> : null}
      {props?.actionError ? <Text color="#FF8A80" fontSize={12}>No se completó la suspensión. Reintenta.</Text> : null}
      {item && !finished && props?.state !== 'suspended' ? (
        props?.confirmationTarget === item.target ? (
          <Row horizontalArrangement="spaceBetween">
            <TextButton target={item.target} onClick={() => ({ ...props, actionStatus: 'pending', actionError: null })}><Text color="#FF8A80">Sí, suspender</Text></TextButton>
            <TextButton target="cancel-suspension" onClick={() => ({ ...props, confirmationTarget: null })}><Text color={muted}>Cancelar</Text></TextButton>
          </Row>
        ) : <TextButton target="confirm-suspension" onClick={() => ({ ...props, confirmationTarget: item.target })}><Text color={accent}>Suspender clase de hoy</Text></TextButton>
      ) : <Text color={muted} fontSize={11}>La recurrencia semanal permanece intacta.</Text>}
    </Column>
  );
}

export const nextClassWidget = createWidget('NextClassWidget', NextClassWidget, {
  dateKey: '', updatedAt: 0, status: 'empty', state: 'empty', allFinished: false, classItem: null, confirmationTarget: null, actionStatus: null, actionError: null,
});
