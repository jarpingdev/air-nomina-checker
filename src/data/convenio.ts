import Decimal from 'decimal.js';

export interface SalaryBandLevel {
  banda: string;
  nivel: string; // Normalizado: "3A", "3B", "4A", "4B", "4C", "4D", "5", "5R", "VI", "V.2", "V.1", "ING_GP2", "ING_TM", "ING_TS"
  etiqueta: string;
  minMensual: number;
  minAnual: number;
  maxMensual?: number;
  maxAnual?: number;
  heTipoA?: number;
  heTipoB?: number;
  variableTargetPct: number;
}

export interface PlusesTabla {
  antiguedadQuinquenio: number;
  previsionSocialQuinquenio: number;
  dobleTurnoHora: number;
  tripleTurnoHora: number;
  fijoTardeHora: number;
  fijoNocheHora: number;
  jornadasEspecialesDia: number;
  nocturnidadHora: number;
  lineaVueloHora: number;
  teamLeaderMes: number;
  ayudaComidaTurnoDia: number;
  calendarioSaturacionHora: number;
  ayudaEnsenanza3a9: number;
  ayudaEnsenanza10a18: number;
  ayudaDiscapacidadMes: number;
  quebrantoMonedaMes: number;
  bolsaFlexLaborableHora: number;
  bolsaFlexNoLaborableHora: number;
  compGP56NoLaborableDia: number;
  aportPPGP56NoLaborableDia: number;
  asistenciaCursosHora: number;
  monitorajeHora: number;
  compArt96Dia: number;
  heGP4TipoA: number;
  heGP4TipoB: number;
}

export interface ConvenioYearTable {
  anio: number;
  estado: 'definitiva' | 'provisional';
  fuenteBOE: string;
  incrementoSobreAnteriorPct: number;
  nota: string;
  pluses: PlusesTabla;
  niveles: Record<string, SalaryBandLevel>;
}

const r2 = (n: Decimal.Value): number =>
  new Decimal(n).toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toNumber();

