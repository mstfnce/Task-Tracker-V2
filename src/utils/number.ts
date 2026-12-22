// Yalnızca rakamlardan oluşan metni sayıya çevirir, geçersizse 0 döner.
export function parseWholeNumber(text: string) {
  const clean = text.trim();
  return /^\d+$/.test(clean) ? Number(clean) : 0;
}
