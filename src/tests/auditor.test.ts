import { describe, it, expect } from 'vitest';
import { parseSapNumber } from '../core/numberUtils';
import { parseTokensFromPages, type PdfTextToken } from '../core/sapTokensParser';
import { auditPayroll } from '../core/auditor';
import { runSimulation, simulateEfectoAbril } from '../core/simulator';
import { TABLA_2026_PROV } from '../data/convenio';
import type { ParsedPayroll } from '../types/payroll';

/** Fixture sintético genérico de nómina SAP (sin datos reales de ningún empleado). */
function createSyntheticPayroll(): ParsedPayroll {
  return {
    rawPageCount: 2,
    header: {
      empresa: 'AIR Operations, S.L.',
      cif: 'B00000000',
      periodoTexto: 'Noviembre (01.11.2026 a 30.11.2026)',
      periodoMes: 11,
      periodoAnio: 2026,
      dias: 30,
      empleadoNombre: 'TEST USER',
      empleadoId: '100000',
      dni: '00000000A',
      numEmpleado: '00000001',
      centroTrabajo: 'Centro Ejemplo',
      fechaAlta: '01.01.2024',
      fechaAntiguedad: '01.01.2024',
      grupoFuncional: 'TALLER',
      grupoProfesional: '2',
      banda: 'VIII',
      nivel: '3A',
      salarioBaseCabecera: 2199.08,
      naf: '',
      remunPeriodoSS: 2639.96,
      prorrataSS: 366.51,
      totalBaseSS: 3006.47,
      grupoCotizacion: '08',
      baseMinimaSS: 1424.4,
      baseMaximaSS: 5101.2,
      baseContComunes: 3006.47,
      pctContComunes: 4.85,
      baseContProf: 3206.47,
      pctContProf: 1.65,
      pctHEFM: 2.0,
      pctRestoHE: 4.7,
      baseIRPF: 2806.08,
      pctIRPF: 18.0,
      totalDescuentos: 722.01,
      totalAbonos: 2806.08,
      liquidoPercibir: 2084.07,
      iban: 'ES00 0000 0000 0000 0000 0000',
    },
    lines: [
      { id: 's-01', claveGrupo: 'A1', codigo: '0080', concepto: 'SALARIO BASE', fechaOrigen: '11/2026', cantidad: null, descuento: null, abono: 2199.08, incideSS: 2199.08 },
      { id: 's-02', claveGrupo: 'A1', codigo: '2770', concepto: 'AJUSTE INCR. S.VIDA', fechaOrigen: '11/2026', cantidad: null, descuento: null, abono: -4.0, incideSS: null },
      { id: 's-03', claveGrupo: 'A2', codigo: '5200', concepto: 'PLUS DOBLE TURNO', fechaOrigen: '10/2026', cantidad: 150.0, descuento: null, abono: 153.0, incideSS: 153.0 },
      { id: 's-04', claveGrupo: 'A2', codigo: '5160', concepto: 'PLUS DE NOCTURNIDAD', fechaOrigen: '10/2026', cantidad: 10.0, descuento: null, abono: 28.5, incideSS: 28.5 },
      { id: 's-05', claveGrupo: 'A3', codigo: '5571', concepto: 'HRS.BOL.FLEX.D.N.L.', fechaOrigen: '10/2026', cantidad: 10.0, descuento: null, abono: 185.1, incideSS: 185.1 },
      { id: 's-06', claveGrupo: 'A3', codigo: '5310', concepto: 'HORAS EXTRA. TIPO A', fechaOrigen: '10/2026', cantidad: 10.0, descuento: null, abono: 200.0, incideSS: null },
      { id: 's-07', claveGrupo: 'B1', codigo: '5208', concepto: 'AYUDA COMIDA - TURNO', fechaOrigen: '10/2026', cantidad: 10.0, descuento: null, abono: 41.3, incideSS: 41.3 },
      { id: 's-08', claveGrupo: 'A1', codigo: '0080', concepto: 'SALARIO BASE', fechaOrigen: '08/2026', cantidad: null, descuento: null, abono: 104.72, incideSS: 104.72 },
      { id: 's-09', claveGrupo: 'A1', codigo: '5599', concepto: 'HRS. CONF. LABORAL NO COT', fechaOrigen: '08/2026', cantidad: null, descuento: null, abono: -38.8, incideSS: -38.8 },
      { id: 's-10', claveGrupo: 'A2', codigo: '2193', concepto: 'IMPORTE A CUENTA', fechaOrigen: '08/2026', cantidad: null, descuento: null, abono: -62.82, incideSS: -62.82 },
      { id: 's-11', claveGrupo: 'C', codigo: '2350', concepto: 'APORTAC. OBLIG. EMPL. PP', fechaOrigen: '11/2026', cantidad: 0.4, descuento: 8.8, abono: null, incideSS: null },
      { id: 's-12', claveGrupo: 'C', codigo: '/398', concepto: 'Acum.TR.cotiz.Seg.Soc.', fechaOrigen: '11/2026', cantidad: null, descuento: 208.12, abono: null, incideSS: null },
      { id: 's-13', claveGrupo: 'C', codigo: '/401', concepto: 'Retención a cta. IRPF', fechaOrigen: '11/2026', cantidad: 18.0, descuento: 505.09, abono: null, incideSS: null },
      { id: 's-14', claveGrupo: 'D', codigo: '3352', concepto: 'APORT. OBLIG. EMPRESA PP', fechaOrigen: '11/2026', cantidad: null, descuento: null, abono: null, incideSS: 21.99 },
      { id: 's-15', claveGrupo: 'D', codigo: '778E', concepto: 'SEG. MED. EMPR. S. SOCIAL', fechaOrigen: '11/2026', cantidad: null, descuento: null, abono: null, incideSS: 41.67 },
    ],
  };
}

