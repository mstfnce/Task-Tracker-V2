import type { TranslationKey } from '../i18n/translations';
import { DEFAULT_LISTS } from '../types/task';

export function listLabel(name: string, t: (key: TranslationKey) => string) {
  const preset = DEFAULT_LISTS.find((item) => item === name);
  return preset ? t(preset) : name;
}