// Tablas oficiales definitivas 2024 — BOE-A-2025-9799 (págs. 61-62)
export const TABLA_2024: ConvenioYearTable = {
  anio: 2024,
  estado: 'definitiva',
  fuenteBOE: 'BOE-A-2025-9799 (17/05/2025)',
  incrementoSobreAnteriorPct: 3.0,
  nota: 'Tablas salariales definitivas 2024 (+3,00 % sobre 2023).',
  pluses: {
    antiguedadQuinquenio: 50.32,
    previsionSocialQuinquenio: 50.0,
    dobleTurnoHora: 0.95,
    tripleTurnoHora: 1.14,
    fijoTardeHora: 0.95,
    fijoNocheHora: 1.49,
    jornadasEspecialesDia: 138.26,
    nocturnidadHora: 2.66,
    lineaVueloHora: 0.47,
    teamLeaderMes: 112.61,
    ayudaComidaTurnoDia: 3.85,
    calendarioSaturacionHora: 18.58,
    ayudaEnsenanza3a9: 22.48,
    ayudaEnsenanza10a18: 26.36,
    ayudaDiscapacidadMes: 67.15,
    quebrantoMonedaMes: 67.15,
    bolsaFlexLaborableHora: 9.7,
    bolsaFlexNoLaborableHora: 17.28,
    compGP56NoLaborableDia: 138.26,
    aportPPGP56NoLaborableDia: 186.49,
    asistenciaCursosHora: 13.96,
    monitorajeHora: 23.25,
    compArt96Dia: 186.49,
    heGP4TipoA: 34.18,
    heGP4TipoB: 38.46,
  },
  niveles: {
    ING_GP2: { banda: 'VIII', nivel: 'ING_GP2', etiqueta: 'Salario Ingreso GP2', minMensual: 1716.4, minAnual: 24030, variableTargetPct: 0 },
    '3A': { banda: 'VIII', nivel: '3A', etiqueta: 'Banda VIII · Nivel 3-A', minMensual: 2053.26, minAnual: 28746, maxMensual: 2752.44, maxAnual: 38534, heTipoA: 18.68, heTipoB: 21.03, variableTargetPct: 6 },
    '3B': { banda: 'VIII', nivel: '3B', etiqueta: 'Banda VIII · Nivel 3-B', minMensual: 2290.13, minAnual: 32062, maxMensual: 2752.44, maxAnual: 38534, heTipoA: 19.57, heTipoB: 22.02, variableTargetPct: 6 },
    '4A': { banda: 'VIII', nivel: '4A', etiqueta: 'Banda VIII · Nivel 4-A', minMensual: 2445.81, minAnual: 34241, maxMensual: 2939.82, maxAnual: 41157, heTipoA: 21.71, heTipoB: 24.32, variableTargetPct: 6 },
    '4B': { banda: 'VIII', nivel: '4B', etiqueta: 'Banda VIII · Nivel 4-B', minMensual: 2601.69, minAnual: 36424, maxMensual: 2939.82, maxAnual: 41157, heTipoA: 22.31, heTipoB: 24.99, variableTargetPct: 6 },
    '4C': { banda: 'VIII', nivel: '4C', etiqueta: 'Banda VIII · Nivel 4-C', minMensual: 2757.36, minAnual: 38603, maxMensual: 3222.82, maxAnual: 45119, heTipoA: 22.89, heTipoB: 25.65, variableTargetPct: 6 },
    '4D': { banda: 'VIII', nivel: '4D', etiqueta: 'Banda VIII · Nivel 4-D', minMensual: 2913.13, minAnual: 40784, maxMensual: 3222.82, maxAnual: 45119, heTipoA: 24.44, heTipoB: 27.25, variableTargetPct: 6 },
    '5': { banda: 'VIII', nivel: '5', etiqueta: 'Banda VIII · Nivel 5', minMensual: 2913.13, minAnual: 40784, maxMensual: 3516.21, maxAnual: 49227, heTipoA: 26.56, heTipoB: 29.64, variableTargetPct: 6 },
    '5R': { banda: 'VIII', nivel: '5R', etiqueta: 'Banda VIII · Nivel 5R', minMensual: 2960.41, minAnual: 41446, maxMensual: 3516.21, maxAnual: 49227, heTipoA: 26.96, heTipoB: 30.09, variableTargetPct: 6 },
    VI: { banda: 'VI', nivel: 'VI', etiqueta: 'Banda VI', minMensual: 2973.93, minAnual: 41635, maxMensual: 4700.95, maxAnual: 65813, heTipoA: 34.18, heTipoB: 38.46, variableTargetPct: 8 },
    'V.2': { banda: 'V.2', nivel: 'V.2', etiqueta: 'Banda V.2', minMensual: 3722.98, minAnual: 52122, maxMensual: 6524.49, maxAnual: 91343, variableTargetPct: 10 },
    'V.1': { banda: 'V.1', nivel: 'V.1', etiqueta: 'Banda V.1', minMensual: 4466.87, minAnual: 62536, maxMensual: 7716.63, maxAnual: 108033, variableTargetPct: 12 },
  },
};

