export type AuditSeverity = 'ok' | 'warning' | 'error' | 'info';

export type ClaveGrupo = 'A1' | 'A2' | 'A3' | 'A4' | 'A5' | 'B1' | 'C' | 'D' | 'TECH';

export interface PayrollHeader {
  empresa: string;
  cif: string;
  periodoTexto: string;
  periodoMes: number; // 1-12
  periodoAnio: number; // e.g. 2026
  esPagaExtra?: boolean;
  dias: number;
  empleadoNombre: string;
  empleadoId: string;
  dni: string;
  numEmpleado: string;
  centroTrabajo: string;
  fechaAlta: string;
  fechaAntiguedad: string;
  grupoFuncional: string;
  grupoProfesional: string;
  banda: string; // VIII, VI, V.2, V.1
  nivel: string; // 3A, 3B, 4A, 4B, 4C, 4D, 5, 5R...
  salarioBaseCabecera: number;
  naf: string;
  remunPeriodoSS: number;
  prorrataSS: number;
  totalBaseSS: number;
  grupoCotizacion: string;
  baseMinimaSS: number;
  baseMaximaSS: number;
  baseContComunes: number;
  pctContComunes: number;
  baseContProf: number;
  pctContProf: number;
  pctHEFM: number;
  pctRestoHE: number;
  baseIRPF: number;
  pctIRPF: number;
  totalDescuentos: number;
  totalAbonos: number;
  liquidoPercibir: number;
  iban: string;
}

export interface PayrollLine {
  id: string;
  claveGrupo: ClaveGrupo;
  codigo: string; // e.g. "0080", "/398", "5200"
  concepto: string;
  fechaOrigen: string; // "MM/YYYY"
  cantidad: number | null;
  descuento: number | null;
  abono: number | null;
  incideSS: number | null;
}

export interface ParsedPayroll {
  header: PayrollHeader;
  lines: PayrollLine[];
  rawPageCount: number;
}

export interface AuditCheck {
  id: string;
  category:
    | 'cuadre'
    | 'salario_base'
    | 'pluses'
    | 'seguridad_social'
    | 'irpf'
    | 'beneficios'
    | 'atrasos';
  title: string;
  severity: AuditSeverity;
  expected?: string;
  actual?: string;
  difference?: number;
  detail: string;
  reference?: string;
}

export interface LineExplanation {
  lineId: string;
  titulo: string;
  explicacion: string;
  referenciaConvenio: string;
  categoria: string;
  catalogada: boolean;
  tasaUnitariaCalculada?: number;
  tasaConvenioEsperada?: number;
  severity: AuditSeverity;
  notaVerificacion?: string;
}

export interface AuditReport {
  payroll: ParsedPayroll;
  checks: AuditCheck[];
  lineExplanations: Record<string, LineExplanation>;
  summary: {
    okCount: number;
    warningCount: number;
    errorCount: number;
    infoCount: number;
    overallStatus: AuditSeverity;
    tieneAtrasos: boolean;
    esPagaExtra?: boolean;
    incrementoDetectadoPct?: number;
  };
}
