import type { Language } from '../i18n/translations';

const LOCALES = { tr: 'tr-TR', en: 'en-US' } as const;

export function parseIsoDate(date: string) {
  return new Date(`${date}T00:00:00`);
}

// toISOString UTC'ye çevirdiği için gün kayabilir; yerel tarih elle yazılıyor.
export function toIsoDate(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function formatDate(date: string, language: Language) {
  return parseIsoDate(date).toLocaleDateString(LOCALES[language], {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

// SQLite'ın datetime('now') değeri UTC'dir.
export function formatTimestamp(utc: string, language: Language) {
  return new Date(`${utc.replace(' ', 'T')}Z`).toLocaleString(LOCALES[language], {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}
