import Decimal from 'decimal.js';
import { TABLA_2025 } from '../data/convenio';
import { getSSFiscalForYear } from '../data/ssFiscal';
import { round2 } from './numberUtils';

export interface SimulatorInput {
  nivelActual: string; // e.g. "3A"
  nivelFuturo: string; // e.g. "3B"
  ipcDic2026: number; // e.g. 4.1 (%)
  ipcProy2027: number; // e.g. 3.1 (%)
  // Datos del mes tipo para calcular neto en 2027
  tipoTurno: 'ninguno' | 'doble' | 'triple' | 'fijo_tarde' | 'fijo_noche';
  horasTurnoMes: number; // e.g. 160
  horasNocturnasMes: number; // e.g. 6
  diasAyudaComidaMes: number; // e.g. 10
  hijos3a9: number;
  hijos10a18: number;
  horasExtraTipoA: number;
  horasExtraTipoB: number;
  horasBolsaFlexDNL: number;
  horasBolsaFlexDL: number;
  adheridoPlanPensiones: boolean;
  pctIRPFEstimado: number; // e.g. 18.5
  // Datos para estimar pago único de atrasos 2026 (ene/feb 2027)
  mesesTrabajados2026: number; // e.g. 9.23 (desde 25/03) o 12
  diasHuelga2026: number; // e.g. 21
  plusesAnualesEst2026: number; // e.g. 2740 (en valor 2025)
}

export interface SimulatorResult {
  // Regularización 2026 (pago único ene/feb 2027)
  desviacion2026Pct: number;
  atraso2026Bruto: number;
  atraso2026NetoEst: number;
  // Evolución salario base
  sbActualProv2026: number;
  sbDefinitivo2026Actual: number;
  sb2027NivelActual: number;
  sb2027NivelFuturo: number;
  anual2027NivelFuturo: number;
  subidaMensualVsHoy: number;
  subidaSoloCambioNivel: number;
  // Tarifas unitarias 2027 en nivel futuro
  tarifas2027: {
    turnoHora: number;
    nocturnidadHora: number;
    comidaDia: number;
    ensenanza3a9: number;
    ensenanza10a18: number;
    heTipoA: number;
    heTipoB: number;
    bolsaFlexDL: number;
    bolsaFlexDNL: number;
  };
  // Nómina mensual estimada en nivel futuro (2027)
  nominaMes2027: {
    salarioBase: number;
    plusesHabituales: number;
    extrasYBolsa: number;
    ajusteSeguroVida: number;
    brutoMes: number;
    baseCotizacionEst: number;
    cuotaSS: number;
    planPensionesEmpleado: number;
    planPensionesEmpresa: number;
    retencionIRPF: number;
    netoMes: number;
    pagaExtraBruta: number;
    pagaExtraNetaEst: number;
    variableAnualTargetBruto: number;
    variableTargetPct: number;
  };
}

