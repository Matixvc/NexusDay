import { createWidget } from 'expo-widgets';
import { Column, Text, TextButton } from '@expo/ui/jetpack-compose';
import { background, fillMaxSize, paddingAll } from '@expo/ui/jetpack-compose/modifiers';

function StickyNoteWidget(props, environment) {
  'widget';
  const surfaces = { 'classic-sticky': '#F5D66F', coral: '#FF9A8C', mint: '#8BE0C1', amber: '#F3BC62', blue: '#91C8F6', 'nex-dark': '#20182D', 'nex-light': '#F2EAFE' };
  const height = environment?.widgetSize?.height || 200;
  const surface = surfaces[props?.style] || surfaces['classic-sticky'];
  const fallback = environment?.colorScheme === 'light'
    ? { background: '#F7F4FA', surface: '#F7F4FA', text: '#172126', textMuted: '#59666B', accent: '#6546D7', accentText: '#FFFFFF', border: '#D9DFEA', success: '#176756', danger: '#A32230' }
    : { background: '#12161A', surface: '#12161A', text: '#F4F7F8', textMuted: '#AAB5BA', accent: '#C4B5FD', accentText: '#0A0A0A', border: '#304047', success: '#B8F2D0', danger: '#FFB4AB' };
  const palette = { ...fallback, ...(props?.palette || {}) };
  const legacyPrivate = props?.status === 'private';
  const content = legacyPrivate ? 'Elige una nota' : (props?.text || 'Elige una nota');
  return <Column verticalArrangement="spaceBetween" modifiers={[fillMaxSize(), paddingAll(16), background(surface)]}>
    <Text color={palette.text} fontSize={12} fontWeight="700" maxLines={2} overflow="ellipsis">{legacyPrivate ? 'Nota' : (props?.title || 'Nota')}</Text>
    <TextButton target={props?.status === 'ready' && props?.noteId ? `nexopen|note|${props.noteId}` : 'nexopen|widgets|sticky-note'}><Column><Text color={palette.text} fontSize={17} fontWeight="600" maxLines={Math.max(1, Math.min(8, Math.floor((height - 80) / 24)))}>{content}</Text></Column></TextButton>
    <Text color={palette.textMuted} fontSize={10}>Editar</Text>
  </Column>;
}
export const stickyNoteWidget = createWidget('StickyNoteWidget', StickyNoteWidget, { status: 'empty', source: 'independent', noteId: null, title: '', text: '', style: 'classic-sticky', updatedAt: 0 });
