import { createWidget } from 'expo-widgets';
import { Column, Text, TextButton } from '@expo/ui/jetpack-compose';
import { background, fillMaxSize, paddingAll } from '@expo/ui/jetpack-compose/modifiers';

function StickyNoteWidget(props, environment) {
  'widget';
  const surfaces = { 'classic-sticky': '#F5D66F', coral: '#FF9A8C', mint: '#8BE0C1', amber: '#F3BC62', blue: '#91C8F6', 'nex-dark': '#20182D', 'nex-light': '#F2EAFE' };
  const surface = surfaces[props?.style] || surfaces['classic-sticky'];
  const fallback = environment?.colorScheme === 'light'
    ? { background: '#F7F4FA', surface: '#F7F4FA', text: '#172126', textMuted: '#59666B', accent: '#6546D7', accentText: '#FFFFFF', border: '#D9DFEA', success: '#176756', danger: '#A32230' }
    : { background: '#12161A', surface: '#12161A', text: '#F4F7F8', textMuted: '#AAB5BA', accent: '#C4B5FD', accentText: '#0A0A0A', border: '#304047', success: '#B8F2D0', danger: '#FFB4AB' };
  const palette = { ...fallback, ...(props?.palette || {}) };
  const legacyPrivate = props?.status === 'private';
  const ready = props?.status === 'ready' && props?.noteId;
  const neutral = legacyPrivate || props?.status === 'empty' || !ready;
  const title = legacyPrivate ? 'Nota' : (props?.title || 'Nota');
  const content = legacyPrivate
    ? 'Elige una nota'
    : (props?.source === 'note' && !ready ? 'Nota no disponible' : (props?.text || 'Elige una nota'));
  return <Column verticalArrangement="spaceBetween" modifiers={[fillMaxSize(), paddingAll(8), background(surface)]}>
    <Text color={palette.text} fontSize={12} fontWeight="700" maxLines={1} overflow="ellipsis">{title}</Text>
    <TextButton target={ready ? `nexopen|note|${props.noteId}` : 'nexopen|widgets|sticky-note'}>
      <Column>
        <Text color={palette.text} fontSize={11} fontWeight="600" maxLines={2} overflow="ellipsis">{content}</Text>
        <Text color={palette.textMuted} fontSize={11} maxLines={1} overflow="ellipsis">{neutral ? 'Configurar' : 'Abrir'}</Text>
      </Column>
    </TextButton>
  </Column>;
}
export const stickyNoteWidget = createWidget('StickyNoteWidget', StickyNoteWidget, { status: 'empty', source: 'independent', noteId: null, title: '', text: '', style: 'classic-sticky', updatedAt: 0 });
