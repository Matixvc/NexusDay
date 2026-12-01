import { createWidget } from 'expo-widgets';
import { Column, Text, TextButton } from '@expo/ui/jetpack-compose';
import { background, fillMaxSize, paddingAll } from '@expo/ui/jetpack-compose/modifiers';

const surfaces = { 'classic-sticky': '#F5D66F', coral: '#FF9A8C', mint: '#8BE0C1', amber: '#F3BC62', blue: '#91C8F6', 'nex-dark': '#20182D', 'nex-light': '#F2EAFE' };
function StickyNoteWidget(props) {
  'widget';
  const surface = surfaces[props?.style] || surfaces['classic-sticky'];
  const lightText = props?.style === 'nex-dark';
  const content = props?.status === 'private' ? '🔒 Contenido protegido' : props?.text || 'Configura esta nota adhesiva en Mis Widgets.';
  return <Column verticalArrangement="spaceBetween" modifiers={[fillMaxSize(), paddingAll(16), background(surface)]}>
    <Text color={lightText ? '#F7F3FC' : '#342D20'} fontSize={12} fontWeight="700">{props?.title || 'NEX NOTE'}</Text>
    <TextButton target={props?.noteId ? `nexopen|note|${props.noteId}` : 'nexopen|widgets|sticky-note'}><Text color={lightText ? '#F7F3FC' : '#342D20'} fontSize={17} fontWeight="600" maxLines={6}>{content}</Text></TextButton>
    <Text color={lightText ? '#C9BED7' : '#665D45'} fontSize={10}>{props?.source === 'note' ? 'Nota vinculada' : 'Texto del widget'}</Text>
  </Column>;
}
export const stickyNoteWidget = createWidget('StickyNoteWidget', StickyNoteWidget, { status: 'empty', source: 'independent', noteId: null, title: '', text: '', style: 'classic-sticky', updatedAt: 0 });
