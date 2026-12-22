export function parseIsoDate(date: string) {
  return new Date(`${date}T00:00:00`);
}

// toISOString UTC'ye çevirdiği için gün kayabilir; yerel tarih elle yazılıyor.
export function toIsoDate(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function formatDate(date: string) {
  return parseIsoDate(date).toLocaleDateString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