describe('parseSapNumber', () => {
  it('parsea números positivos y negativos formato SAP español', () => {
    expect(parseSapNumber('2.199,08')).toBe(2199.08);
    expect(parseSapNumber('56,37-')).toBe(-56.37);
    expect(parseSapNumber('-15,01')).toBe(-15.01);
    expect(parseSapNumber('169,85')).toBe(169.85);
    expect(parseSapNumber('0,40')).toBe(0.4);
    expect(parseSapNumber('')).toBeNull();
  });
});

describe('Tablas 2026 provisional (+5 %)', () => {
  it('calcula correctamente las tarifas 2026 (+5 % sobre BOE-A-2025-9799)', () => {
    expect(TABLA_2026_PROV.niveles['3A'].minMensual).toBe(2199.08);
    expect(TABLA_2026_PROV.pluses.dobleTurnoHora).toBe(1.02);
    expect(TABLA_2026_PROV.pluses.nocturnidadHora).toBe(2.85);
    expect(TABLA_2026_PROV.pluses.bolsaFlexNoLaborableHora).toBe(18.51);
    expect(TABLA_2026_PROV.niveles['3A'].heTipoA).toBe(20.0);
    expect(TABLA_2026_PROV.pluses.ayudaComidaTurnoDia).toBe(4.13);
    expect(TABLA_2026_PROV.pluses.ayudaEnsenanza10a18).toBe(28.23);
  });
});

describe('auditPayroll sobre fixture sintético', () => {
  it('cuadra al céntimo y detecta aviso de Importe a Cuenta en meses con huelga', () => {
    const report = auditPayroll(createSyntheticPayroll());
    expect(report.checks.find((c) => c.id === 'cuadre-aritmetico')?.severity).toBe('ok');
    expect(report.checks.find((c) => c.id === 'salario-base')?.severity).toBe('ok');
    expect(report.checks.find((c) => c.id === 'pluses-unitarios')?.severity).toBe('ok');
    expect(report.checks.find((c) => c.id === 'cuota-ss-actual')?.severity).toBe('ok');
    expect(report.checks.find((c) => c.id === 'irpf')?.severity).toBe('ok');
    expect(report.checks.find((c) => c.id === 'plan-pensiones')?.severity).toBe('ok');
    expect(report.checks.find((c) => c.id === 'importe-a-cuenta-huelga')?.severity).toBe('warning');
    expect(report.summary.errorCount).toBe(0);
  });

  it('detecta error si un plus horario está mal pagado', () => {
    const payroll = createSyntheticPayroll();
    const dtLine = payroll.lines.find((l) => l.codigo === '5200')!;
    dtLine.abono = 120.0;
    const report = auditPayroll(payroll);
    expect(report.checks.find((c) => c.id === 'pluses-unitarios')?.severity).toBe('error');
    expect(report.summary.errorCount).toBeGreaterThanOrEqual(1);
  });
});

