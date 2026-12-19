function publicTitle(note) { return String(note?.title || 'Sin título').trim().slice(0, 80) || 'Sin título'; }
function excerpt(note) { return String(note?.body || '').replace(/\s+/g, ' ').trim().slice(0, 140); }

export function buildNotesWidgetSnapshot({ notes = [], filter = 'all', page = 0, pageSize = 1, exposePrivateTitles = false, now = new Date() } = {}) {
  const allowedSize = [1, 2, 3].includes(pageSize) ? pageSize : 1;
  const normalizedFilter = filter === 'private' ? 'all' : filter;
  const publicNotes = notes.filter((note) => note?.private !== true);
  const filtered = publicNotes.filter((note) => {
    if (normalizedFilter === 'normal') return true;
    if (normalizedFilter === 'pinned') return note?.pinned === true;
    return true;
  });
  const safe = filtered.map((note) => ({
    id: note.id,
    title: publicTitle(note),
    pinned: Boolean(note.pinned),
    excerpt: excerpt(note),
    updatedAt: note.updatedAt || note.createdAt || 0,
  }));
  const pageCount = Math.max(1, Math.ceil(safe.length / allowedSize));
  const normalizedPage = ((Number(page) || 0) % pageCount + pageCount) % pageCount;
  const pages = Array.from({ length: pageCount }, (_, index) => safe.slice(index * allowedSize, (index + 1) * allowedSize));
  return { filter: normalizedFilter, page: normalizedPage, pageSize: allowedSize, pageCount, total: safe.length, items: pages[normalizedPage], pages, status: safe.length ? 'ready' : 'empty', updatedAt: now.getTime() };
}

export function buildStickyNoteSnapshot({ notes = [], configuration = {}, now = new Date() } = {}) {
  const selected = notes.find((note) => note?.id === configuration.selectedEntityId);
  if (configuration.selectedEntityId) {
    if (!selected || selected.private === true) {
      return { status: 'empty', source: 'note', noteId: null, title: '', text: '', style: configuration.style || 'classic-sticky', updatedAt: now.getTime() };
    }
    return { status: 'ready', source: 'note', noteId: selected.id, title: publicTitle(selected), text: excerpt(selected), style: configuration.style || 'classic-sticky', updatedAt: now.getTime() };
  }
  const text = String(configuration.independentText || '').trim().slice(0, 500);
  return { status: text ? 'ready' : 'empty', source: 'independent', noteId: null, title: '', text, style: configuration.style || 'classic-sticky', updatedAt: now.getTime() };
}

export function buildQuickNoteSnapshot({ now = new Date() } = {}) {
  return { status: 'ready', route: 'Notas', mode: 'create', updatedAt: now.getTime() };
}