// Tablas oficiales definitivas 2025 — BOE-A-2025-9799 (págs. 63-64)
export const TABLA_2025: ConvenioYearTable = {
  anio: 2025,
  estado: 'definitiva',
  fuenteBOE: 'BOE-A-2025-9799 (17/05/2025)',
  incrementoSobreAnteriorPct: 2.0,
  nota: 'Tablas salariales definitivas 2025 (+2,00 % sobre 2024).',
  pluses: {
    antiguedadQuinquenio: 51.33,
    previsionSocialQuinquenio: 51.33,
    dobleTurnoHora: 0.97,
    tripleTurnoHora: 1.16,
    fijoTardeHora: 0.97,
    fijoNocheHora: 1.52,
    jornadasEspecialesDia: 141.03,
    nocturnidadHora: 2.71,
    lineaVueloHora: 0.48,
    teamLeaderMes: 114.86,
    ayudaComidaTurnoDia: 3.93,
    calendarioSaturacionHora: 18.95,
    ayudaEnsenanza3a9: 22.93,
    ayudaEnsenanza10a18: 26.89,
    ayudaDiscapacidadMes: 68.49,
    quebrantoMonedaMes: 68.49,
    bolsaFlexLaborableHora: 9.89,
    bolsaFlexNoLaborableHora: 17.63,
    compGP56NoLaborableDia: 141.03,
    aportPPGP56NoLaborableDia: 190.22,
    asistenciaCursosHora: 14.24,
    monitorajeHora: 23.72,
    compArt96Dia: 190.22,
    heGP4TipoA: 34.86,
    heGP4TipoB: 39.23,
  },
  niveles: {
    ING_GP2: { banda: 'VIII', nivel: 'ING_GP2', etiqueta: 'Salario Ingreso GP2', minMensual: 1750.73, minAnual: 24510, variableTargetPct: 0 },
    '3A': { banda: 'VIII', nivel: '3A', etiqueta: 'Banda VIII · Nivel 3-A', minMensual: 2094.33, minAnual: 29321, maxMensual: 2807.49, maxAnual: 39305, heTipoA: 19.05, heTipoB: 21.45, variableTargetPct: 6 },
    '3B': { banda: 'VIII', nivel: '3B', etiqueta: 'Banda VIII · Nivel 3-B', minMensual: 2335.93, minAnual: 32703, maxMensual: 2807.49, maxAnual: 39305, heTipoA: 19.96, heTipoB: 22.46, variableTargetPct: 6 },
    '4A': { banda: 'VIII', nivel: '4A', etiqueta: 'Banda VIII · Nivel 4-A', minMensual: 2494.73, minAnual: 34926, maxMensual: 2998.62, maxAnual: 41981, heTipoA: 22.14, heTipoB: 24.81, variableTargetPct: 6 },
    '4B': { banda: 'VIII', nivel: '4B', etiqueta: 'Banda VIII · Nivel 4-B', minMensual: 2653.72, minAnual: 37152, maxMensual: 2998.62, maxAnual: 41981, heTipoA: 22.76, heTipoB: 25.49, variableTargetPct: 6 },
    '4C': { banda: 'VIII', nivel: '4C', etiqueta: 'Banda VIII · Nivel 4-C', minMensual: 2812.51, minAnual: 39375, maxMensual: 3287.28, maxAnual: 46022, heTipoA: 23.35, heTipoB: 26.16, variableTargetPct: 6 },
    '4D': { banda: 'VIII', nivel: '4D', etiqueta: 'Banda VIII · Nivel 4-D', minMensual: 2971.39, minAnual: 41599, maxMensual: 3287.28, maxAnual: 46022, heTipoA: 24.93, heTipoB: 27.8, variableTargetPct: 6 },
    '5': { banda: 'VIII', nivel: '5', etiqueta: 'Banda VIII · Nivel 5', minMensual: 2971.39, minAnual: 41599, maxMensual: 3586.53, maxAnual: 50211, heTipoA: 27.09, heTipoB: 30.23, variableTargetPct: 6 },
    '5R': { banda: 'VIII', nivel: '5R', etiqueta: 'Banda VIII · Nivel 5R', minMensual: 3019.62, minAnual: 42275, maxMensual: 3586.53, maxAnual: 50211, heTipoA: 27.5, heTipoB: 30.69, variableTargetPct: 6 },
    VI: { banda: 'VI', nivel: 'VI', etiqueta: 'Banda VI', minMensual: 3033.41, minAnual: 42468, maxMensual: 4794.97, maxAnual: 67130, heTipoA: 34.86, heTipoB: 39.23, variableTargetPct: 8 },
    'V.2': { banda: 'V.2', nivel: 'V.2', etiqueta: 'Banda V.2', minMensual: 3797.44, minAnual: 53164, maxMensual: 6654.98, maxAnual: 93170, variableTargetPct: 10 },
    'V.1': { banda: 'V.1', nivel: 'V.1', etiqueta: 'Banda V.1', minMensual: 4556.21, minAnual: 63787, maxMensual: 7870.96, maxAnual: 110193, variableTargetPct: 12 },
  },
};