describe('runSimulation (regularización 2026 y salto 3A -> 3B en 2027)', () => {
  it('calcula correctamente 3A -> 3B con IPC 2026 = 4,1 % e IPC 2027 = 3,1 %', () => {
    const res = runSimulation({
      nivelActual: '3A',
      nivelFuturo: '3B',
      ipcDic2026: 4.1,
      ipcProy2027: 3.1,
      tipoTurno: 'doble',
      horasTurnoMes: 160,
      horasNocturnasMes: 0,
      diasAyudaComidaMes: 10,
      hijos3a9: 0,
      hijos10a18: 0,
      horasExtraTipoA: 0,
      horasExtraTipoB: 0,
      horasBolsaFlexDNL: 0,
      horasBolsaFlexDL: 0,
      adheridoPlanPensiones: true,
      pctIRPFEstimado: 18.5,
      mesesTrabajados2026: 12,
      diasHuelga2026: 0,
      plusesAnualesEst2026: 2000,
    });

    expect(res.sbActualProv2026).toBe(2199.08);
    expect(res.sbDefinitivo2026Actual).toBe(2222.12);
    expect(res.sb2027NivelActual).toBe(2335.45);
    expect(res.sb2027NivelFuturo).toBe(2604.82);
    expect(res.desviacion2026Pct).toBe(1.1);
  });
});

