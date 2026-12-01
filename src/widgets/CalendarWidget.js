import { createWidget } from 'expo-widgets';
import { Column, Row, Text, TextButton } from '@expo/ui/jetpack-compose';
import { background, fillMaxSize, paddingAll } from '@expo/ui/jetpack-compose/modifiers';

const week = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
function CalendarWidget(props, environment) {
  'widget';
  const dark = environment?.colorScheme !== 'light';
  const width = environment?.widgetSize?.width || 240;
  const months = Array.isArray(props?.months) ? props.months : [];
  const monthIndex = props?.monthIndex ?? 1;
  const baseMonth = months[monthIndex] || props;
  const current = { ...baseMonth, selectedDateKey: props?.selectedDateKey || baseMonth?.selectedDateKey, agenda: props?.agenda || baseMonth?.agenda };
  const cells = Array.isArray(current?.cells) ? current.cells : [];
  const agenda = Array.isArray(current?.agenda) ? current.agenda : [];
  const primary = dark ? '#F2F7F8' : '#172126';
  const muted = dark ? '#A8B7BC' : '#5C6A70';
  return <Column modifiers={[fillMaxSize(), paddingAll(10), background(dark ? '#151A1E' : '#F4F7F8')]}>
    <Row horizontalArrangement="spaceBetween"><TextButton onClick={() => { const next = Math.max(0, monthIndex - 1); return ({ ...props, monthIndex: next, selectedDateKey: months[next]?.selectedDateKey, agenda: months[next]?.agenda }); }}><Text color="#B78CFF">‹</Text></TextButton><Text color={primary} fontSize={14} fontWeight="700" maxLines={1} overflow="ellipsis">{current?.monthLabel || 'Calendario'}</Text><TextButton onClick={() => { const next = Math.min(months.length - 1, monthIndex + 1); return ({ ...props, monthIndex: next, selectedDateKey: months[next]?.selectedDateKey, agenda: months[next]?.agenda }); }}><Text color="#B78CFF">›</Text></TextButton></Row>
    {width >= 240 ? <Column>
      <Row>{week.map((label) => <Text key={label} color={muted} fontSize={10}>{label}  </Text>)}</Row>
      {Array.from({ length: 6 }, (_, row) => <Row key={row}>{cells.slice(row * 7, row * 7 + 7).map((cell) => <TextButton key={cell.dateKey} onClick={() => ({ ...props, selectedDateKey: cell.dateKey, agenda: cell.agenda })}><Text color={cell.dateKey === current?.selectedDateKey ? '#B78CFF' : cell.inMonth ? primary : muted} fontSize={11}>{cell.day}{cell.markers?.length ? '·' : ' '} </Text></TextButton>)}</Row>)}
    </Column> : <Text color={primary} fontSize={18} fontWeight="700">{current?.selectedDateKey || current?.todayDateKey}</Text>}
    {width >= 300 ? <Column>{agenda.slice(0, 3).map((item) => <TextButton key={`${item.kind}:${item.id}`} target={`nexopen|calendar|${current.selectedDateKey}`}><Text color={primary} fontSize={11} maxLines={1} overflow="ellipsis">{item.time} · {item.title}</Text></TextButton>)}</Column> : null}
    <Row horizontalArrangement="spaceBetween"><TextButton onClick={() => ({ ...props, monthIndex: 1, selectedDateKey: months[1]?.selectedDateKey, agenda: months[1]?.agenda })}><Text color={muted} fontSize={11}>Hoy</Text></TextButton><TextButton target={`nexopen|calendar|${current?.selectedDateKey || ''}`}><Text color="#B78CFF" fontSize={12}>+ Crear</Text></TextButton></Row>
  </Column>;
}
export const calendarWidget = createWidget('CalendarWidget', CalendarWidget, { todayDateKey: '', visibleYear: 0, visibleMonth: 0, monthLabel: '', selectedDateKey: '', cells: [], agenda: [], monthIndex: 1, months: [], updatedAt: 0 });
