import { createWidget } from 'expo-widgets';
import { Column, Row, Text, TextButton } from '@expo/ui/jetpack-compose';
import { background, fillMaxSize, paddingAll, width, height } from '@expo/ui/jetpack-compose/modifiers';

function NotesWidget(props, environment) {
  'widget';
  const dark = environment?.colorScheme !== 'light';
  const fallback = dark
    ? { background: '#12161A', surface: '#12161A', text: '#F4F7F8', textMuted: '#AAB5BA', accent: '#C4B5FD', accentText: '#0A0A0A', border: '#304047', success: '#B8F2D0', danger: '#FFB4AB' }
    : { background: '#F7F4FA', surface: '#F7F4FA', text: '#172126', textMuted: '#59666B', accent: '#6546D7', accentText: '#FFFFFF', border: '#D9DFEA', success: '#176756', danger: '#A32230' };
  const palette = { ...fallback, ...(props?.palette || {}) };
  const pages = Array.isArray(props?.pages) ? props.pages : [];
  const requestedPage = Number.isFinite(Number(props?.page)) ? Math.floor(Number(props.page)) : 0;
  const page = Math.max(0, Math.min(Math.max(0, pages.length - 1), requestedPage));
  const selectedItems = pages[page] || props?.items;
  const items = Array.isArray(selectedItems) ? selectedItems.filter(item => item && typeof item === 'object' && item.private !== true) : [];
  const item = items[0] || null;
  const pageCount = Math.max(1, pages.length);
  const movePage = (delta) => {
    const next = Math.max(0, Math.min(pageCount - 1, page + delta));
    return { ...props, page: next };
  };
  return <Column verticalArrangement="spaceBetween" modifiers={[fillMaxSize(), paddingAll(8), background(palette.background)]}>
    {item ? (
      <Column>
        <TextButton target={`nexopen|note|${item.id}`}>
          <Column>
            <Text color={palette.text} fontSize={16} fontWeight="700" maxLines={1} overflow="ellipsis">{item.title || 'Nota'}</Text>
            <Text color={palette.textMuted} fontSize={11} maxLines={1} overflow="ellipsis">{item.excerpt || ''}</Text>
          </Column>
        </TextButton>
      </Column>
    ) : (
      <Column>
        <Text color={palette.text} fontSize={16} fontWeight="700" maxLines={1} overflow="ellipsis">Sin notas</Text>
        <TextButton target="nexopen|notes|create">
          <Text color={palette.accent} fontSize={11} fontWeight="700" maxLines={1} overflow="ellipsis">+ Nueva</Text>
        </TextButton>
      </Column>
    )}
    {item ? (
      <Row horizontalArrangement="spaceBetween">
        <TextButton enabled={page > 0} modifiers={[width(48), height(36)]} onClick={() => movePage(-1)}>
          <Text color={palette.accent} fontSize={12} fontWeight="700" maxLines={1}>‹</Text>
        </TextButton>
        <Text color={palette.textMuted} fontSize={11} maxLines={1}>{page + 1}/{pageCount}</Text>
        <TextButton enabled={page < pageCount - 1} modifiers={[width(48), height(36)]} onClick={() => movePage(1)}>
          <Text color={palette.accent} fontSize={12} fontWeight="700" maxLines={1}>›</Text>
        </TextButton>
        <TextButton modifiers={[width(44), height(36)]} target="nexopen|notes|create">
          <Text color={palette.accent} fontSize={11} fontWeight="700" maxLines={1}>+ Nueva</Text>
        </TextButton>
      </Row>
    ) : null}
  </Column>;
}
export const notesWidget = createWidget('NotesWidget', NotesWidget, { filter: 'all', page: 0, pageSize: 2, pageCount: 1, total: 0, items: [], status: 'empty', updatedAt: 0 });

