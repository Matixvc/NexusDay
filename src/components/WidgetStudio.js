import { useEffect, useState, useSyncExternalStore } from 'react';
import { Text, View } from 'react-native';
import { useAppData } from '../context/AppDataContext';
import { widgetRegistry } from '../services/widgetPersistence';
import { spacing, typography } from '../theme/theme';
import { Chip, ChipScroller, Notice, PrimaryButton, TextButton } from './ui/primitives';
import { TextArea } from './ui/inputs';

const STYLES = [['classic-sticky', 'Clásico'], ['nex-dark', 'Nex oscuro'], ['nex-light', 'Nex claro'], ['mint', 'Menta'], ['coral', 'Coral'], ['amber', 'Ámbar'], ['blue', 'Azul']];

export function WidgetStudio() {
  const { notes } = useAppData();
  const snapshot = useSyncExternalStore(widgetRegistry.subscribe, widgetRegistry.getSnapshot, widgetRegistry.getSnapshot);
  const [draft, setDraft] = useState(null);
  const [saved, setSaved] = useState(false);
  useEffect(() => { if (!snapshot.hydrated && !snapshot.busy) void widgetRegistry.hydrate(); }, [snapshot.hydrated, snapshot.busy]);
  const configuration = (type) => snapshot.instances.find(item => item.instanceId === `studio:${type}`) || { type, instanceId: `studio:${type}` };
  const notesConfig = configuration('notes');
  const sticky = configuration('sticky-note');
  const save = async (type, patch) => {
    setSaved(false);
    const result = await widgetRegistry.upsert({ type, instanceId: `studio:${type}`, ...patch });
    if (result.ok) {
      setSaved(true);
      if (Object.hasOwn(patch, 'independentText')) setDraft(value => value === patch.independentText ? null : value);
    }
  };
  return <View style={{ gap: spacing.md }}>
    <Text style={typography.caption}>Añade los widgets desde la pantalla de inicio de Android. Estas preferencias se aplican a todos los widgets del mismo tipo.</Text>
    <Text style={typography.h2}>Mis notas</Text>
    <ChipScroller>
      {[['large', 'Una nota'], ['small-2', 'Dos notas'], ['small-3', 'Tres notas']].map(([value, label]) => <Chip key={value} label={label} selected={(notesConfig.presentation || 'small-2') === value} onPress={() => save('notes', { presentation: value })} />)}
    </ChipScroller>
    <ChipScroller>
      {[['all', 'Todas'], ['normal', 'Normales'], ['pinned', 'Fijadas'], ['private', 'Privadas']].map(([value, label]) => <Chip key={value} label={label} selected={(notesConfig.filter || 'all') === value} onPress={() => save('notes', { filter: value })} />)}
    </ChipScroller>
    <Text style={typography.caption}>Las notas privadas se muestran sin título ni contenido y requieren autenticación al abrirlas.</Text>
    <Text style={typography.h2}>Nota adhesiva</Text>
    <ChipScroller>{STYLES.map(([value, label]) => <Chip key={value} label={label} selected={(sticky.style || 'classic-sticky') === value} onPress={() => save('sticky-note', { style: value })} />)}</ChipScroller>
    <ChipScroller>
      <Chip label="Texto propio" selected={!sticky.selectedEntityId} onPress={() => save('sticky-note', { selectedEntityId: null })} />
      {notes.filter(note => !note.private).map(note => <Chip key={note.id} label={note.title || 'Sin título'} selected={sticky.selectedEntityId === note.id} onPress={() => save('sticky-note', { selectedEntityId: note.id })} />)}
    </ChipScroller>
    {!sticky.selectedEntityId ? <>
      <TextArea label="Texto del widget" value={draft ?? sticky.independentText ?? ''} onChangeText={value => { setDraft(value.slice(0, 500)); setSaved(false); }} hint="Hasta 500 caracteres. Visible en la pantalla de inicio." />
      <PrimaryButton label="Guardar texto" disabled={snapshot.busy || draft === null} onPress={() => save('sticky-note', { independentText: draft })} />
    </> : null}
    {saved ? <Notice text="Preferencias guardadas en este dispositivo." /> : null}
    {snapshot.error ? <Notice tone="warning" text="No se pudo guardar. La configuración anterior se conserva; intenta nuevamente." /> : null}
    <TextButton label="Restaurar estilo adhesivo" disabled={snapshot.busy} onPress={() => save('sticky-note', { style: 'classic-sticky' })} />
  </View>;
}