export function runSimulation(input: SimulatorInput): SimulatorResult {
  const lvlActual25 = TABLA_2025.niveles[input.nivelActual] ?? TABLA_2025.niveles['3A'];
  const lvlFuturo25 = TABLA_2025.niveles[input.nivelFuturo] ?? lvlActual25;
  const p25 = TABLA_2025.pluses;
  const ss27 = getSSFiscalForYear(2027);

  // Factores 2026 y 2027
  const f26Prov = new Decimal(1.05); // 3% IPC a cuenta + 2% recup.
  const f26Def = new Decimal(1).plus(new Decimal(input.ipcDic2026 + 2.0).div(100));
  const f27 = new Decimal(1).plus(new Decimal(input.ipcProy2027 + 2.0).div(100));

  const desviacion2026Pct = round2(input.ipcDic2026 - 3.0);

  // Salarios base 2025 (SAP parte de minAnual / 14 redondeado a 2 decimales: 29.321 / 14 = 2.094,36)
  const sb25Actual = new Decimal(round2(new Decimal(lvlActual25.minAnual).div(14)));
  const sb25Futuro = new Decimal(round2(new Decimal(lvlFuturo25.minAnual).div(14)));

  const sbActualProv2026 = round2(sb25Actual.mul(f26Prov));
  const sbDefinitivo2026Actual = round2(sb25Actual.mul(f26Def));
  const sb2027NivelActual = round2(new Decimal(sbDefinitivo2026Actual).mul(f27));

  const sbDefinitivo2026Futuro = round2(sb25Futuro.mul(f26Def));
  const sb2027NivelFuturo = round2(new Decimal(sbDefinitivo2026Futuro).mul(f27));
  const anual2027NivelFuturo = round2(new Decimal(sb2027NivelFuturo).mul(14));

  // Estimación atraso pago único 2026 (desviación * devengo 2026 a valor 2025)
  const meses = Math.max(0, Math.min(12, input.mesesTrabajados2026));
  const pagasExtrasDevengadas = (meses / 12) * 2;
  const sbDevengado25 = sb25Actual.mul(meses + pagasExtrasDevengadas);
  // Descuento aproximado de huelga (salario + prorrata extra: ~1/18.58 de un mes por día laborable * 7/6)
  const descHuelga25 = sb25Actual.mul(input.diasHuelga2026).div(18.58).mul(7).div(6);
  const baseDevengo2026 = Decimal.max(0, sbDevengado25.minus(descHuelga25)).plus(
    input.plusesAnualesEst2026
  );
  const atraso2026Bruto = round2(baseDevengo2026.mul(desviacion2026Pct).div(100));
  const netoFactor2026 = new Decimal(1)
    .minus(0.065)
    .minus(new Decimal(input.pctIRPFEstimado).div(100));
  const atraso2026NetoEst = round2(new Decimal(atraso2026Bruto).mul(netoFactor2026));

  // Tarifas unitarias 2027
  const scale27 = (v25: number) =>
    round2(new Decimal(round2(new Decimal(v25).mul(f26Def))).mul(f27));

  const turno25 =
    input.tipoTurno === 'doble'
      ? p25.dobleTurnoHora
      : input.tipoTurno === 'triple'
        ? p25.tripleTurnoHora
        : input.tipoTurno === 'fijo_tarde'
          ? p25.fijoTardeHora
          : input.tipoTurno === 'fijo_noche'
            ? p25.fijoNocheHora
            : 0;

  const tarifas2027 = {
    turnoHora: turno25 ? scale27(turno25) : 0,
    nocturnidadHora: scale27(p25.nocturnidadHora),
    comidaDia: scale27(p25.ayudaComidaTurnoDia),
    ensenanza3a9: scale27(p25.ayudaEnsenanza3a9),
    ensenanza10a18: scale27(p25.ayudaEnsenanza10a18),
    heTipoA: scale27(lvlFuturo25.heTipoA ?? p25.heGP4TipoA),
    heTipoB: scale27(lvlFuturo25.heTipoB ?? p25.heGP4TipoB),
    bolsaFlexDL: scale27(p25.bolsaFlexLaborableHora),
    bolsaFlexDNL: scale27(p25.bolsaFlexNoLaborableHora),
  };

  // Cálculo nómina mensual 2027 en nivel futuro
  const plusTurno = new Decimal(input.horasTurnoMes).mul(tarifas2027.turnoHora);
  const plusNoct = new Decimal(input.horasNocturnasMes).mul(tarifas2027.nocturnidadHora);
  const ayudaComida = new Decimal(input.diasAyudaComidaMes).mul(tarifas2027.comidaDia);
  const ayudaEns = new Decimal(input.hijos3a9)
    .mul(tarifas2027.ensenanza3a9)
    .plus(new Decimal(input.hijos10a18).mul(tarifas2027.ensenanza10a18));
  const plusesHabituales = round2(plusTurno.plus(plusNoct).plus(ayudaComida).plus(ayudaEns));

  const impHEA = new Decimal(input.horasExtraTipoA).mul(tarifas2027.heTipoA);
  const impHEB = new Decimal(input.horasExtraTipoB).mul(tarifas2027.heTipoB);
  const impHE = impHEA.plus(impHEB);
  const impBolsa = new Decimal(input.horasBolsaFlexDL)
    .mul(tarifas2027.bolsaFlexDL)
    .plus(new Decimal(input.horasBolsaFlexDNL).mul(tarifas2027.bolsaFlexDNL));
  const extrasYBolsa = round2(impHE.plus(impBolsa));

  const ajusteSeguroVida = -ss27.ajusteSeguroVidaMes;
  const brutoMes = round2(
    new Decimal(sb2027NivelFuturo).plus(plusesHabituales).plus(extrasYBolsa).plus(ajusteSeguroVida)
  );

  const planPensionesEmpleado = input.adheridoPlanPensiones
    ? round2(new Decimal(sb2027NivelFuturo).mul(ss27.ppEmpleadoPct).div(100))
    : 0;
  const planPensionesEmpresa = input.adheridoPlanPensiones
    ? round2(new Decimal(sb2027NivelFuturo).mul(ss27.ppEmpresaPct).div(100))
    : 0;

  // Base cotización CC estimada (SB + pluses + bolsa + prorrata extras + especie ~52 € + PP empresa)
  const prorrataExtras = new Decimal(sb2027NivelFuturo).mul(2).div(12);
  const especieEst = new Decimal(52).plus(planPensionesEmpresa);
  const bcc = round2(
    new Decimal(sb2027NivelFuturo)
      .plus(plusesHabituales)
      .plus(impBolsa)
      .plus(prorrataExtras)
      .plus(especieEst)
  );
  const bcp = round2(new Decimal(bcc).plus(impHE));

  const cuotaSS = round2(
    new Decimal(bcc)
      .mul(ss27.ccTotalTrabajador)
      .div(100)
      .plus(new Decimal(bcp).mul(ss27.cpTotalIndefinido).div(100))
      .plus(impHE.mul(ss27.heRestoTrabajador).div(100))
  );

  const retencionIRPF = round2(new Decimal(brutoMes).mul(input.pctIRPFEstimado).div(100));
  const netoMes = round2(
    new Decimal(brutoMes).minus(cuotaSS).minus(planPensionesEmpleado).minus(retencionIRPF)
  );

  const pagaExtraBruta = sb2027NivelFuturo;
  const pagaExtraNetaEst = round2(
    new Decimal(pagaExtraBruta).mul(new Decimal(1).minus(new Decimal(input.pctIRPFEstimado).div(100)))
  );
  const variableTargetPct = lvlFuturo25.variableTargetPct;
  const variableAnualTargetBruto = round2(
    new Decimal(anual2027NivelFuturo).mul(variableTargetPct).div(100)
  );

  return {
    desviacion2026Pct,
    atraso2026Bruto,
    atraso2026NetoEst,
    sbActualProv2026,
    sbDefinitivo2026Actual,
    sb2027NivelActual,
    sb2027NivelFuturo,
    anual2027NivelFuturo,
    subidaMensualVsHoy: round2(sb2027NivelFuturo - sbActualProv2026),
    subidaSoloCambioNivel: round2(sb2027NivelFuturo - sb2027NivelActual),
    tarifas2027,
    nominaMes2027: {
      salarioBase: sb2027NivelFuturo,
      plusesHabituales,
      extrasYBolsa,
      ajusteSeguroVida,
      brutoMes,
      baseCotizacionEst: bcc,
      cuotaSS,
      planPensionesEmpleado,
      planPensionesEmpresa,
      retencionIRPF,
      netoMes,
      pagaExtraBruta,
      pagaExtraNetaEst,
      variableAnualTargetBruto,
      variableTargetPct,
    },
  };
}

