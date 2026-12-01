import { Image, Text, View } from 'react-native';
import { Pill, Screen } from '../components/ui/primitives';
import { Icon } from '../components/Icon';
import { HeaderIconButton } from '../components/ui/HeaderIconButton';
import { colors, radius, spacing, themedStyles, typography } from '../theme/theme';

const NEX_ORB = require('../../assets/nex/u11/ai/nex-orb-base.jpg');

/** Brand preview only. No conversation UI, data access, network service, or simulated actions. */
export default function NexAiPreviewScreen({ navigation }) {
  return (
    <Screen
      title="Nex AI"
      subtitle="Una identidad en evolución, todavía sin funciones de IA."
      backButton={false}
      headerRight={<HeaderIconButton icon="settings" label="Abrir Ajustes" onPress={() => navigation.navigate('Ajustes')} />}
    >
      <View style={styles.hero}>
        <View style={styles.artFrame}>
          <Image
            source={NEX_ORB}
            style={styles.art}
            resizeMode="cover"
            accessible
            accessibilityRole="image"
            accessibilityLabel="Orbe Nex violeta rodeado por una órbita luminosa"
          />
        </View>
        <View style={styles.heroCopy}>
          <Pill label="PRÓXIMAMENTE" tone="accent" />
          <Text style={styles.heroTitle} accessibilityRole="header">Disponible en una versión futura</Text>
          <Text style={typography.body}>
            Nex AI todavía no está disponible. Esta pantalla presenta su identidad visual; no inicia conversaciones,
            no consulta tus datos y no se conecta a servicios externos.
          </Text>
        </View>
      </View>

      <View style={styles.vision} accessible accessibilityLabel="Visión futura de Nex AI">
        <VisionItem icon="calendar" color={colors.violet} title="Organización" body="Ayuda contextual para ordenar el día con menos fricción." />
        <VisionItem icon="shieldCheck" color={colors.mint} title="Privacidad" body="Diseñada para respetar tus datos y tus decisiones." />
        <VisionItem icon="lock" color={colors.amber} title="Principalmente local" body="La prioridad será resolver tareas en el dispositivo cuando sea posible." />
      </View>
      <Text style={styles.disclaimer}>Esta es una visión de producto, no una lista de funciones disponibles.</Text>
    </Screen>
  );
}

function VisionItem({ icon, color, title, body }) {
  return (
    <View style={styles.visionRow}>
      <View style={[styles.visionIcon, { backgroundColor: `${color}20` }]}><Icon name={icon} size={19} color={color} /></View>
      <View style={styles.visionCopy}>
        <Text style={typography.bodyStrong}>{title}</Text>
        <Text style={typography.caption}>{body}</Text>
      </View>
    </View>
  );
}

const styles = themedStyles({
  hero: { gap: spacing.lg, padding: spacing.lg, borderRadius: radius.xl, backgroundColor: colors.violetSoft, borderWidth: 1, borderColor: colors.violet },
  artFrame: { width: '100%', maxWidth: 360, aspectRatio: 1.35, alignSelf: 'center', borderRadius: radius.xl, overflow: 'hidden', backgroundColor: '#111315' },
  art: { width: '100%', height: '100%' },
  heroCopy: { alignItems: 'flex-start', gap: spacing.sm },
  heroTitle: { ...typography.display, color: colors.text },
  vision: { gap: spacing.xs },
  visionRow: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  visionIcon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  visionCopy: { flex: 1, minWidth: 0, gap: 2 },
  disclaimer: { ...typography.caption, color: colors.textMuted, paddingTop: spacing.xs },
});
