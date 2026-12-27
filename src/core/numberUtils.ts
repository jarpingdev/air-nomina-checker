import Decimal from 'decimal.js';

/**
 * Parsea números en formato SAP español: "2.199,08", "56,37-", "-15,01", "169,85"
 */
export function parseSapNumber(raw: string | null | undefined): number | null {
  if (!raw) return null;
  let s = raw.trim().replace(/\s+/g, '');
  if (!s) return null;

  let negative = false;
  if (s.endsWith('-')) {
    negative = true;
    s = s.slice(0, -1);
  } else if (s.startsWith('-')) {
    negative = true;
    s = s.slice(1);
  }

  // Formato español: punto miles, coma decimal
  if (s.includes(',')) {
    s = s.replace(/\./g, '').replace(',', '.');
  } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
    s = s.replace(/\./g, '');
  }

  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  const val = new Decimal(s);
  return (negative ? val.neg() : val).toNumber();
}

export function round2(val: Decimal.Value): number {
  return new Decimal(val).toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toNumber();
}

export function formatEUR(val: number | null | undefined): string {
  if (val === null || val === undefined || Number.isNaN(val)) return '—';
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(val);
}

export function formatNum(val: number | null | undefined, decimals = 2): string {
  if (val === null || val === undefined || Number.isNaN(val)) return '—';
  return new Intl.NumberFormat('es-ES', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(val);
}

export function formatPct(val: number | null | undefined): string {
  if (val === null || val === undefined || Number.isNaN(val)) return '—';
  return `${formatNum(val, 2)} %`;
}

export function extractYearFromOrigen(fechaOrigen: string, fallbackYear: number): number {
  const m = fechaOrigen.match(/\/(\d{4})$/);
  if (m) return parseInt(m[1], 10);
  return fallbackYear;
}

export function extractMonthFromOrigen(fechaOrigen: string): number | null {
  const m = fechaOrigen.match(/^(\d{2})\/\d{4}$/);
  if (m) return parseInt(m[1], 10);
  return null;
}