/**
 * Escala una tabla base por un porcentaje (ej. +5.0% para 2026 provisional).
 * SAP calcula el salario mensual como (anual_base * factor) / 14 para evitar derivas.
 */
export function scaleTable(
  base: ConvenioYearTable,
  anio: number,
  incrementPct: number,
  estado: 'definitiva' | 'provisional',
  fuenteBOE: string,
  nota: string
): ConvenioYearTable {
  const factor = new Decimal(1).plus(new Decimal(incrementPct).div(100));

  const pluses = Object.fromEntries(
    Object.entries(base.pluses).map(([k, v]) => [k, r2(new Decimal(v).mul(factor))])
  ) as unknown as PlusesTabla;

  const niveles: Record<string, SalaryBandLevel> = {};
  for (const [key, lvl] of Object.entries(base.niveles)) {
    // SAP parte de anual / 14 (ej. 29321 / 14 * 1.05 = 2199.08)
    const minMensualExact = r2(new Decimal(lvl.minAnual).div(14).mul(factor));
    const minAnual = r2(new Decimal(minMensualExact).mul(14));
    niveles[key] = {
      ...lvl,
      minMensual: minMensualExact,
      minAnual,
      maxMensual: lvl.maxMensual ? r2(new Decimal(lvl.maxMensual).mul(factor)) : undefined,
      maxAnual: lvl.maxAnual ? r2(new Decimal(lvl.maxAnual).mul(factor)) : undefined,
      heTipoA: lvl.heTipoA ? r2(new Decimal(lvl.heTipoA).mul(factor)) : undefined,
      heTipoB: lvl.heTipoB ? r2(new Decimal(lvl.heTipoB).mul(factor)) : undefined,
    };
  }

  return {
    anio,
    estado,
    fuenteBOE,
    incrementoSobreAnteriorPct: incrementPct,
    nota,
    pluses,
    niveles,
  };
}

// Tablas provisionales 2026 (+5,00 % = 3,0 % IPC a cuenta + 2,0 % recuperación) — BOE-A-2026-23241
export const TABLA_2026_PROV: ConvenioYearTable = scaleTable(
  TABLA_2025,
  2026,
  5.0,
  'provisional',
  'BOE-A-2026-23241 (05/11/2026)',
  'Tablas provisionales 2026 (+5,00 %: 3,0 % IPC a cuenta + 2,0 % recuperación). Regularización con IPC definitivo dic. 2026 en ene/feb 2027.'
);

export const CONVENIO_TABLES: Record<number, ConvenioYearTable> = {
  2024: TABLA_2024,
  2025: TABLA_2025,
  2026: TABLA_2026_PROV,
};

export function normalizeNivel(nivelRaw: string, bandaRaw?: string): string {
  const clean = nivelRaw.trim().toUpperCase().replace(/[\s-]/g, '');
  if (['3A', '3B', '4A', '4B', '4C', '4D', '5', '5R'].includes(clean)) {
    return clean;
  }
  const b = (bandaRaw || '').trim().toUpperCase();
  if (['VI', 'V.2', 'V.1'].includes(b)) return b;
  if (b === 'V2') return 'V.2';
  if (b === 'V1') return 'V.1';
  return clean || b || '3A';
}

export function getTableForYear(anio: number): ConvenioYearTable {
  if (CONVENIO_TABLES[anio]) return CONVENIO_TABLES[anio];
  if (anio > 2026) return TABLA_2026_PROV;
  return TABLA_2024;
}

export const JORNADAS_ANUALES = {
  general: { label: 'Jornada general', horas: 1685 },
  dobleTurno: { label: 'Doble turno', horas: 1649.55 },
  tripleTurno: { label: 'Triple turno', horas: 1622.05 },
  tardeNoche: { label: 'Tarde / Noche', horas: 1597.35 },
  saturacion: { label: 'Calendario saturación', horas: 1541 },
};
