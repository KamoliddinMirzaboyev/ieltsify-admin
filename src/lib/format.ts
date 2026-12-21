// Sanalarni bir xil, o'qiladigan ko'rinishda chiqarish.
// Brauzerlar 'uz-UZ' lokalini to'liq qo'llamaydi va "2026 M12 17" kabi g'alati natija beradi,
// shuning uchun oy nomlarini o'zimiz beramiz.
const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const MONTHS_SHORT = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'];

const toDate = (value: string | number | Date | null | undefined): Date | null => {
  if (value === null || value === undefined || value === '') return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};

/** 17-dekabr, 2026 */
export function formatDate(value: string | number | Date | null | undefined, short = false): string {
  const d = toDate(value);
  if (!d) return '—';
  const months = short ? MONTHS_SHORT : MONTHS;
  return `${d.getDate()}-${months[d.getMonth()]}, ${d.getFullYear()}`;
}

/** 17-dekabr, 2026 · 14:05 */
export function formatDateTime(value: string | number | Date | null | undefined): string {
  const d = toDate(value);
  if (!d) return '—';
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${formatDate(d, true)} · ${hh}:${mm}`;
}

/** 12 900 so'm */
export function formatUzs(value: number | string | null | undefined): string {
  const n = Number(value ?? 0);
  return `${Math.round(n).toLocaleString('ru-RU').replace(/,/g, ' ')} so'm`;
}
