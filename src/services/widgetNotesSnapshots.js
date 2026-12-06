function publicTitle(note) { return String(note?.title || 'Nota privada').trim().slice(0, 80) || 'Nota privada'; }
function excerpt(note) { return String(note?.body || '').replace(/\s+/g, ' ').trim().slice(0, 140); }

export function buildNotesWidgetSnapshot({ notes = [], filter = 'all', page = 0, pageSize = 1, exposePrivateTitles = false, now = new Date() } = {}) {
  const allowedSize = [1, 2, 3].includes(pageSize) ? pageSize : 1;
  const filtered = notes.filter((note) => {
    if (filter === 'private') return note?.private === true;
    if (filter === 'normal') return note?.private !== true;
    if (filter === 'pinned') return note?.pinned === true && note?.private !== true;
    return note?.private !== true;
  });
  const safe = filtered.map((note) => note?.private ? { id: note.id, private: true, title: exposePrivateTitles && filter === 'private' ? publicTitle(note) : 'Nota privada', pinned: Boolean(note.pinned), excerpt: '' } : { id: note.id, private: false, title: publicTitle(note), pinned: Boolean(note.pinned), excerpt: excerpt(note), updatedAt: note.updatedAt || note.createdAt || 0 });
  const pageCount = Math.max(1, Math.ceil(safe.length / allowedSize));
  const normalizedPage = ((Number(page) || 0) % pageCount + pageCount) % pageCount;
  const pages = Array.from({ length: pageCount }, (_, index) => safe.slice(index * allowedSize, (index + 1) * allowedSize));
  return { filter, page: normalizedPage, pageSize: allowedSize, pageCount, total: safe.length, items: pages[normalizedPage], pages, status: safe.length ? 'ready' : 'empty', updatedAt: now.getTime() };
}

export function buildStickyNoteSnapshot({ notes = [], configuration = {}, now = new Date() } = {}) {
  const selected = notes.find((note) => note?.id === configuration.selectedEntityId);
  if (selected?.private) return { status: 'private', source: 'note', noteId: selected.id, title: 'Nota privada', text: '', style: configuration.style || 'classic-sticky', updatedAt: now.getTime() };
  if (selected) return { status: 'ready', source: 'note', noteId: selected.id, title: publicTitle(selected), text: excerpt(selected), style: configuration.style || 'classic-sticky', updatedAt: now.getTime() };
  const text = String(configuration.independentText || '').trim().slice(0, 500);
  return { status: text ? 'ready' : 'empty', source: 'independent', noteId: null, title: '', text, style: configuration.style || 'classic-sticky', updatedAt: now.getTime() };
}

export function buildQuickNoteSnapshot({ now = new Date() } = {}) {
  return { status: 'ready', route: 'Notas', mode: 'create', updatedAt: now.getTime() };
}
