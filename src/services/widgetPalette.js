import { getAccentTheme, resolveAccent } from '../theme/accents';
import { getSurfaceMode } from '../theme/surfaces';

const DARK_TEXT = '#0A0A0A';
const LIGHT_TEXT = '#FFFFFF';

function channel(value) {
  const normalized = value / 255;
  return normalized <= 0.04045
    ? normalized / 12.92
    : ((normalized + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
  const match = /^#([0-9a-f]{6})$/i.exec(String(hex || ''));
  if (!match) return 0;
  const value = match[1];
  return 0.2126 * channel(parseInt(value.slice(0, 2), 16))
    + 0.7152 * channel(parseInt(value.slice(2, 4), 16))
    + 0.0722 * channel(parseInt(value.slice(4, 6), 16));
}

export function contrastRatio(foreground, background) {
  const first = luminance(foreground);
  const second = luminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

function chooseAccentText(accent) {
  return contrastRatio(LIGHT_TEXT, accent) >= contrastRatio(DARK_TEXT, accent)
    ? LIGHT_TEXT
    : DARK_TEXT;
}

export function buildWidgetPalette(surfaceId, accentId) {
  const surface = getSurfaceMode(surfaceId);
  const resolvedAccent = resolveAccent(getAccentTheme(accentId), surface.id);
  return {
    background: surface.tokens.background,
    surface: surface.tokens.surface,
    text: surface.tokens.text,
    textMuted: surface.tokens.textMuted,
    accent: resolvedAccent.accent,
    accentText: chooseAccentText(resolvedAccent.accent),
    border: surface.tokens.border,
    success: surface.tokens.mint,
    danger: surface.tokens.danger,
  };
}
