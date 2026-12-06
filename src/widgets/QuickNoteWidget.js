import { createWidget } from 'expo-widgets';
import { Column, Text, TextButton } from '@expo/ui/jetpack-compose';
import { background, fillMaxSize, paddingAll } from '@expo/ui/jetpack-compose/modifiers';

function QuickNoteWidget(props, environment) {
  'widget';
  const dark = environment?.colorScheme !== 'light';
  return <Column verticalArrangement="spaceBetween" modifiers={[fillMaxSize(), paddingAll(14), background(dark ? '#20182D' : '#F2EAFE')]}>
    <Text color={dark ? '#C4B5FD' : '#6546D7'} fontSize={12} fontWeight="700">Bloc de notas</Text>
    <TextButton target="nexopen|notes|create"><Column modifiers={[paddingAll(12)]}><Text color={dark ? '#F7F3FC' : '#34264E'} fontSize={18} fontWeight="700">+ Nueva nota</Text></Column></TextButton>
  </Column>;
}
export const quickNoteWidget = createWidget('QuickNoteWidget', QuickNoteWidget, { status: 'ready', route: 'Notas', mode: 'create', updatedAt: 0 });

