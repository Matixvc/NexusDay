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
  const allClasses = stale ? [] : (Array.isArray(props?.classes) ? props.classes.filter(Boolean) : []);
  const classes = allClasses
    .filter((item) => !props?.nextClass || item.start !== props.nextClass.start || item.end !== props.nextClass.end)
    .slice(0, 2);
  const updated = props?.updatedAt ? new Date(props.updatedAt) : null;
  const updatedLabel = updated && !Number.isNaN(updated.getTime())
    ? `${String(updated.getHours()).padStart(2, '0')}:${String(updated.getMinutes()).padStart(2, '0')}`
    : '--:--';

  return (
    <Column
      verticalArrangement="spaceBetween"
      modifiers={[fillMaxSize(), paddingAll(14), background(palette.background)]}
    >
      <Column modifiers={[paddingAll(4)]}>
        <Text color={palette.textMuted} fontSize={12}>MI HORARIO</Text>
      </Column>
      <Text color={palette.textMuted} fontSize={12}>{props?.dateLabel || localDateKey}</Text>

      {stale ? (
        <Column verticalArrangement="center">
          <Text color={palette.text} fontSize={17} fontWeight="700">Horario pendiente</Text>
          <Text color={palette.textMuted} fontSize={13}>Abre la app para actualizar.</Text>
        </Column>
      ) : props?.status === 'empty' ? (
        <Column verticalArrangement="center"><Text color={palette.text} fontSize={18} fontWeight="700">Sin horario</Text><Text color={palette.textMuted} fontSize={13}>Añade tu primera clase.</Text></Column>
      ) : props?.status === 'free' ? (
        <Column verticalArrangement="center">
          <Text color={palette.text} fontSize={19} fontWeight="700">Día libre</Text>
          <Text color={palette.textMuted} fontSize={13}>No hay clases programadas.</Text>
        </Column>
      ) : props?.status === 'suspended' ? (
        <Column verticalArrangement="center">
          <Text color={palette.text} fontSize={18} fontWeight="700">Clases suspendidas</Text>
          <Text color={palette.textMuted} fontSize={13}>No tienes clases activas hoy.</Text>
        </Column>
      ) : (
        <Column verticalArrangement="spaceBetween">
          {props?.currentClass ? (
            <Column>
              <Text color={palette.accent} fontSize={12} fontWeight="700">EN CURSO</Text>
              <Text color={palette.text} fontSize={18} fontWeight="700" maxLines={1} overflow="ellipsis">{props.currentClass.title || 'Clase actual'}</Text>
              <Text color={palette.textMuted} fontSize={13}>{props.currentClass.start} – {props.currentClass.end}</Text>
            </Column>
          ) : props?.nextClass ? (
            <Column>
              <Text color={palette.textMuted} fontSize={12}>PRÓXIMA CLASE</Text>
              <Text color={palette.text} fontSize={18} fontWeight="700" maxLines={1} overflow="ellipsis">
                {props.nextClass.title || `${props.nextClass.start} – ${props.nextClass.end}`}
              </Text>
              {props.nextClass.title ? <Text color={palette.textMuted} fontSize={13}>{props.nextClass.start} – {props.nextClass.end}</Text> : null}
            </Column>
          ) : (
            <Text color={palette.text} fontSize={17} fontWeight="700">Terminaste tus clases</Text>
          )}
          {classes.map((item, index) => (
            <Column key={`${item.start}-${index}`} horizontalArrangement="spaceBetween">
              <Text color={palette.textMuted} fontSize={12}>{item.start}–{item.end}</Text>
              <Text color={palette.text} fontSize={13} maxLines={1} overflow="ellipsis">
                {item.title || `Clase ${index + 1}`}
              </Text>
            </Column>
          ))}
        </Column>
      )}

      <Column modifiers={[paddingAll(4)]}>
        <Text color={palette.textMuted} fontSize={11}>Actualizado {updatedLabel}</Text>
      </Column>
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
