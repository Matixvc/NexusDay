export const SETTINGS_SECTIONS = Object.freeze([
  { id: 'profile', title: 'Perfil', subtitle: 'Identidad y resumen personal', icon: 'user' },
  { id: 'appearance', title: 'Apariencia y personalización', subtitle: 'Tema, acento y movimiento', icon: 'palette' },
  { id: 'notifications', title: 'Alarmas y notificaciones', subtitle: 'Permisos y avisos de Android', icon: 'bell' },
  { id: 'privacy', title: 'Privacidad y seguridad', subtitle: 'Protección de datos privados', icon: 'shieldCheck' },
  { id: 'widgets', title: 'Widgets Android', subtitle: 'Contenido visible en la pantalla de inicio', icon: 'schedule' },
  { id: 'data', title: 'Datos, respaldos y restauración', subtitle: 'Almacenamiento y copias locales', icon: 'folder' },
  { id: 'help', title: 'Ayuda y acerca de NexusDay', subtitle: 'Tutorial, versión y funcionamiento local', icon: 'info' },
]);

export const SETTINGS_INDEX = Object.freeze([
  { id: 'profile-identity', sectionId: 'profile', label: 'Perfil', detail: 'Nombre, ocupación e identidad local', keywords: ['nombre', 'carrera', 'ocupacion', 'avatar', 'iniciales'] },
  { id: 'profile-summary', sectionId: 'profile', label: 'Resumen personal', detail: 'Actividad y próximos compromisos', keywords: ['estadisticas', 'rutinas', 'notas', 'eventos', 'actividades'] },
  { id: 'theme', sectionId: 'appearance', label: 'Tema', detail: 'Blanco, Oscuro o Nex', keywords: ['apariencia', 'modo', 'claro', 'oscuro', 'nex'] },
  { id: 'accent', sectionId: 'appearance', label: 'Color de acento', detail: 'Seis acentos históricos', keywords: ['color', 'personalizacion', 'violeta', 'menta', 'ambar', 'coral'] },
  { id: 'motion', sectionId: 'appearance', label: 'Reducir animaciones', detail: 'Preferencia de movimiento', keywords: ['animacion', 'movimiento', 'transicion', 'accesibilidad'] },
  { id: 'notifications', sectionId: 'notifications', label: 'Notificaciones', detail: 'Estado y acceso a Android', keywords: ['avisos', 'recordatorios', 'sonido', 'vibracion', 'canal'] },
  { id: 'microphone', sectionId: 'notifications', label: 'Micrófono', detail: 'Permiso para notas de voz', keywords: ['audio', 'voz', 'grabar', 'grabacion'] },
  { id: 'exact-alarms', sectionId: 'notifications', label: 'Alarmas exactas', detail: 'Precisión administrada por Android', keywords: ['alarma', 'exacta', 'permiso', 'sonido'] },
  { id: 'biometrics', sectionId: 'privacy', label: 'Desbloqueo biométrico', detail: 'Huella, rostro o PIN del dispositivo', keywords: ['huella', 'biometria', 'rostro', 'pin', 'autenticacion'] },
  { id: 'privacy', sectionId: 'privacy', label: 'Privacidad', detail: 'Protección de notas y gastos privados', keywords: ['seguridad', 'proteger', 'datos privados'] },
  { id: 'widget-details', sectionId: 'widgets', label: 'Widgets Android', detail: 'Nombres y horas del horario', keywords: ['widget', 'pantalla de inicio', 'clases'] },
  { id: 'backup-export', sectionId: 'data', label: 'Exportar copia', detail: 'Crear un respaldo JSON local', keywords: ['copia', 'respaldo', 'exportar', 'guardar'] },
  { id: 'backup-import', sectionId: 'data', label: 'Restaurar copia', detail: 'Importar un respaldo de NexusDay', keywords: ['restaurar', 'importar', 'recuperar', 'copia'] },
  { id: 'storage', sectionId: 'data', label: 'Almacenamiento local', detail: 'Uso de adjuntos, audio y exportaciones', keywords: ['espacio', 'archivos', 'recalcular', 'limpiar'] },
  { id: 'delete-data', sectionId: 'data', label: 'Borrar colecciones', detail: 'Acción destructiva con confirmación', keywords: ['eliminar', 'borrar', 'datos'] },
  { id: 'tutorial', sectionId: 'help', label: 'Tutorial', detail: 'Repetir los cinco pasos', keywords: ['ayuda', 'guia', 'onboarding'] },
  { id: 'about', sectionId: 'help', label: 'Acerca de NexusDay', detail: 'Versión y funcionamiento local', keywords: ['informacion', 'aplicacion', 'version', 'expo', 'local'] },
]);

export function normalizeSettingsQuery(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('es')
    .trim()
    .replace(/\s+/g, ' ');
}

export function searchSettings(query, index = SETTINGS_INDEX) {
  const normalized = normalizeSettingsQuery(query);
  if (!normalized) return [];
  const terms = normalized.split(' ');
  return index.filter((item) => {
    const searchable = normalizeSettingsQuery([item.label, item.detail, ...(item.keywords || [])].join(' '));
    return terms.every((term) => searchable.includes(term));
  });
}
