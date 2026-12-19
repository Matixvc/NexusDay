import { loadValueResult, saveValue } from './storage';
import { createWidgetRegistry, WIDGET_SCHEMA_VERSION } from './widgetSystem';

export const WIDGET_REGISTRY_KEY = '@nexusday/widgets/v1/registry';

export function createPersistentWidgetRegistry(options = {}) {
  return createWidgetRegistry({
    read: async () => {
      const result = await loadValueResult(WIDGET_REGISTRY_KEY, { schema: WIDGET_SCHEMA_VERSION, instances: [] });
      if (!result.ok) throw new Error(result.error);
      if (result.value?.schema !== WIDGET_SCHEMA_VERSION) throw new Error('unsupported-widget-schema');
      return result.value;
    },
    write: (value) => saveValue(WIDGET_REGISTRY_KEY, value),
    ...options,
  });
}

export const widgetRegistry = createPersistentWidgetRegistry();
