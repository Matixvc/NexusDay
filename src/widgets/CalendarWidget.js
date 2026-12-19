import { createWidget } from 'expo-widgets';
import { Column, Row, Text, TextButton } from '@expo/ui/jetpack-compose';
import { background, fillMaxSize, paddingAll, width, height } from '@expo/ui/jetpack-compose/modifiers';

function CalendarWidget(props, environment) {
  'widget';
  const dark = environment?.colorScheme !== 'light';
  const fallback = dark
    ? { background: '#151A1E', surface: '#151A1E', text: '#F2F7F8', textMuted: '#A8B7BC', accent: '#C4B5FD', accentText: '#0A0A0A', border: '#304047', success: '#B8F2D0', danger: '#FFB4AB' }
    : { background: '#F4F7F8', surface: '#F4F7F8', text: '#172126', textMuted: '#5C6A70', accent: '#6546D7', accentText: '#FFFFFF', border: '#D9DFEA', success: '#176756', danger: '#A32230' };
  const palette = { ...fallback, ...(props?.palette || {}) };
  const months = Array.isArray(props?.months) ? props.months : [];
  const cells = months.flatMap((month) => Array.isArray(month?.cells) ? month.cells : []);
  const availableDateKeys = cells.map((cell) => cell?.dateKey).filter(Boolean).sort();
  const localToday = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`;
  const todayDateKey = props?.todayDateKey || localToday;
  const storedSelectedDateKey = props?.selectedDateKey || todayDateKey;
  const selectedDateKey = storedSelectedDateKey < todayDateKey || !availableDateKeys.includes(storedSelectedDateKey)
    ? todayDateKey
    : storedSelectedDateKey;
  const selectedCell = cells.find((cell) => cell?.dateKey === selectedDateKey);
  const agenda = Array.isArray(selectedCell?.agenda)
    ? selectedCell.agenda
    : (selectedDateKey === props?.selectedDateKey && Array.isArray(props?.agenda) ? props.agenda : []);
  const error = props?.status === 'error';
  const selectedDate = new Date(`${selectedDateKey}T12:00:00`);
  const dateLabel = Number.isNaN(selectedDate.getTime()) ? 'Hoy' : selectedDate.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' });
  const monthLabel = Number.isNaN(selectedDate.getTime()) ? 'Calendario' : selectedDate.toLocaleDateString('es-ES', { month: 'short', year: 'numeric' });
  const shiftDate = (dateKey, delta) => {
    const parts = String(dateKey).split('-').map(Number);
    const year = parts[0];
    const month = parts[1];
    const day = parts[2];
    const shifted = new Date(year, month - 1, day + delta, 12);
    return `${shifted.getFullYear()}-${String(shifted.getMonth() + 1).padStart(2, '0')}-${String(shifted.getDate()).padStart(2, '0')}`;
  };
  const moveTo = (delta) => {
    const targetDateKey = shiftDate(selectedDateKey, delta);
    const targetCell = cells.find((cell) => cell?.dateKey === targetDateKey);
    if (!targetCell) return props;
    return { ...props, selectedDateKey: targetDateKey, agenda: Array.isArray(targetCell.agenda) ? targetCell.agenda : [] };
  };
  const todayCell = cells.find((cell) => cell?.dateKey === todayDateKey);
  const todayProps = () => todayCell
    ? { ...props, selectedDateKey: todayDateKey, agenda: Array.isArray(todayCell.agenda) ? todayCell.agenda : [] }
    : props;
  const previousDateKey = shiftDate(selectedDateKey, -1);
  const nextDateKey = shiftDate(selectedDateKey, 1);
  const previousEnabled = availableDateKeys.includes(previousDateKey);
  const nextEnabled = availableDateKeys.includes(nextDateKey);
  const firstAgenda = agenda[0];
  const moreCount = Math.max(0, agenda.length - 1);
  const agendaLine = error
    ? 'Error · No se pudo actualizar'
    : agenda.length
      ? `${dateLabel} · ${firstAgenda?.time || '--:--'} · ${firstAgenda?.title || 'Actividad'}${moreCount ? ` · +${moreCount} más` : ''}`
      : `${dateLabel} · Sin eventos`;
  return <Column verticalArrangement="spaceBetween" modifiers={[fillMaxSize(), paddingAll(8), background(palette.background)]}>
    <Row horizontalArrangement="spaceBetween">
      <TextButton enabled={previousEnabled} modifiers={[width(48), height(36)]} onClick={() => moveTo(-1)}>
        <Text color={palette.accent} fontSize={12} fontWeight="700" maxLines={1}>‹</Text>
      </TextButton>
      <Text color={palette.text} fontSize={11} fontWeight="700" maxLines={1} overflow="ellipsis">{monthLabel}</Text>
      <TextButton enabled={nextEnabled} modifiers={[width(48), height(36)]} onClick={() => moveTo(1)}>
        <Text color={palette.accent} fontSize={12} fontWeight="700" maxLines={1}>›</Text>
      </TextButton>
    </Row>
    <TextButton target={`nexopen|calendar|${selectedDateKey}`}>
      <Text color={palette.text} fontSize={11} maxLines={1} overflow="ellipsis">{agendaLine}</Text>
    </TextButton>
    <Row horizontalArrangement="spaceBetween">
      <TextButton modifiers={[width(72), height(36)]} onClick={todayProps}>
        <Text color={palette.textMuted} fontSize={11} fontWeight="700" maxLines={1}>Hoy</Text>
      </TextButton>
      <TextButton modifiers={[width(72), height(36)]} target={`nexopen|calendar|create-${selectedDateKey}`}>
        <Text color={palette.accent} fontSize={11} fontWeight="700" maxLines={1}>+ Crear</Text>
      </TextButton>
    </Row>
  </Column>;
}
export const calendarWidget = createWidget('CalendarWidget', CalendarWidget, {
  todayDateKey: '', selectedDateKey: '', agenda: [], months: [], status: 'stale', updatedAt: 0,
});
