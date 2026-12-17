import { createWidget } from 'expo-widgets';
import { Column, Text, TextButton } from '@expo/ui/jetpack-compose';
import { background, fillMaxSize, paddingAll } from '@expo/ui/jetpack-compose/modifiers';

function QuickNoteWidget(props, environment) {
  'widget';
  const dark = environment?.colorScheme !== 'light';
  const fallback = dark
    ? { background: '#20182D', surface: '#20182D', text: '#F7F3FC', textMuted: '#C9BED7', accent: '#C4B5FD', accentText: '#0A0A0A', border: '#45365C', success: '#B8F2D0', danger: '#FFB4AB' }
    : { background: '#F2EAFE', surface: '#F2EAFE', text: '#34264E', textMuted: '#665D45', accent: '#6546D7', accentText: '#FFFFFF', border: '#D9DFEA', success: '#176756', danger: '#A32230' };
  const palette = { ...fallback, ...(props?.palette || {}) };
  return <Column verticalArrangement="spaceBetween" modifiers={[fillMaxSize(), paddingAll(14), background(palette.background)]}>
    <Text color={palette.accent} fontSize={12} fontWeight="700">Bloc de notas</Text>
    <TextButton target="nexopen|notes|create"><Column modifiers={[paddingAll(12)]}><Text color={palette.text} fontSize={18} fontWeight="700">+ Nueva nota</Text></Column></TextButton>
  </Column>;
}
export const quickNoteWidget = createWidget('QuickNoteWidget', QuickNoteWidget, { status: 'ready', route: 'Notas', mode: 'create', updatedAt: 0 });

