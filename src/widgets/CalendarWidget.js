import { createWidget } from 'expo-widgets';
import { Column, Row, Text, TextButton, LazyColumn } from '@expo/ui/jetpack-compose';
import { background, fillMaxSize, paddingAll, width, height } from '@expo/ui/jetpack-compose/modifiers';


function CalendarWidget(props, environment) {
  'widget';
  const week = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  const dark = environment?.colorScheme !== 'light';
  const widgetWidth = environment?.widgetSize?.width || 240;
  const widgetHeight = environment?.widgetSize?.height || 300;
  const cellWidth = Math.max(18, (widgetWidth - 20) / 7);
  const showGrid = widgetWidth >= 240 && widgetHeight >= 310;
  const accent = dark ? '#C4B5FD' : '#6546D7';
  const months = Array.isArray(props?.months) ? props.months : [];
  const monthIndex = Math.max(0, Math.min(Math.max(0, months.length - 1), props?.monthIndex ?? 1));
  const baseMonth = months[monthIndex] || props;
  const current = { ...baseMonth, selectedDateKey: props?.selectedDateKey || baseMonth?.selectedDateKey, agenda: props?.agenda || baseMonth?.agenda };
  const cells = Array.isArray(current?.cells) ? current.cells : [];
  const agenda = Array.isArray(current?.agenda) ? current.agenda : [];
  const primary = dark ? '#F2F7F8' : '#172126';
  const muted = dark ? '#A8B7BC' : '#5C6A70';
  return <Column modifiers={[fillMaxSize(), paddingAll(10), background(dark ? '#151A1E' : '#F4F7F8')]}>
    <Row horizontalArrangement="spaceBetween"><TextButton enabled={monthIndex > 0} modifiers={[width(40), height(40)]} onClick={() => { const next = Math.max(0, monthIndex - 1); return ({ ...props, monthIndex: next, selectedDateKey: months[next]?.selectedDateKey, agenda: months[next]?.agenda }); }}><Column><Text color={accent}>‹</Text></Column></TextButton><Text modifiers={[width(Math.max(40, widgetWidth - 100))]} color={primary} fontSize={14} fontWeight="700" maxLines={1} overflow="ellipsis">{current?.monthLabel || 'Calendario'}</Text><TextButton enabled={monthIndex < months.length - 1} modifiers={[width(40), height(40)]} onClick={() => { const next = Math.max(0, Math.min(months.length - 1, monthIndex + 1)); return ({ ...props, monthIndex: next, selectedDateKey: months[next]?.selectedDateKey, agenda: months[next]?.agenda }); }}><Column><Text color={accent}>›</Text></Column></TextButton></Row>
    {showGrid ? <Column>
      <Row>{week.map((label) => <Text key={label} modifiers={[width(cellWidth), height(22)]} textAlign="center" color={muted} fontSize={11}>{label}</Text>)}</Row>
      {Array.from({ length: 6 }, (_, row) => <Row key={row}>{cells.slice(row * 7, row * 7 + 7).map((cell) => <TextButton modifiers={[width(cellWidth), height(34), background(cell.dateKey === current?.todayDateKey ? (dark ? '#3B2D60' : '#E7DFFA') : (dark ? '#151A1E' : '#F4F7F8'))]} key={cell.dateKey} onClick={() => ({ ...props, selectedDateKey: cell.dateKey, agenda: cell.agenda })}><Column><Text color={cell.dateKey === current?.selectedDateKey ? accent : cell.inMonth ? primary : muted} fontSize={11}>{cell.day}{cell.markers?.length ? '·' : ' '} </Text></Column></TextButton>)}</Row>)}
    </Column> : <Text color={primary} fontSize={18} fontWeight="700">{(current?.selectedDateKey || current?.todayDateKey || '').split('-').reverse().slice(0, 2).join('/') || 'Hoy'}</Text>}
    {(showGrid ? widgetHeight >= 400 : widgetHeight >= 190) ? <LazyColumn modifiers={[height(Math.max(44, widgetHeight - (showGrid ? 330 : 130)))]}>{agenda.length ? agenda.map((item) => <TextButton key={`${item.kind}:${item.id}`} target={`nexopen|calendar|${current.selectedDateKey}`}><Column><Text color={primary} fontSize={12} maxLines={2} overflow="ellipsis">{item.time} · {item.title}</Text></Column></TextButton>) : <Text color={muted} fontSize={12}>Sin actividades este día</Text>}</LazyColumn> : null}
    <Row horizontalArrangement="spaceBetween"><TextButton modifiers={[width(64), height(40)]} onClick={() => ({ ...props, monthIndex: 1, selectedDateKey: months[1]?.selectedDateKey, agenda: months[1]?.agenda })}><Column><Text color={muted} fontSize={11}>Hoy</Text></Column></TextButton><TextButton modifiers={[width(90), height(40)]} target={`nexopen|calendar|create-${current?.selectedDateKey || ''}`}><Column><Text color={accent} fontSize={12}>+ Crear</Text></Column></TextButton></Row>
  </Column>;
}
export const calendarWidget = createWidget('CalendarWidget', CalendarWidget, { todayDateKey: '', visibleYear: 0, visibleMonth: 0, monthLabel: '', selectedDateKey: '', cells: [], agenda: [], monthIndex: 1, months: [], updatedAt: 0 });