describe('parseTokensFromPages (layout real SAP con encabezados centrados)', () => {
  it('extrae cabecera y columnas numéricas usando SUMAS como ancla sin romper conceptos', () => {
    const mk = (str: string, x: number, y: number, width = str.length * 4.5): PdfTextToken => ({
      str,
      x,
      y,
      width,
      height: 8,
    });

    const page1: PdfTextToken[] = [
      mk('AIR Operations, S.L.', 240, 790),
      mk('CIF: B00000000', 260, 780),
      mk('Noviembre (01.11.2026 a 30.11.2026)', 375, 780),
      mk('DIAS', 520, 795),
      mk('30', 524, 780),
      mk('GRUPO FUNCIONAL', 120, 675),
      mk('TALLER', 135, 658),
      mk('GRUPO PROFESIONAL', 210, 675),
      mk('2', 240, 658),
      mk('BANDA', 385, 678),
      mk('PUESTO', 385, 670),
      mk('VIII', 392, 658),
      mk('NIVEL DE', 435, 678),
      mk('PUESTO', 438, 670),
      mk('3A', 445, 658),
      mk('SALARIO BASE', 495, 675),
      mk('2.199,08', 500, 658),
      mk('REMUN. DEL PERIODO', 180, 620),
      mk('TOT. BASE COMPUTABLE', 350, 620),
      mk('2.501,35', 195, 600),
      mk('366,51', 280, 600),
      mk('2.867,86', 360, 600),
      mk('08', 430, 600),
      mk('1.424,40', 460, 600),
      mk('5.101,20', 515, 600),
      mk('BASES DE COTIZACIÓN EN EL PERIODO', 150, 575),
      mk('2.867,86', 90, 550),
      mk('4,85', 150, 550),
      mk('2.867,86', 200, 550),
      mk('1,65', 260, 550),
      mk('2,00', 340, 550),
      mk('4,70', 420, 550),
      mk('2.195,08', 475, 550),
      mk('16,44', 525, 550),
      mk('CLAVE', 78, 465),
      mk('CONCEPTO DE PAGO', 185, 465),
      mk('FECHA DE', 315, 468),
      mk('ORIGEN', 318, 460),
      mk('HORAS,DIAS', 358, 468),
      mk('DESCUENTOS', 415, 465),
      mk('ABONOS', 472, 465),
      mk('INCIDE EN BASE', 505, 468),
      mk('A1 0080', 76, 445),
      mk('SALARIO BASE', 120, 445),
      mk('11/2026', 320, 445),
      mk('2.199,08', 470, 445, 36),
      mk('2.199,08', 520, 445, 36),
      mk('A1 2770', 76, 433),
      mk('AJUSTE INCR. S.VIDA', 120, 433),
      mk('11/2026', 320, 433),
      mk('4,00-', 485, 433, 21),
      mk('C /398', 76, 421),
      mk('Acum.TR.cotiz.Seg.Soc.', 120, 421),
      mk('11/2026', 320, 421),
      mk('186,41', 421, 421, 29),
      mk('C /401', 76, 409),
      mk('Retención a cta. IRPF', 120, 409),
      mk('11/2026', 320, 409),
      mk('16,44', 378, 409, 22),
      mk('360,87', 421, 409, 29),
      mk('SUMAS ...', 355, 220),
      mk('547,28', 421, 220, 29),
      mk('2.195,08', 470, 220, 36),
      mk('LÍQUIDO A PERCIBIR ... €', 380, 150),
      mk('1.647,80', 515, 150, 36),
    ];

    const parsed = parseTokensFromPages([page1]);
    expect(parsed.header.banda).toBe('VIII');
    expect(parsed.header.nivel).toBe('3A');
    expect(parsed.header.salarioBaseCabecera).toBe(2199.08);
    expect(parsed.lines).toHaveLength(4);
    expect(parsed.lines[0]).toMatchObject({
      claveGrupo: 'A1',
      codigo: '0080',
      concepto: 'SALARIO BASE',
      fechaOrigen: '11/2026',
      abono: 2199.08,
      incideSS: 2199.08,
    });

    const report = auditPayroll(parsed);
    expect(report.checks.find((c) => c.id === 'cuadre-aritmetico')?.severity).toBe('ok');
    expect(report.checks.find((c) => c.id === 'irpf')?.severity).toBe('ok');
    expect(report.checks.find((c) => c.id === 'cuota-ss-actual')?.severity).toBe('ok');
  });

  it('parsea y audita correctamente una nómina de Paga Extra de Navidad (A4 0418 + A4 0500) sin falsos avisos de S.S.', () => {
    const mk = (str: string, x: number, y: number, width = str.length * 4.5): PdfTextToken => ({
      str,
      x,
      y,
      width,
      height: 8,
    });

    // Fixture 100 % sintético de Extra Diciembre 2026 (SB 2.400 €, 100 h falta -> -285 €, IRPF 18 % -> 380,70 €)
    const page1: PdfTextToken[] = [
      mk('AIR Operations, S.L.', 220, 790),
      mk('Extra Diciembre 2026', 385, 790),
      mk('CIF: B00000000', 260, 780),
      mk('GRUPO FUNCIONAL', 120, 675),
      mk('TALLER', 135, 658),
      mk('GRUPO PROFESIONAL', 210, 675),
      mk('2', 240, 658),
      mk('BANDA', 385, 678),
      mk('VIII', 392, 658),
      mk('NIVEL DE', 435, 678),
      mk('3A', 445, 658),
      mk('SALARIO BASE', 495, 675),
      mk('2.400,00', 500, 658),
      mk('BASES DE COTIZACIÓN EN EL PERIODO', 150, 575),
      // Sin Base CC ni Base CP (casillas vacías): solo 6 números
      mk('4,70', 150, 550),
      mk('1,65', 260, 550),
      mk('2,00', 340, 550),
      mk('4,70', 420, 550),
      mk('2.115,00', 475, 550),
      mk('18,00', 525, 550),
      mk('CLAVE', 78, 465),
      mk('CONCEPTO DE PAGO', 185, 465),
      mk('FECHA DE', 315, 468),
      mk('HORAS,DIAS', 358, 468),
      mk('DESCUENTOS', 415, 465),
      mk('ABONOS', 472, 465),
      mk('INCIDE EN BASE', 505, 468),
      mk('A4 0418', 76, 445),
      mk('GRATIFIC NAVIDAD', 120, 445),
      mk('12/2026', 320, 445),
      mk('100,00', 372, 445, 28),
      mk('2.400,00', 470, 445, 36),
      mk('A4 0500', 76, 433),
      mk('DESC. HORAS FALTA P EXTRA', 120, 433),
      mk('12/2026', 320, 433),
      mk('100,00', 372, 433, 28),
      mk('285,00-', 475, 433, 31),
      mk('C /401', 76, 421),
      mk('Retención a cta. IRPF', 120, 421),
      mk('12/2026', 320, 421),
      mk('18,00', 378, 421, 22),
      mk('380,70', 421, 421, 29),
      mk('SUMAS ...', 355, 220),
      mk('380,70', 421, 220, 29),
      mk('2.115,00', 470, 220, 36),
      mk('LÍQUIDO A PERCIBIR ... €', 380, 150),
      mk('1.734,30', 515, 150, 36),
    ];

    const parsed = parseTokensFromPages([page1]);
    expect(parsed.header.empresa).toBe('AIR Operations, S.L.');
    expect(parsed.header.esPagaExtra).toBe(true);
    expect(parsed.header.periodoTexto).toBe('Extra Diciembre 2026');
    expect(parsed.header.periodoMes).toBe(12);
    expect(parsed.header.periodoAnio).toBe(2026);
    expect(parsed.header.baseContComunes).toBe(0);
    expect(parsed.header.baseContProf).toBe(0);
    expect(parsed.header.baseIRPF).toBe(2115);
    expect(parsed.header.pctIRPF).toBe(18);
    expect(parsed.lines).toHaveLength(3);

    const report = auditPayroll(parsed);
    expect(report.summary.esPagaExtra).toBe(true);
    expect(report.summary.errorCount).toBe(0);
    expect(report.summary.warningCount).toBe(0);
    expect(report.checks.find((c) => c.id === 'cuadre-aritmetico')?.severity).toBe('ok');
    expect(report.checks.find((c) => c.id === 'paga-extra-devengo')?.severity).toBe('ok');
    expect(report.checks.find((c) => c.id === 'paga-extra-desc-horas')?.severity).toBe('info');
    expect(report.checks.find((c) => c.id === 'paga-extra-sin-ss')?.severity).toBe('ok');
    expect(report.checks.find((c) => c.id === 'irpf')?.severity).toBe('ok');
    expect(report.checks.find((c) => c.id === 'tipo-ss-anio')).toBeUndefined();
    expect(report.checks.find((c) => c.id === 'claves-no-catalogadas')).toBeUndefined();
  });
});

