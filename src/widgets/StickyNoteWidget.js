import { createWidget } from 'expo-widgets';
import { Column, Text, TextButton } from '@expo/ui/jetpack-compose';
import { background, fillMaxSize, paddingAll } from '@expo/ui/jetpack-compose/modifiers';

function StickyNoteWidget(props, environment) {
  'widget';
  const surfaces = { 'classic-sticky': '#F5D66F', coral: '#FF9A8C', mint: '#8BE0C1', amber: '#F3BC62', blue: '#91C8F6', 'nex-dark': '#20182D', 'nex-light': '#F2EAFE' };
  const height = environment?.widgetSize?.height || 200;
  const surface = surfaces[props?.style] || surfaces['classic-sticky'];
  const lightText = props?.style === 'nex-dark';
  const legacyPrivate = props?.status === 'private';
  const content = legacyPrivate ? 'Elige una nota' : (props?.text || 'Elige una nota');
  return <Column verticalArrangement="spaceBetween" modifiers={[fillMaxSize(), paddingAll(16), background(surface)]}>
    <Text color={lightText ? '#F7F3FC' : '#342D20'} fontSize={12} fontWeight="700" maxLines={2} overflow="ellipsis">{legacyPrivate ? 'Nota' : (props?.title || 'Nota')}</Text>
    <TextButton target={props?.status === 'ready' && props?.noteId ? `nexopen|note|${props.noteId}` : 'nexopen|widgets|sticky-note'}><Column><Text color={lightText ? '#F7F3FC' : '#342D20'} fontSize={17} fontWeight="600" maxLines={Math.max(1, Math.min(8, Math.floor((height - 80) / 24)))}>{content}</Text></Column></TextButton>
    <Text color={lightText ? '#C9BED7' : '#665D45'} fontSize={10}>Editar</Text>
  </Column>;
}
export const stickyNoteWidget = createWidget('StickyNoteWidget', StickyNoteWidget, { status: 'empty', source: 'independent', noteId: null, title: '', text: '', style: 'classic-sticky', updatedAt: 0 });
