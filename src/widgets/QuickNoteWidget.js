import { createWidget } from 'expo-widgets';
import { Column, Text, TextButton } from '@expo/ui/jetpack-compose';
import { background, fillMaxSize, paddingAll } from '@expo/ui/jetpack-compose/modifiers';

function QuickNoteWidget() {
  'widget';
  return <Column verticalArrangement="spaceBetween" modifiers={[fillMaxSize(), paddingAll(14), background('#17131F')]}>
    <Text color="#C8A7FF" fontSize={12} fontWeight="700">NEX · NOTA INSTANTÁNEA</Text>
    <Text color="#F7F3FC" fontSize={18} fontWeight="700" maxLines={2}>Captura una idea</Text>
    <TextButton target="nexopen|notes|create"><Text color="#17131F" fontSize={14} fontWeight="700">Escribir nota</Text></TextButton>
    <Text color="#BDB3C9" fontSize={11}>Se abre el editor seguro de NexusDay.</Text>
  </Column>;
}
export const quickNoteWidget = createWidget('QuickNoteWidget', QuickNoteWidget, { status: 'ready', route: 'Notas', mode: 'create', updatedAt: 0 });

