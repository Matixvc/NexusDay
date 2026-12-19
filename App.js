import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Platform, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Constants from 'expo-constants';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { enableScreens } from 'react-native-screens';
import { AppDataProvider, useAppData } from './src/context/AppDataContext';
import { ThemeProvider, useAccentTheme } from './src/context/ThemeContext';
import { SwipeLockProvider } from './src/context/SwipeLockContext';
import OnboardingScreen from './src/screens/OnboardingScreen';
import RootNavigator from './src/navigation/RootNavigator';
import { HOME_TAB, PRIMARY_TAB_NAMES } from './src/navigation/tabs';
import { tabOrderSignature } from './src/services/tabs';
import { configureNotifications } from './src/services/notifications';
import { themedStyles, colors, spacing, typography } from './src/theme/theme';
import { useFonts } from './src/hooks/useFonts';
import ScheduleWidgetSync from './src/components/ScheduleWidgetSync';
import { BrandMark } from './src/components/ui/BrandMark';
import { acknowledge, subscribe } from './src/services/storageErrors';
import ErrorBoundary from './src/components/ErrorBoundary';

// Expo Widgets is intentionally unavailable in Expo Go. Loading it behind a guard preserves
// the regular app preview while a native development build registers the Android provider.
if (Platform.OS === 'android') {
  try {
    require('./src/widgets/ScheduleWidget');
    require('./src/widgets/RoutinesWidget');
    require('./src/widgets/NextClassWidget');
    require('./src/widgets/QuickNoteWidget');
    require('./src/widgets/NotesWidget');
    require('./src/widgets/StickyNoteWidget');
  } catch {
    // The widget becomes available after installing a build that includes the config plugin.
  }
}

enableScreens();

// Register the foreground notification handler before anything can be scheduled.
configureNotifications();

/** Nombre configurado en app.json, para que los textos sigan un rename sin tocar código. */
const APP_NAME = Constants.expoConfig?.name || 'NexusDay';

const STORAGE_ERROR_MESSAGES = {
  STORAGE_FULL: 'No hay espacio suficiente en el teléfono. Libera espacio y vuelve a intentarlo.',
  WRITE_FAILED: 'No se pudo guardar. Revisa el almacenamiento del teléfono y vuelve a intentarlo.',
  CORRUPT_DATA: 'Los datos guardados no se pudieron leer. No se cambió nada.',
  UNKNOWN: 'No se pudo guardar. Vuelve a intentarlo.',
};

function useStorageErrorAlerts() {
  const alertOpen = useRef(false);

  useEffect(() => subscribe((report) => {
    if (alertOpen.current) {
      acknowledge(report.id);
      return;
    }

    alertOpen.current = true;
    let closed = false;
    const close = () => {
      if (closed) return;
      closed = true;
      alertOpen.current = false;
      acknowledge(report.id);
    };
    Alert.alert(
      'NexusDay',
      STORAGE_ERROR_MESSAGES[report.code] || STORAGE_ERROR_MESSAGES.UNKNOWN,
      [{ text: 'Aceptar', onPress: close }],
      { cancelable: true, onDismiss: close },
    );
  }), []);
}

export default function App() {
  const { fontsLoaded } = useFonts();
  useStorageErrorAlerts();

  // Mientras las fuentes no cargan, se muestra una pantalla de carga mínima
  // para evitar que el texto parpadee entre la fuente del sistema y Manrope.
  if (!fontsLoaded) {
    return (
      <SafeAreaProvider>
        <View style={styles.fontLoading}>
          <BrandMark size={64} />
        </View>
      </SafeAreaProvider>
    );
  }

    return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <ThemeProvider>
          <AppDataProvider>
            <ScheduleWidgetSync />
            <SwipeLockProvider>
              <AppStatusBar />
              <AppShell />
            </SwipeLockProvider>
          </AppDataProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}

/**
 * The status bar icons follow the surface: light over graphite and pure black, dark over the
 * white mode. `animated={false}` because a theme swap is meant to land in the same frame as
 * the rest of the interface rather than fade into it.
 */
function AppStatusBar() {
  const { statusBar } = useAccentTheme();
  return <StatusBar style={statusBar} animated={false} />;
}

/**
 * Chooses between the first-run tutorial and the app itself.
 *
 * It lives inside both providers on purpose: it reads the onboarding flag from the data
 * context and the accent revision from the theme context, so switching the accent remounts
 * the navigator (fresh styles) while `lastRoute` puts the user back on the tab they left.
 */
function AppShell() {
  const { hydrated, onboardingCompleted, tutorialReplay, finishTutorial, tabConfig, storageRecoveryError } = useAppData();
  // Remembered so any navigator remount lands on the same registered route.
  const [lastRoute, setLastRoute] = useState(HOME_TAB);
  const [lastPrimaryRoute, setLastPrimaryRoute] = useState(HOME_TAB);

  const onRouteChange = useCallback((name) => {
    setLastRoute((previous) => (previous === name ? previous : name));
    if (PRIMARY_TAB_NAMES.includes(name)) setLastPrimaryRoute((previous) => (previous === name ? previous : name));
  }, []);

  if (storageRecoveryError) return <BootScreen message="No pudimos recuperar el almacenamiento anterior. Cierra y vuelve a abrir NexusDay para reintentar." />;
  if (!hydrated || onboardingCompleted === null) return <BootScreen />;

  if (!onboardingCompleted) {
    return <OnboardingScreen firstRun={!tutorialReplay} onFinish={finishTutorial} />;
  }

  return (
    <RootNavigator
      // The normalized legacy signature is stable for the three primary destinations.
      key={tabOrderSignature(tabConfig)}
      initialRouteName={lastRoute}
      initialPrimaryRouteName={lastPrimaryRoute}
      onRouteChange={onRouteChange}
    />
  );
}

/** Shown for the few milliseconds it takes to read the tutorial flag from AsyncStorage. */
function BootScreen({ message = 'Preparando tu d\u00eda\u2026' }) {
  return (
    <View style={styles.boot}>
      <BrandMark size={72} />
      <Text style={styles.bootName}>{APP_NAME}</Text>
      <Text style={typography.caption}>{message}</Text>
    </View>
  );
}

const styles = themedStyles({
  boot: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  bootName: { ...typography.title, color: colors.text },
  fontLoading: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
});

