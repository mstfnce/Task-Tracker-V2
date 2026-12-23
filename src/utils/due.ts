import type { TranslationKey } from '../i18n/translations';
import { daysBetween } from '../types/task';

export function dueText(dueDate: string, today: string, t: (key: TranslationKey) => string) {
  const days = daysBetween(today, dueDate);
  if (days < 0) return t('daysLate').replace('{n}', String(-days));
  if (days === 0) return t('dueToday');
  if (days === 1) return t('dueTomorrow');
  return t('daysLeft').replace('{n}', String(days));
}
