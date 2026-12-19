import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, FlatList, Image, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import { themedStyles, colors, layout, radius, spacing, typography } from '../theme/theme';
import { Notice, PrimaryButton, TextButton } from '../components/ui/primitives';
import { TutorialDemos } from '../components/onboarding/TutorialDemos';
import { BrandMark } from '../components/ui/BrandMark';
import { useAppData } from '../context/AppDataContext';
import { TUTORIAL_STEPS, tutorialStepIndex } from '../services/tutorialGuide';

const APP_NAME = Constants.expoConfig?.name || 'NexusDay';
const TUTORIAL_ART = {
  welcome: { source: require('../../assets/nex/character/NEX_saludando_01.png'), decorative: true },
  day: { source: require('../../assets/nex/u11/tutorial/tutorial-day.jpg') },
  notes: { source: require('../../assets/nex/u11/tutorial/tutorial-notes.jpg') },
  calendar: { source: require('../../assets/nex/u11/tutorial/tutorial-calendar.jpg') },
  themes: { source: require('../../assets/nex/character/NEX_celebrando_04.png'), decorative: true },
};
const SLIDES = TUTORIAL_STEPS.map((step) => ({ ...step, ...TUTORIAL_ART[step.imageKey] }));

/** Five local-only visual lessons. Demos own ephemeral state and never touch AppData. */
export default function OnboardingScreen({ firstRun = true, onFinish }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { settings } = useAppData();
  const reduceMotion = settings?.reduceMotion === true;
  const [index, setIndex] = useState(0);
  const [finishing, setFinishing] = useState(false);
  const [finishError, setFinishError] = useState(null);
  const pagerRef = useRef(null);
  const lastOffset = useRef(0);
  const last = index === SLIDES.length - 1;
  const compact = height < 700;
  const compactWidth = width <= 360;

  const goTo = useCallback((next) => {
    setIndex(Math.min(Math.max(next, 0), SLIDES.length - 1));
  }, []);

  const finish = useCallback(async () => {
    if (finishing) return;
    setFinishing(true);
    setFinishError(null);
    try {
      const result = await onFinish();
      if (result?.ok === false) setFinishError('No se pudo guardar el tutorial como completado. Tus datos siguen intactos; inténtalo otra vez.');
    } finally {
      setFinishing(false);
    }
  }, [finishing, onFinish]);

  useEffect(() => {
    const target = index * width;
    if (Math.abs(target - lastOffset.current) < 2) return;
    lastOffset.current = target;
    pagerRef.current?.scrollToOffset({ offset: target, animated: !reduceMotion });
  }, [index, reduceMotion, width]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (index > 0) {
        goTo(tutorialStepIndex(index, -1));
        return true;
      }
      if (!firstRun) void finish();
      return true;
    });
    return () => subscription.remove();
  }, [finish, firstRun, goTo, index]);

  const itemLayout = useCallback(
    (unusedData, itemIndex) => ({ length: width, offset: width * itemIndex, index: itemIndex }),
    [width],
  );
  const artHeight = useMemo(() => Math.max(150, Math.min(compact ? 190 : 245, width * 0.56)), [compact, width]);

  return (
    <View style={styles.root}>
      <View style={[styles.body, { paddingTop: insets.top + spacing.sm, paddingBottom: insets.bottom + spacing.sm }]}>
        {finishError ? <Notice text={finishError} tone="danger" /> : null}
        <View style={styles.topRow} accessibilityRole="header">
          <View style={styles.brand}>
            <BrandMark size={36} />
            <Text style={styles.brandName}>{APP_NAME}</Text>
          </View>
          <Text style={styles.step}>{`${index + 1} / ${SLIDES.length}`}</Text>
        </View>

        <FlatList
          ref={pagerRef}
          style={styles.pager}
          data={SLIDES}
          keyExtractor={(item) => item.key}
          horizontal
          pagingEnabled
          bounces={false}
          showsHorizontalScrollIndicator={false}
          getItemLayout={itemLayout}
          initialNumToRender={SLIDES.length}
          windowSize={SLIDES.length}
          onMomentumScrollEnd={(event) => {
            const offset = event.nativeEvent.contentOffset.x;
            lastOffset.current = offset;
            goTo(Math.round(offset / width));
          }}
          renderItem={({ item }) => (
            <View style={[styles.slidePage, { width }]}>
              <ScrollView
                style={styles.slideScroll}
                contentContainerStyle={styles.slide}
                showsVerticalScrollIndicator={false}
                bounces={false}
              >
                <View style={[styles.artFrame, item.decorative ? styles.characterFrame : null, compactWidth ? styles.artFrameCompact : null, { height: artHeight }]}>
                  <Image
                    source={item.source}
                    style={styles.art}
                    resizeMode={item.decorative ? 'contain' : 'cover'}
                    accessible={!item.decorative}
                    accessibilityRole="image"
                    accessibilityLabel={item.imageAlt}
                  />
                  <View style={styles.artBadge}><Text style={styles.artBadgeText}>{item.eyebrow}</Text></View>
                </View>
                <View style={styles.copy}>
                  <Text style={[styles.title, compactWidth ? styles.titleCompact : null]} accessibilityRole="header">{item.title}</Text>
                  <Text style={styles.subtitle}>{item.body}</Text>
                </View>
                <TutorialDemos demoId={item.demoId} />
              </ScrollView>
            </View>
          )}
        />

        <View style={styles.footer}>
          <View
            style={styles.progress}
            accessibilityRole="progressbar"
            accessibilityLabel={`Paso ${index + 1} de ${SLIDES.length}`}
            accessibilityValue={{ min: 1, max: SLIDES.length, now: index + 1 }}
          >
            {SLIDES.map((slide, dotIndex) => (
              <Pressable
                key={slide.key}
                onPress={() => goTo(dotIndex)}
                accessibilityRole="button"
                accessibilityLabel={`Ir al paso ${dotIndex + 1}: ${slide.title}`}
                accessibilityState={{ selected: dotIndex === index }}
                style={styles.progressTarget}
              >
                <View style={[styles.progressBar, dotIndex === index ? styles.progressBarActive : null]} />
              </Pressable>
            ))}
          </View>
          <View style={[styles.actions, compactWidth ? styles.actionsCompact : null]}>
            <TextButton
              label={index > 0 ? 'Atrás' : (firstRun ? 'Omitir' : 'Cerrar')}
              tone="ghost"
              onPress={() => (index > 0 ? goTo(tutorialStepIndex(index, -1)) : void finish())}
              style={styles.secondaryAction}
            />
            {index > 0 ? (
              <TextButton label={firstRun ? 'Omitir' : 'Cerrar'} tone="ghost" onPress={finish} disabled={finishing} style={styles.skipAction} />
            ) : null}
            <PrimaryButton
              label={last ? (firstRun ? 'Finalizar' : 'Listo') : 'Continuar'}
              onPress={() => (last ? void finish() : goTo(tutorialStepIndex(index, 1)))}
              disabled={finishing}
              style={styles.primaryAction}
            />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = themedStyles({
  root: { flex: 1, backgroundColor: colors.background },
  body: { flex: 1 },
  topRow: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md, paddingHorizontal: layout.gutter },
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flex: 1 },
  brandName: { ...typography.bodyStrong, color: colors.text },
  step: { ...typography.overline, color: colors.textMuted },
  pager: { flex: 1 },
  slidePage: { flexGrow: 0, flexShrink: 0, height: '100%' },
  slideScroll: { flex: 1 },
  slide: { gap: spacing.md, paddingHorizontal: layout.gutter, paddingTop: spacing.sm, paddingBottom: spacing.lg },
  artFrame: { position: 'relative', overflow: 'hidden', borderRadius: radius.xl, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.elevated },
  artFrameCompact: { borderRadius: radius.lg },
  art: { width: '100%', height: '100%' },
  characterFrame: { backgroundColor: colors.surfacePlus },
  artBadge: { position: 'absolute', left: spacing.md, bottom: spacing.md, minHeight: 32, justifyContent: 'center', paddingHorizontal: spacing.md, borderRadius: radius.pill, backgroundColor: `${colors.background}e8`, borderWidth: 1, borderColor: colors.border },
  artBadgeText: { ...typography.overline, color: colors.accent },
  copy: { gap: spacing.xs },
  title: { ...typography.display, fontSize: 30, lineHeight: 36, color: colors.text },
  titleCompact: { fontSize: 26, lineHeight: 32 },
  subtitle: { ...typography.subtitle, lineHeight: 21, color: colors.textSecondary },
  footer: { gap: spacing.sm, paddingHorizontal: layout.gutter },
  progress: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: spacing.xs },
  progressTarget: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  progressBar: { width: 24, height: 5, borderRadius: radius.pill, backgroundColor: colors.surfacePlus },
  progressBarActive: { width: 38, backgroundColor: colors.accent },
  actions: { minHeight: 52, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.xs },
  actionsCompact: { alignItems: 'stretch' },
  secondaryAction: { minHeight: 48, flex: 0, paddingHorizontal: spacing.sm },
  skipAction: { minHeight: 48, flex: 0, paddingHorizontal: spacing.xs },
  primaryAction: { minHeight: 48, flex: 1 },
});