export interface EfectoAbrilInput {
  /** Salario base mensual estimado a finales de 2027 (antes del cambio de ciclo en 2028) */
  salarioBase2027: number;
  /** IPC anual medio estimado para 2028 y siguientes (%) */
  ipcEstimado2028Plus: number;
  /** Subida adicional media a partir de 2030 (tras finalizar el 7,95 % de recuperación en 2029) */
  extra2030PlusPct: number;
  /** Si el trabajador cobró el pago único de 2.000 € brutos en octubre de 2026 */
  cobroPagoUnico2000: boolean;
  /** IRPF marginal aproximado (%) para mostrar equivalente neto orientativo */
  pctIRPF: number;
  /** Años a proyectar a partir de 2028 (por defecto 6: 2028–2033) */
  horizonteAnios?: number;
}

export interface EfectoAbrilYearRow {
  anio: number;
  subidaPct: number;
  etiquetaSubida: string;
  sbAnterior: number;
  sbNuevo: number;
  subidaMensual: number;
  /** Coste del retraso de 3 meses (ene-mar) en ese año. Pagas extras NO pierden (punto 2.1 BOE). */
  costeTrimestreBruto: number;
  costeAcumuladoBruto: number;
  /** Pago único (2.000 € o 0 €) menos coste acumulado hasta este año */
  balanceAcumuladoBruto: number;
  balanceAcumuladoNetoEst: number;
}

