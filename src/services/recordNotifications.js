/** Decline a late notification result if its scheduling inputs or links have changed. */
export function notificationLinkPatch(expected, schedulingFields, links) {
  const fields = [...schedulingFields, ...Object.keys(links)];
  return current => fields.every(field => (current[field] ?? null) === (expected[field] ?? null)) ? links : null;
}
