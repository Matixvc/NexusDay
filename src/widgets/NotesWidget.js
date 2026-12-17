import { createWidget } from 'expo-widgets';
import { Column, Text, TextButton } from '@expo/ui/jetpack-compose';
import { background, fillMaxSize, paddingAll } from '@expo/ui/jetpack-compose/modifiers';

function NotesWidget(props, environment) {
  'widget';
  const dark = environment?.colorScheme !== 'light';
  const accent = dark ? '#C4B5FD' : '#6546D7';
  const pages = Array.isArray(props?.pages) ? props.pages : [];
  const requestedPage = Number.isFinite(Number(props?.page)) ? Math.floor(Number(props.page)) : 0;
  const page = Math.max(0, Math.min(Math.max(0, pages.length - 1), requestedPage));
  const selectedItems = pages[page] || props?.items;
  const items = Array.isArray(selectedItems) ? selectedItems.filter(item => item && typeof item === 'object' && item.private !== true) : [];
  const publicTotal = pages.length
    ? pages.reduce((total, pageItems) => total + (Array.isArray(pageItems)
      ? pageItems.filter(item => item && typeof item === 'object' && item.private !== true).length
      : 0), 0)
    : (Array.isArray(props?.items)
      ? props.items.filter(item => item && typeof item === 'object' && item.private !== true).length
      : 0);
  return <Column verticalArrangement="spaceBetween" modifiers={[fillMaxSize(), paddingAll(14), background(dark ? '#12161A' : '#F7F4FA')]}>
    <Column modifiers={[paddingAll(4)]}><Text color={accent} fontSize={12} fontWeight="700">Mis notas</Text><Text color={dark ? '#AAB5BA' : '#59666B'} fontSize={11}>{publicTotal}</Text></Column>
    {items.length ? <Column>{items.map((item) => <TextButton key={item.id} target={`nexopen|note|${item.id}`}><Column><Text color={dark ? '#F4F7F8' : '#172126'} fontSize={14} fontWeight="700" maxLines={1}>{item.title}</Text>{item.excerpt ? <Text color={dark ? '#AAB5BA' : '#59666B'} fontSize={12} maxLines={2}>{item.excerpt}</Text> : null}</Column></TextButton>)}</Column> : <Text color={dark ? '#F4F7F8' : '#172126'} fontSize={16} fontWeight="700">Sin notas para este filtro</Text>}
    <Column modifiers={[paddingAll(4)]}>
      {pages.length > 1 ? <TextButton onClick={() => ({ ...props, page: (page + 1) % pages.length })}><Column modifiers={[paddingAll(8)]}><Text color={accent} fontSize={12}>Siguiente · {page + 1}/{pages.length}</Text></Column></TextButton> : null}
      <TextButton target="nexopen|notes|create"><Column modifiers={[paddingAll(8)]}><Text color={accent} fontSize={12}>+ Nueva</Text></Column></TextButton>
    </Column>
  </Column>;
}
export const notesWidget = createWidget('NotesWidget', NotesWidget, { filter: 'all', page: 0, pageSize: 2, pageCount: 1, total: 0, items: [], status: 'empty', updatedAt: 0 });

