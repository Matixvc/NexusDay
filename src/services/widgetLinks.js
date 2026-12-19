// Keep the date parser strict: Date silently rolls invalid days into next month.
export function parseCalendarWidgetAction(value) {
  const match = /^(create-)?(\d{4}-\d{2}-\d{2})$/.exec(String(value || ''));
  if (!match) return null;
  const [year, month, day] = match[2].split('-').map(Number);
  const date = new Date(year, month - 1, day, 12);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return { dateKey: match[2], create: Boolean(match[1]) };
}