describe('simulateEfectoAbril (punto 2.1 BOE-A-2026-23241)', () => {
  it('calcula correctamente coste trimestral y equilibrio para Banda VIII vs Banda V.1', () => {
    const b8 = simulateEfectoAbril({
      salarioBase2027: 2600,
      ipcEstimado2028Plus: 2.5,
      extra2030PlusPct: 0,
      cobroPagoUnico2000: true,
      pctIRPF: 19,
      horizonteAnios: 7,
    });
    // 2028: 2600 * 4.5% = 117 €/mes -> 3 meses = 351 €; en 7 años (hasta 2034) los 2.000 € aún cubren el desfase
    expect(b8.coste2028Bruto).toBe(351);
    expect(b8.balanceFinAcuerdo2029Bruto).toBeGreaterThan(1200);
    expect(b8.anioEquilibrio).toBeNull();

    const v1 = simulateEfectoAbril({
      salarioBase2027: 6000,
      ipcEstimado2028Plus: 2.5,
      extra2030PlusPct: 0,
      cobroPagoUnico2000: true,
      pctIRPF: 30,
      horizonteAnios: 7,
    });
    // 2028: 6000 * 4.5% = 270 €/mes -> 3 meses = 810 €; alcanza equilibrio pronto
    expect(v1.coste2028Bruto).toBe(810);
    expect(v1.anioEquilibrio).toBeLessThanOrEqual(2031);

    const sinPago = simulateEfectoAbril({
      salarioBase2027: 2600,
      ipcEstimado2028Plus: 2.5,
      extra2030PlusPct: 0,
      cobroPagoUnico2000: false,
      pctIRPF: 19,
    });
    expect(sinPago.anioEquilibrio).toBe(2028);
    expect(sinPago.balanceFinAcuerdo2029Bruto).toBeLessThan(0);
  });
});