export interface EfectoAbrilResult {
  pagoUnicoBruto: number;
  pagoUnicoNetoEst: number;
  coste2028Bruto: number;
  costeBienio2028_2029Bruto: number;
  balanceFinAcuerdo2029Bruto: number;
  balanceFinAcuerdo2029NetoEst: number;
  /** Primer año en que el coste acumulado supera el pago único (null si sigue positivo al final del horizonte) */
  anioEquilibrio: number | null;
  rows: EfectoAbrilYearRow[];
}

/**
 * Simula el "Efecto Abril" del punto 2.1 del BOE-A-2026-23241:
 * - A partir de 2028 la revisión salarial pasa de 1 de enero a 1 de abril (3 meses de desfase anual).
 * - 2028: IPC + 2,00 % | 2029: IPC + 1,95 % | 2030+: IPC + extra estimado.
 * - Las pagas extras reciben el ajuste completo (no pierden).
 * - Compensación: pago único no consolidable de 2.000 € brutos en octubre de 2026.
 */
export function simulateEfectoAbril(input: EfectoAbrilInput): EfectoAbrilResult {
  const horizonte = input.horizonteAnios ?? 6;
  const pagoUnicoBruto = input.cobroPagoUnico2000 ? 2000 : 0;
  // Factor neto aproximado (descontando S.S. trabajador 6,52 % + IRPF indicado)
  const netoFactor = Decimal.max(
    0.4,
    new Decimal(1).minus(0.0652).minus(new Decimal(input.pctIRPF).div(100))
  );
  const pagoUnicoNetoEst = round2(new Decimal(pagoUnicoBruto).mul(netoFactor));

  const rows: EfectoAbrilYearRow[] = [];
  let sbPrev = new Decimal(Math.max(0, input.salarioBase2027));
  let costeAcum = new Decimal(0);
  let anioEquilibrio: number | null = null;

  for (let i = 0; i < horizonte; i++) {
    const anio = 2028 + i;
    const extraPct = anio === 2028 ? 2.0 : anio === 2029 ? 1.95 : input.extra2030PlusPct;
    const subidaPct = round2(input.ipcEstimado2028Plus + extraPct);
    const etiquetaSubida =
      anio === 2028
        ? `IPC + 2,00 %`
        : anio === 2029
          ? `IPC + 1,95 %`
          : extraPct > 0
            ? `IPC + ${extraPct.toFixed(2)} %`
            : `Solo IPC`;

    const sbNuevo = new Decimal(
      round2(sbPrev.mul(new Decimal(1).plus(new Decimal(subidaPct).div(100))))
    );
    const subidaMensual = sbNuevo.minus(sbPrev);
    // 3 meses (enero, febrero, marzo) que se cobran con el salario del año anterior
    const costeTrimestre = new Decimal(round2(subidaMensual.mul(3)));
    costeAcum = costeAcum.plus(costeTrimestre);

    const balanceBruto = new Decimal(pagoUnicoBruto).minus(costeAcum);
    const balanceNeto = new Decimal(round2(balanceBruto.mul(netoFactor)));

    if (anioEquilibrio === null && balanceBruto.lt(0)) {
      anioEquilibrio = anio;
    }

    rows.push({
      anio,
      subidaPct,
      etiquetaSubida,
      sbAnterior: round2(sbPrev),
      sbNuevo: round2(sbNuevo),
      subidaMensual: round2(subidaMensual),
      costeTrimestreBruto: round2(costeTrimestre),
      costeAcumuladoBruto: round2(costeAcum),
      balanceAcumuladoBruto: round2(balanceBruto),
      balanceAcumuladoNetoEst: round2(balanceNeto),
    });

    sbPrev = sbNuevo;
  }

  const r2028 = rows[0];
  const r2029 = rows[1] ?? r2028;

  return {
    pagoUnicoBruto,
    pagoUnicoNetoEst,
    coste2028Bruto: r2028 ? r2028.costeTrimestreBruto : 0,
    costeBienio2028_2029Bruto: r2029 ? r2029.costeAcumuladoBruto : 0,
    balanceFinAcuerdo2029Bruto: r2029 ? r2029.balanceAcumuladoBruto : pagoUnicoBruto,
    balanceFinAcuerdo2029NetoEst: r2029 ? r2029.balanceAcumuladoNetoEst : pagoUnicoNetoEst,
    anioEquilibrio,
    rows,
  };
}
