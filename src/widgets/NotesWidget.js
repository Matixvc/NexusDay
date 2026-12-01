import { createWidget } from 'expo-widgets';
import { Column, Row, Text, TextButton } from '@expo/ui/jetpack-compose';
import { background, fillMaxSize, paddingAll } from '@expo/ui/jetpack-compose/modifiers';

function NotesWidget(props, environment) {
  'widget';
  const dark = environment?.colorScheme !== 'light';
  const items = Array.isArray(props?.items) ? props.items : [];
  return <Column verticalArrangement="spaceBetween" modifiers={[fillMaxSize(), paddingAll(14), background(dark ? '#12161A' : '#F7F4FA')]}>
    <Row horizontalArrangement="spaceBetween"><Text color="#B78CFF" fontSize={12} fontWeight="700">NEX · MIS NOTAS</Text><Text color={dark ? '#AAB5BA' : '#59666B'} fontSize={11}>{props?.total || 0}</Text></Row>
    {items.length ? <Column>{items.map((item) => <TextButton key={item.id} target={`nexopen|note|${item.id}`}><Column><Text color={dark ? '#F4F7F8' : '#172126'} fontSize={14} fontWeight="700" maxLines={1}>{item.private ? '🔒 ' : ''}{item.title}</Text>{item.excerpt ? <Text color={dark ? '#AAB5BA' : '#59666B'} fontSize={12} maxLines={2}>{item.excerpt}</Text> : null}</Column></TextButton>)}</Column> : <Text color={dark ? '#F4F7F8' : '#172126'} fontSize={16} fontWeight="700">Sin notas para este filtro</Text>}
    <Row horizontalArrangement="spaceBetween"><Text color={dark ? '#AAB5BA' : '#59666B'} fontSize={11}>{(props?.page || 0) + 1}/{props?.pageCount || 1}</Text><TextButton target="nexopen|notes|create"><Text color="#B78CFF" fontSize={12}>+ Nueva</Text></TextButton></Row>
  </Column>;
}
export const notesWidget = createWidget('NotesWidget', NotesWidget, { filter: 'all', page: 0, pageSize: 2, pageCount: 1, total: 0, items: [], status: 'empty', updatedAt: 0 });

