import Decimal from 'decimal.js';
import type {
  AuditCheck,
  AuditReport,
  AuditSeverity,
  LineExplanation,
  ParsedPayroll,
} from '../types/payroll';
import { CLAVES_SAP } from '../data/clavesSap';
import { getTableForYear, normalizeNivel, TABLA_2025 } from '../data/convenio';
import { getSSFiscalForYear } from '../data/ssFiscal';
import {
  extractMonthFromOrigen,
  extractYearFromOrigen,
  formatEUR,
  formatNum,
  formatPct,
  round2,
} from './numberUtils';

function getExpectedUnitRate(
  codigo: string,
  anioOrigen: number,
  nivelNorm: string,
  banda: string
): number | undefined {
  const table = getTableForYear(anioOrigen);
  const info = CLAVES_SAP[codigo];
  if (!info?.plusKey) return undefined;

  if (info.plusKey === 'heTipoA') {
    return table.niveles[nivelNorm]?.heTipoA ?? (banda === 'VI' ? table.pluses.heGP4TipoA : undefined);
  }
  if (info.plusKey === 'heTipoB') {
    return table.niveles[nivelNorm]?.heTipoB ?? (banda === 'VI' ? table.pluses.heGP4TipoB : undefined);
  }
  if (info.plusKey === 'ayudaEnsenanza') {
    // Puede ser 3-9 o 10-18; se valida en lógica específica
    return undefined;
  }

  const plusVal = (table.pluses as unknown as Record<string, number>)[info.plusKey];
  return typeof plusVal === 'number' ? plusVal : undefined;
}

export function auditPayroll(payroll: ParsedPayroll): AuditReport {
  const { header, lines } = payroll;
  const checks: AuditCheck[] = [];
  const lineExplanations: Record<string, LineExplanation> = {};

  const periodoAnio = header.periodoAnio || 2026;
  const periodoMes = header.periodoMes || 11;
  const periodoMMYYYY = `${String(periodoMes).padStart(2, '0')}/${periodoAnio}`;
  const nivelNorm = normalizeNivel(header.nivel, header.banda);
  const tablePeriodo = getTableForYear(periodoAnio);
  const ssFiscal = getSSFiscalForYear(periodoAnio);
  const nivelObj = tablePeriodo.niveles[nivelNorm];
  const isExtraPay =
    Boolean(header.esPagaExtra) ||
    (!lines.some((l) => l.codigo === '0080') &&
      lines.some((l) => ['0414', '0415', '0418'].includes(l.codigo)));

  // 1. CUADRE ARITMÉTICO (Sumas de abonos, descuentos y líquido)
  const sumAbonos = lines.reduce(
    (acc, l) => (l.abono !== null ? acc.plus(l.abono) : acc),
    new Decimal(0)
  );
  const sumDescuentos = lines.reduce(
    (acc, l) => (l.descuento !== null ? acc.plus(l.descuento) : acc),
    new Decimal(0)
  );
  const liquidoCalc = sumAbonos.minus(sumDescuentos);

  const diffAbonos = round2(sumAbonos.minus(header.totalAbonos));
  const diffDesc = round2(sumDescuentos.minus(header.totalDescuentos));
  const diffLiq = round2(liquidoCalc.minus(header.liquidoPercibir));

  if (Math.abs(diffAbonos) <= 0.02 && Math.abs(diffDesc) <= 0.02 && Math.abs(diffLiq) <= 0.02) {
    checks.push({
      id: 'cuadre-aritmetico',
      category: 'cuadre',
      title: 'Cuadre aritmético de la nómina',
      severity: 'ok',
      expected: `${formatEUR(liquidoCalc.toNumber())} (${formatEUR(sumAbonos.toNumber())} − ${formatEUR(sumDescuentos.toNumber())})`,
      actual: formatEUR(header.liquidoPercibir),
      difference: diffLiq,
      detail: 'La suma de todas las líneas de abonos, descuentos y el líquido a percibir cuadran al céntimo.',
    });
  } else {
    checks.push({
      id: 'cuadre-aritmetico',
      category: 'cuadre',
      title: 'Descuadre aritmético detectado',
      severity: 'error',
      expected: `Abonos ${formatEUR(sumAbonos.toNumber())} − Desc. ${formatEUR(sumDescuentos.toNumber())} = ${formatEUR(liquidoCalc.toNumber())}`,
      actual: `Abonos ${formatEUR(header.totalAbonos)} − Desc. ${formatEUR(header.totalDescuentos)} = ${formatEUR(header.liquidoPercibir)}`,
      difference: diffLiq,
      detail:
        'Las líneas extraídas no suman exactamente los totales de cabecera. Comprueba si alguna página o columna del PDF no se ha leído bien.',
    });
  }

  // 2. SALARIO BASE VS TABLA CONVENIO
  let incrementoDetectadoPct: number | undefined;
  const nivel2025 = TABLA_2025.niveles[nivelNorm];
  if (nivel2025 && header.salarioBaseCabecera > 0) {
    const base25Mensual = new Decimal(nivel2025.minAnual).div(14);
    incrementoDetectadoPct = round2(
      new Decimal(header.salarioBaseCabecera).div(base25Mensual).minus(1).mul(100)
    );
  }

  if (nivelObj && header.salarioBaseCabecera > 0) {
    const sb = header.salarioBaseCabecera;
    const minM = nivelObj.minMensual;
    const maxM = nivelObj.maxMensual;
    const diffMin = round2(sb - minM);

    if (Math.abs(diffMin) <= 0.05) {
      checks.push({
        id: 'salario-base',
        category: 'salario_base',
        title: `Salario Base acorde a tabla ${periodoAnio} (${nivelObj.etiqueta})`,
        severity: 'ok',
        expected: `${formatEUR(minM)}/mes`,
        actual: `${formatEUR(sb)}/mes`,
        difference: diffMin,
        detail: `Coincide exactamente con el mínimo de tabla ${periodoAnio} (${tablePeriodo.estado}, +${formatNum(tablePeriodo.incrementoSobreAnteriorPct, 2)} % sobre ${periodoAnio - 1}).`,
        reference: tablePeriodo.fuenteBOE,
      });
    } else if (sb > minM && (!maxM || sb <= maxM + 0.05)) {
      checks.push({
        id: 'salario-base',
        category: 'salario_base',
        title: `Salario Base dentro de banda ${periodoAnio} (${nivelObj.etiqueta})`,
        severity: 'ok',
        expected: `${formatEUR(minM)} – ${maxM ? formatEUR(maxM) : 'sin tope'}`,
        actual: `${formatEUR(sb)}/mes`,
        detail: `Tu salario base está por encima del mínimo de tabla (progresión/RSI individual) y dentro del máximo de tu nivel.`,
        reference: tablePeriodo.fuenteBOE,
      });
    } else if (sb < minM - 0.05) {
      checks.push({
        id: 'salario-base',
        category: 'salario_base',
        title: `Salario Base por debajo del mínimo de tabla ${periodoAnio}`,
        severity: 'error',
        expected: `Mínimo ${formatEUR(minM)}/mes (${nivelObj.etiqueta})`,
        actual: `${formatEUR(sb)}/mes`,
        difference: diffMin,
        detail:
          'Tu salario base es inferior al mínimo del convenio para tu nivel. Verifica si tienes reducción de jornada, contrato a tiempo parcial o salario de ingreso.',
        reference: tablePeriodo.fuenteBOE,
      });
    } else {
      checks.push({
        id: 'salario-base',
        category: 'salario_base',
        title: `Salario Base superior al máximo de tabla (${nivelObj.etiqueta})`,
        severity: 'info',
        expected: `Máximo tabla ${maxM ? formatEUR(maxM) : '—'}`,
        actual: `${formatEUR(sb)}/mes`,
        detail: 'Puede deberse a garantía personal (Art. 4) o actualización salarial superior a la tabla base.',
        reference: 'Art. 4 (VII Convenio)',
      });
    }
  }

  // 3. EXPLICACIÓN Y VERIFICACIÓN DE TARIFAS UNITARIAS LÍNEA A LÍNEA
  let plusErrors = 0;
  let plusVerified = 0;
  let uncatalogedCount = 0;

  for (const line of lines) {
    const info = CLAVES_SAP[line.codigo];
    const anioOrigen = extractYearFromOrigen(line.fechaOrigen, periodoAnio);
    const mesOrigen = extractMonthFromOrigen(line.fechaOrigen);
    const tableOrigen = getTableForYear(anioOrigen);

    let severity: AuditSeverity = 'ok';
    let tasaCalc: number | undefined;
    let tasaEsperada: number | undefined;
    let notaVerif: string | undefined;

    if (!info) {
      uncatalogedCount++;
      severity = 'info';
      notaVerif = 'Clave SAP no catalogada todavía en el diccionario comunitario.';
    } else {
      // Validación de tarifas unitarias cuando hay cantidad > 0 y abono > 0
      if (line.cantidad !== null && line.cantidad > 0 && line.abono !== null && line.abono > 0) {
        tasaEsperada = getExpectedUnitRate(line.codigo, anioOrigen, nivelNorm, header.banda);
        if (tasaEsperada !== undefined) {
          tasaCalc = round2(new Decimal(line.abono).div(line.cantidad));
          const expectedTotal = round2(new Decimal(line.cantidad).mul(tasaEsperada));
          const diffTotal = round2(line.abono - expectedTotal);
          if (Math.abs(diffTotal) <= 0.05 || Math.abs(tasaCalc - tasaEsperada) <= 0.02) {
            plusVerified++;
            severity = 'ok';
            notaVerif = `Tarifa verificada: ${formatEUR(tasaCalc)}/ud (tabla ${anioOrigen}: ${formatEUR(tasaEsperada)}/ud).`;
          } else {
            plusErrors++;
            severity = 'error';
            notaVerif = `Desviación de tarifa: pagado a ${formatEUR(tasaCalc)}/ud frente a ${formatEUR(tasaEsperada)}/ud en tabla ${anioOrigen} (diferencia ${formatEUR(diffTotal)}).`;
          }
        }
      }

      // Validación específica Ayuda Enseñanza (2063) en mes actual
      if (line.codigo === '2063' && line.fechaOrigen === periodoMMYYYY && line.abono !== null) {
        const t39 = tableOrigen.pluses.ayudaEnsenanza3a9;
        const t1018 = tableOrigen.pluses.ayudaEnsenanza10a18;
        const ab = line.abono;
        const matchesSingle =
          Math.abs(ab - t39) <= 0.05 ||
          Math.abs(ab - t1018) <= 0.05 ||
          Math.abs(ab - t39 / 2) <= 0.05 ||
          Math.abs(ab - t1018 / 2) <= 0.05 ||
          Math.abs(ab - t39 * 2) <= 0.05 ||
          Math.abs(ab - t1018 * 2) <= 0.05 ||
          Math.abs(ab - (t39 + t1018)) <= 0.05;

        if (mesOrigen === 7 || mesOrigen === 8) {
          severity = 'info';
          notaVerif = 'Según Art. 32.1 la ayuda escolar solo se devenga en meses lectivos (sep–jun).';
        } else if (matchesSingle) {
          plusVerified++;
          severity = 'ok';
          const tramo =
            Math.abs(ab - t1018) <= 0.05
              ? `1 hijo 10–18 años (${formatEUR(t1018)})`
              : Math.abs(ab - t39) <= 0.05
                ? `1 hijo 3–9 años (${formatEUR(t39)})`
                : 'múltiples hijos o 50 % ambos progenitores';
          notaVerif = `Importe acorde a tabla ${anioOrigen}: ${tramo}.`;
        } else {
          severity = 'info';
          notaVerif = `Tarifas ${anioOrigen}: 3–9 años = ${formatEUR(t39)} | 10–18 años = ${formatEUR(t1018)} (puede estar prorrateado o compartido al 50 %).`;
        }
      }

      // Ajuste Seguro Vida (2770)
      if (line.codigo === '2770' && line.abono !== null) {
        if (Math.abs(line.abono + ssFiscal.ajusteSeguroVidaMes) <= 0.02) {
          severity = 'ok';
          notaVerif = `Correcto: −${formatEUR(ssFiscal.ajusteSeguroVidaMes)}/mes en 12 mensualidades (DA 1ª).`;
        } else {
          severity = 'warning';
          notaVerif = `Importe distinto al habitual (−${formatEUR(ssFiscal.ajusteSeguroVidaMes)}/mes).`;
        }
      }

      // Plan de Pensiones empleado (2350) en mes actual
      if (line.codigo === '2350' && line.fechaOrigen === periodoMMYYYY && line.descuento !== null) {
        const expPP = round2(
          new Decimal(header.salarioBaseCabecera).mul(ssFiscal.ppEmpleadoPct).div(100)
        );
        if (Math.abs(line.descuento - expPP) <= 0.02) {
          severity = 'ok';
          notaVerif = `Exacto: ${formatPct(ssFiscal.ppEmpleadoPct)} sobre ${formatEUR(header.salarioBaseCabecera)} = ${formatEUR(expPP)}.`;
        } else {
          severity = 'warning';
          notaVerif = `Esperado ${formatEUR(expPP)} (${formatPct(ssFiscal.ppEmpleadoPct)} de ${formatEUR(header.salarioBaseCabecera)}); aplicado ${formatEUR(line.descuento)}.`;
        }
      }

      // Plan de Pensiones empresa (3352) en mes actual
      if (line.codigo === '3352' && line.fechaOrigen === periodoMMYYYY && line.incideSS !== null) {
        const expPPEmp = round2(
          new Decimal(header.salarioBaseCabecera).mul(ssFiscal.ppEmpresaPct).div(100)
        );
        if (Math.abs(line.incideSS - expPPEmp) <= 0.02) {
          severity = 'ok';
          notaVerif = `Exacto: ${formatPct(ssFiscal.ppEmpresaPct)} aportado por AIR sobre ${formatEUR(header.salarioBaseCabecera)}.`;
        } else {
          severity = 'warning';
          notaVerif = `Esperado ${formatEUR(expPPEmp)} (1,00 %); aplicado ${formatEUR(line.incideSS)}.`;
        }
      }

      // Seguro médico exento IRPF (778E)
      if (line.codigo === '778E' && line.incideSS !== null) {
        if (line.incideSS <= ssFiscal.seguroMedicoExentoMensual + 0.02) {
          severity = 'ok';
          notaVerif = `Dentro del tope exento IRPF de 500 €/año (${formatEUR(ssFiscal.seguroMedicoExentoMensual)}/mes).`;
        } else {
          severity = 'warning';
          notaVerif = `Supera los ${formatEUR(ssFiscal.seguroMedicoExentoMensual)}/mes exentos de IRPF.`;
        }
      }

      // Gratificación Extraordinaria (0414 Julio / 0415-0418 Diciembre-Navidad)
      if (
        ['0414', '0415', '0418'].includes(line.codigo) &&
        line.abono !== null &&
        header.salarioBaseCabecera > 0 &&
        line.cantidad !== null &&
        line.cantidad > 0 &&
        line.cantidad <= 100
      ) {
        const expExtra = round2(
          new Decimal(header.salarioBaseCabecera).mul(line.cantidad).div(100)
        );
        const diffExtra = round2(line.abono - expExtra);
        if (Math.abs(diffExtra) <= 0.05) {
          severity = 'ok';
          notaVerif = `Exacto: ${formatNum(line.cantidad, 2)} % del Salario Base mensual (${formatEUR(header.salarioBaseCabecera)}) = ${formatEUR(expExtra)}.`;
        } else if (line.abono > expExtra) {
          severity = 'info';
          notaVerif = `Superior al ${formatNum(line.cantidad, 2)} % del Salario Base solo (${formatEUR(expExtra)}); puede incluir antigüedad u otros complementos consolidables.`;
        } else {
          severity = 'warning';
          notaVerif = `Esperado ${formatEUR(expExtra)} (${formatNum(line.cantidad, 2)} % de ${formatEUR(header.salarioBaseCabecera)}); abonado ${formatEUR(line.abono)}.`;
        }
      }

      // Descuento horas falta en paga extra (0500)
      if (
        line.codigo === '0500' &&
        line.cantidad !== null &&
        line.cantidad > 0 &&
        line.abono !== null &&
        line.abono < 0 &&
        header.salarioBaseCabecera > 0
      ) {
        const absDesc = Math.abs(line.abono);
        const tasaAplicada = round2(new Decimal(absDesc).div(line.cantidad));
        const tasaGenExact = new Decimal(header.salarioBaseCabecera).div(842.5);
        const tasaGenRed = round2(tasaGenExact);
        const expGenRed = round2(new Decimal(tasaGenRed).mul(line.cantidad));
        const expGenExact = round2(tasaGenExact.mul(line.cantidad));
        const expDobleTurno = round2(
          new Decimal(header.salarioBaseCabecera).div(824.775).mul(line.cantidad)
        );

        tasaCalc = tasaAplicada;
        tasaEsperada = tasaGenRed;

        const matchesGen =
          Math.abs(absDesc - expGenRed) <= 0.15 || Math.abs(absDesc - expGenExact) <= 0.15;
        const matchesDT = Math.abs(absDesc - expDobleTurno) <= 0.15;

        if (matchesGen || matchesDT) {
          severity = 'info';
          const baseH = matchesGen ? '842,5 h semestrales (1.685 h / 2)' : '824,78 h semestrales (doble turno)';
          notaVerif = `Fórmula verificada: ${formatNum(line.cantidad, 2)} h × ${formatEUR(tasaAplicada)}/h (base ${baseH}). Comprueba en tu portal horario que tus horas de falta/huelga del semestre suman ${formatNum(line.cantidad, 2)} h.`;
        } else {
          severity = 'warning';
          notaVerif = `Descuento de ${formatEUR(absDesc)} por ${formatNum(line.cantidad, 2)} h (${formatEUR(tasaAplicada)}/h). Sobre jornada general (842,5 h/sem) serían ~${formatEUR(expGenRed)}.`;
        }
      }
    }

    lineExplanations[line.id] = {
      lineId: line.id,
      titulo: info?.titulo ?? line.concepto,
      explicacion:
        info?.explicacion ??
        'Concepto no incluido aún en el diccionario comunitario. Puedes revisarlo en el convenio o reportar el código (sin importes) en GitHub.',
      referenciaConvenio: info?.referenciaConvenio ?? 'Sin referencia asignada',
      categoria: info?.categoria ?? `Grupo ${line.claveGrupo}`,
      catalogada: Boolean(info),
      tasaUnitariaCalculada: tasaCalc,
      tasaConvenioEsperada: tasaEsperada,
      severity,
      notaVerificacion: notaVerif,
    };
  }

  if (plusErrors > 0) {
    checks.push({
      id: 'pluses-unitarios',
      category: 'pluses',
      title: `Desviación en ${plusErrors} plus(es) o tarifa(s) horaria(s)`,
      severity: 'error',
      detail: `Se han detectado ${plusErrors} concepto(s) cuya tarifa unitaria no coincide con la tabla del convenio. Revisa las líneas marcadas en rojo.`,
      reference: tablePeriodo.fuenteBOE,
    });
  } else if (plusVerified > 0) {
    checks.push({
      id: 'pluses-unitarios',
      category: 'pluses',
      title: `Tarifas de pluses y horas extra verificadas (${plusVerified} conceptos)`,
      severity: 'ok',
      detail:
        'Todos los pluses horarios, dietas de turno, bolsa flexible y horas extraordinarias coinciden con las tablas del convenio para su fecha de origen.',
      reference: tablePeriodo.fuenteBOE,
    });
  }

  // 3B. COMPROBACIONES ESPECÍFICAS DE PAGA EXTRAORDINARIA (Julio / Navidad)
  if (isExtraPay) {
    const extraLine = lines.find((l) => ['0414', '0415', '0418'].includes(l.codigo));
    if (extraLine && extraLine.abono !== null && header.salarioBaseCabecera > 0) {
      const pctDevengo =
        extraLine.cantidad !== null && extraLine.cantidad > 0 && extraLine.cantidad <= 100
          ? extraLine.cantidad
          : 100;
      const expExtra = round2(
        new Decimal(header.salarioBaseCabecera).mul(pctDevengo).div(100)
      );
      const diffExtra = round2(extraLine.abono - expExtra);
      const nombrePaga =
        extraLine.codigo === '0414'
          ? 'Paga Extra de Julio'
          : 'Paga Extra de Navidad';

      checks.push({
        id: 'paga-extra-devengo',
        category: 'salario_base',
        title: `${nombrePaga} (${formatNum(pctDevengo, 2)} % del semestre)`,
        severity: Math.abs(diffExtra) <= 0.05 ? 'ok' : extraLine.abono > expExtra ? 'info' : 'warning',
        expected: `${formatEUR(expExtra)} (${formatNum(pctDevengo, 2)} % × ${formatEUR(header.salarioBaseCabecera)})`,
        actual: formatEUR(extraLine.abono),
        difference: diffExtra,
        detail:
          Math.abs(diffExtra) <= 0.05
            ? 'El importe bruto devengado de la paga extra coincide exactamente con tu salario base mensual de convenio y el porcentaje de devengo del semestre.'
            : extraLine.abono > expExtra
              ? 'El importe bruto supera el salario base mensual puro (normal si cobras antigüedad u otro complemento consolidable en pagas extras).'
              : 'El bruto de la paga extra es inferior al salario base proporcional al % indicado. Revisa tu fecha de alta o posibles incidencias con RR. HH.',
        reference: 'Art. 24 (VII Convenio)',
      });
    }

    const descHorasExtra = lines.find((l) => l.codigo === '0500');
    if (
      descHorasExtra &&
      descHorasExtra.cantidad !== null &&
      descHorasExtra.cantidad > 0 &&
      descHorasExtra.abono !== null &&
      descHorasExtra.abono < 0 &&
      header.salarioBaseCabecera > 0
    ) {
      const absDesc = Math.abs(descHorasExtra.abono);
      const tasaAplicada = round2(new Decimal(absDesc).div(descHorasExtra.cantidad));
      const tasaGenRed = round2(new Decimal(header.salarioBaseCabecera).div(842.5));
      const expGenRed = round2(new Decimal(tasaGenRed).mul(descHorasExtra.cantidad));
      const expGenExact = round2(
        new Decimal(header.salarioBaseCabecera).div(842.5).mul(descHorasExtra.cantidad)
      );
      const formulaCuadra =
        Math.abs(absDesc - expGenRed) <= 0.15 || Math.abs(absDesc - expGenExact) <= 0.15;

      checks.push({
        id: 'paga-extra-desc-horas',
        category: 'atrasos',
        title: `Descuento horas falta en paga extra (${formatNum(descHorasExtra.cantidad, 2)} h · clave 0500)`,
        severity: formulaCuadra ? 'info' : 'warning',
        expected: `${formatEUR(-expGenRed)} (${formatNum(descHorasExtra.cantidad, 2)} h × ${formatEUR(tasaGenRed)}/h sobre 842,5 h/semestre)`,
        actual: `${formatEUR(descHorasExtra.abono)} (${formatEUR(tasaAplicada)}/h)`,
        difference: round2(descHorasExtra.abono + expGenRed),
        detail: formulaCuadra
          ? `El cálculo económico del descuento es correcto (${formatEUR(tasaAplicada)}/h = Salario Base / 842,5 h de medio año). Comprueba únicamente en tu portal horario que tus horas reales de huelga o ausencias sin devengo durante el semestre suman exactamente ${formatNum(descHorasExtra.cantidad, 2)} h.`
          : `El descuento aplicado por ${formatNum(descHorasExtra.cantidad, 2)} h (${formatEUR(tasaAplicada)}/h) se desvía del cálculo estándar sobre 842,5 h semestrales (${formatEUR(expGenRed)}). Revisa el detalle de horas con RR. HH.`,
        reference: 'Art. 24 y Art. 9.1 (VII Convenio)',
      });
    }

    const ssEnExtra = lines
      .filter((l) => l.codigo === '/398')
      .reduce((acc, l) => acc.plus(l.descuento ?? 0), new Decimal(0))
      .toNumber();

    checks.push({
      id: 'paga-extra-sin-ss',
      category: 'seguridad_social',
      title:
        ssEnExtra === 0
          ? 'Sin doble cotización a Seguridad Social (Paga Extra)'
          : 'Revisar cotización S.S. en Paga Extra',
      severity: ssEnExtra === 0 ? 'ok' : 'warning',
      expected: '0,00 € (cotización prorrateada mes a mes)',
      actual: formatEUR(ssEnExtra),
      detail:
        ssEnExtra === 0
          ? 'Correcto: en la nómina de paga extra solo se retiene IRPF, ya que las cuotas de Seguridad Social de las extras se prorratean y cotizan cada mes en la nómina ordinaria.'
          : 'Se detecta un descuento de Seguridad Social (/398) dentro de una paga extraordinaria. Verifica que no exista doble cotización.',
      reference: 'Art. 147 LGSS y Art. 24 (VII Convenio)',
    });
  }

  // 4. PRORRATA PAGAS EXTRAS Y BASE DE COTIZACIÓN DEL PERIODO
  if (header.salarioBaseCabecera > 0 && header.prorrataSS > 0) {
    const expectedProrrata = round2(new Decimal(header.salarioBaseCabecera).mul(2).div(12));
    // Puede incluir también antigüedad si existe 0090
    const antigLine = lines.find((l) => l.codigo === '0090' && l.fechaOrigen === periodoMMYYYY);
    const antigVal = antigLine?.abono ?? 0;
    const expectedProrrataConAntig = round2(
      new Decimal(header.salarioBaseCabecera).plus(antigVal).mul(2).div(12)
    );
    const diffProrr = round2(header.prorrataSS - expectedProrrataConAntig);

    checks.push({
      id: 'prorrata-ss',
      category: 'seguridad_social',
      title: 'Prorrata de pagas extras en Seguridad Social',
      severity: Math.abs(diffProrr) <= 0.1 ? 'ok' : 'info',
      expected: `${formatEUR(expectedProrrataConAntig)} (= (${formatEUR(header.salarioBaseCabecera)}${antigVal ? ` + ${formatEUR(antigVal)}` : ''}) × 2 / 12)`,
      actual: formatEUR(header.prorrataSS),
      difference: diffProrr,
      detail:
        Math.abs(diffProrr) <= 0.1
          ? `La prorrata mensual de pagas extras cuadra exactamente (base S.S. total: ${formatEUR(header.totalBaseSS)}).`
          : `Diferencia de ${formatEUR(diffProrr)} frente a ${formatEUR(expectedProrrata)} (puede deberse a antigüedad, bajas IT o días sin alta en el mes).`,
      reference: 'Art. 24 (VII Convenio)',
    });
  }

  // 5. COTIZACIÓN SEGURIDAD SOCIAL (mes actual + meses atrasados si existen)
  if (header.pctContComunes > 0 && !(isExtraPay && header.baseContComunes === 0)) {
    const diffTipoCC = round2(header.pctContComunes - ssFiscal.ccTotalTrabajador);
    if (Math.abs(diffTipoCC) <= 0.01) {
      checks.push({
        id: 'tipo-ss-anio',
        category: 'seguridad_social',
        title: `Tipos de Seguridad Social ${periodoAnio} correctos (MEI incluido)`,
        severity: 'ok',
        expected: `CC ${formatPct(ssFiscal.ccTotalTrabajador)} (4,70 % + ${formatPct(ssFiscal.meiTrabajador)} MEI) · CP ${formatPct(header.pctContProf)}`,
        actual: `CC ${formatPct(header.pctContComunes)} · CP ${formatPct(header.pctContProf)}`,
        detail: `Los tipos aplicados al trabajador corresponden a la normativa de cotización de ${periodoAnio}.`,
      });
    } else {
      checks.push({
        id: 'tipo-ss-anio',
        category: 'seguridad_social',
        title: `Revisar tipo Contingencias Comunes (${formatPct(header.pctContComunes)})`,
        severity: 'warning',
        expected: formatPct(ssFiscal.ccTotalTrabajador),
        actual: formatPct(header.pctContComunes),
        detail: `Para ${periodoAnio} el tipo esperado de CC trabajador (incluyendo MEI ${formatPct(ssFiscal.meiTrabajador)}) es ${formatPct(ssFiscal.ccTotalTrabajador)}.`,
      });
    }
  }

  const ssLineCurrent = lines.find((l) => l.codigo === '/398' && l.fechaOrigen === periodoMMYYYY);
  if (ssLineCurrent && ssLineCurrent.descuento !== null && header.baseContComunes > 0) {
    const heRestoCurrent = Math.max(0, round2(header.baseContProf - header.baseContComunes));
    const expectedSSCurrent = round2(
      new Decimal(header.baseContComunes)
        .mul(header.pctContComunes)
        .div(100)
        .plus(new Decimal(header.baseContProf).mul(header.pctContProf).div(100))
        .plus(new Decimal(heRestoCurrent).mul(header.pctRestoHE || 4.7).div(100))
    );
    const diffSS = round2(ssLineCurrent.descuento - expectedSSCurrent);
    checks.push({
      id: 'cuota-ss-actual',
      category: 'seguridad_social',
      title: `Cuota Seguridad Social del mes (${periodoMMYYYY})`,
      severity: Math.abs(diffSS) <= 0.05 ? 'ok' : 'error',
      expected: formatEUR(expectedSSCurrent),
      actual: formatEUR(ssLineCurrent.descuento),
      difference: diffSS,
      detail:
        Math.abs(diffSS) <= 0.05
          ? `Cuota obrera de ${periodoMMYYYY} verificada al céntimo sobre base ${formatEUR(header.baseContComunes)}.`
          : `Desfase de ${formatEUR(diffSS)} en la cuota de Seguridad Social del periodo actual.`,
    });
  }

  // Comprobación de cotización en meses atrasados (usando líneas /342, /343 y /398 por fechaOrigen)
  const ssRetroLines = lines.filter((l) => l.codigo === '/398' && l.fechaOrigen !== periodoMMYYYY);
  if (ssRetroLines.length > 0) {
    let retroOk = 0;
    let retroBad = 0;
    for (const sLine of ssRetroLines) {
      const bccLine = lines.find((l) => l.codigo === '/342' && l.fechaOrigen === sLine.fechaOrigen);
      const bcpLine = lines.find((l) => l.codigo === '/343' && l.fechaOrigen === sLine.fechaOrigen);
      if (bccLine?.cantidad && bcpLine?.cantidad && sLine.descuento !== null) {
        const bcc = bccLine.cantidad;
        const bcp = bcpLine.cantidad;
        const he = Math.max(0, round2(bcp - bcc));
        const exp = round2(
          new Decimal(bcc)
            .mul(header.pctContComunes || ssFiscal.ccTotalTrabajador)
            .div(100)
            .plus(new Decimal(bcp).mul(header.pctContProf || ssFiscal.cpTotalIndefinido).div(100))
            .plus(new Decimal(he).mul(header.pctRestoHE || 4.7).div(100))
        );
        if (Math.abs(sLine.descuento - exp) <= 0.05) {
          retroOk++;
        } else {
          retroBad++;
        }
      }
    }
    if (retroOk + retroBad > 0) {
      checks.push({
        id: 'cuota-ss-atrasos',
        category: 'seguridad_social',
        title: `Cotización S.S. de meses con atrasos (${retroOk}/${retroOk + retroBad} meses cuadrados)`,
        severity: retroBad === 0 ? 'ok' : 'warning',
        detail:
          retroBad === 0
            ? 'Todas las regularizaciones de cuotas de Seguridad Social de meses anteriores cuadran con sus bases /342, /343 y horas extra.'
            : `Hay ${retroBad} mes(es) con ligera desviación en la cuota regularizada de S.S. respecto a sus bases /342 y /343.`,
      });
    }
  }

  // 6. RETENCIÓN IRPF
  const irpfLine = lines.find((l) => l.codigo === '/401');
  if (irpfLine && irpfLine.descuento !== null && header.baseIRPF > 0) {
    const expIRPF = round2(new Decimal(header.baseIRPF).mul(header.pctIRPF).div(100));
    const diffIRPF = round2(irpfLine.descuento - expIRPF);
    checks.push({
      id: 'irpf',
      category: 'irpf',
      title: `Retención de IRPF (${formatPct(header.pctIRPF)})`,
      severity: Math.abs(diffIRPF) <= 0.05 ? 'ok' : 'error',
      expected: `${formatEUR(expIRPF)} (${formatPct(header.pctIRPF)} × ${formatEUR(header.baseIRPF)})`,
      actual: formatEUR(irpfLine.descuento),
      difference: diffIRPF,
      detail:
        Math.abs(diffIRPF) <= 0.05
          ? 'La retención a cuenta de IRPF coincide al céntimo con la base imponible y el porcentaje aplicado.'
          : 'El importe retenido de IRPF no coincide con Base IRPF × % Retención.',
    });
  }

  // 7. PLAN DE PENSIONES (Art. 35 y DA 8ª)
  const ppEmpCurrent = lines.find((l) => l.codigo === '2350' && l.fechaOrigen === periodoMMYYYY);
  const ppCoCurrent = lines.find((l) => l.codigo === '3352' && l.fechaOrigen === periodoMMYYYY);
  if (ppEmpCurrent?.descuento !== null && ppEmpCurrent?.descuento !== undefined) {
    const expEmp = round2(new Decimal(header.salarioBaseCabecera).mul(ssFiscal.ppEmpleadoPct).div(100));
    const expCo = round2(new Decimal(header.salarioBaseCabecera).mul(ssFiscal.ppEmpresaPct).div(100));
    const okEmp = Math.abs(ppEmpCurrent.descuento - expEmp) <= 0.02;
    const okCo = !ppCoCurrent?.incideSS || Math.abs(ppCoCurrent.incideSS - expCo) <= 0.02;

    checks.push({
      id: 'plan-pensiones',
      category: 'beneficios',
      title: 'Plan de Pensiones de Empleo (0,4 % empleado / 1,0 % empresa)',
      severity: okEmp && okCo ? 'ok' : 'warning',
      expected: `Empleado ${formatEUR(expEmp)} / Empresa ${formatEUR(expCo)}`,
      actual: `Empleado ${formatEUR(ppEmpCurrent.descuento)} / Empresa ${formatEUR(ppCoCurrent?.incideSS ?? null)}`,
      detail:
        okEmp && okCo
          ? 'Tus aportaciones y la contribución empresarial cumplen exactamente el Art. 35 y la DA 8ª del VII Convenio.'
          : 'La aportación al Plan de Pensiones del mes actual no coincide exactamente con el 0,4 % / 1,0 % del salario base.',
      reference: 'Art. 35 y DA 8ª (VII Convenio)',
    });
  }

  // Verificar atraso PP de julio si hay paga extra prorrateada
  const ppJul = lines.find((l) => l.codigo === '2350' && l.fechaOrigen.startsWith('07/'));
  const extraJul = lines.find((l) => l.codigo === '0414' && l.fechaOrigen.startsWith('07/'));
  const sbJul = lines.find((l) => l.codigo === '0080' && l.fechaOrigen.startsWith('07/'));
  if (ppJul?.descuento && extraJul?.abono && sbJul?.abono && extraJul.abono < sbJul.abono * 0.9) {
    const expPPJulReal = round2(new Decimal(sbJul.abono).plus(extraJul.abono).mul(0.004));
    if (ppJul.descuento > expPPJulReal + 0.05) {
      checks.push({
        id: 'plan-pensiones-julio-prorrata',
        category: 'beneficios',
        title: 'Detalle en atraso de Plan de Pensiones de julio',
        severity: 'info',
        expected: `${formatEUR(expPPJulReal)} (0,4 % sobre SB + extra prorrateada)`,
        actual: formatEUR(ppJul.descuento),
        detail:
          'En julio la aportación del atraso se calculó como paga extra completa en vez de prorrateada. Es una diferencia de céntimos y te beneficia porque la empresa también aportó el 1 % completo.',
        reference: 'Art. 35 (VII Convenio)',
      });
    }
  }

  // 8. DETECCIÓN INTELIGENTE DE ATRASOS, IMPORTE A CUENTA (A2 2193) Y HUELGA (5599 / 5516)
  const retroSBLines = lines.filter((l) => l.codigo === '0080' && l.fechaOrigen !== periodoMMYYYY);
  const tieneAtrasos = retroSBLines.length > 0;

  const importeCuentaLines = lines.filter((l) => l.codigo === '2193' && (l.abono ?? 0) < 0);
  if (importeCuentaLines.length > 0) {
    const mesesConHuelgaYA2: string[] = [];
    for (const icLine of importeCuentaLines) {
      const mes = icLine.fechaOrigen;
      const huelgaMes = lines
        .filter((l) => l.fechaOrigen === mes && (l.codigo === '5599' || l.codigo === '5516'))
        .reduce((acc, l) => acc.plus(l.abono ?? 0), new Decimal(0));
      if (huelgaMes.abs().gt(5)) {
        // Comprobar si A2 2193 equivale a ~60% de los atrasos SIN descontar la huelga
        const abonosPosMes = lines
          .filter(
            (l) =>
              l.fechaOrigen === mes &&
              ['0080', '5160', '5200', '5208', '2063', '0414'].includes(l.codigo) &&
              (l.abono ?? 0) > 0
          )
          .reduce((acc, l) => acc.plus(l.abono ?? 0), new Decimal(0));
        if (abonosPosMes.gt(0)) {
          const ratioSinHuelga = new Decimal(icLine.abono ?? 0).abs().div(abonosPosMes).toNumber();
          if (ratioSinHuelga >= 0.57 && ratioSinHuelga <= 0.63) {
            mesesConHuelgaYA2.push(
              `${mes} (${formatEUR(icLine.abono)} frente a huelga ${formatEUR(huelgaMes.toNumber())})`
            );
          }
        }
      }
    }

    if (mesesConHuelgaYA2.length > 0) {
      checks.push({
        id: 'importe-a-cuenta-huelga',
        category: 'atrasos',
        title: 'Revisar "Importe a Cuenta" (A2 2193) en meses con huelga',
        severity: 'warning',
        detail: `En ${mesesConHuelgaYA2.join(', ')}, el descuento de A2 2193 equivale al 3 % a cuenta del mes completo sin descontar los días de huelga. Comprueba tus nóminas de esos meses: es correcto SOLO si en su día cobraste exactamente esos importes en A2 2193; si te pagaron menos por la huelga, reclama la diferencia a RR. HH.`,
        reference: 'Acuerdo BOE-A-2026-23241',
      });
    } else {
      checks.push({
        id: 'importe-a-cuenta',
        category: 'atrasos',
        title: `Compensación "Importe a Cuenta" (A2 2193) en ${importeCuentaLines.length} meses`,
        severity: 'info',
        detail:
          'Se descuentan las cantidades adelantadas a cuenta en meses anteriores al aplicarse la subida consolidada en cada concepto.',
      });
    }
  }

  // 9. PRORRATA RETRIBUCIÓN NO PERIÓDICA (D /34C) — ej. Pago único 2.000 €
  const prorrataNoPerLines = lines.filter((l) => l.codigo === '/34C');
  if (prorrataNoPerLines.length > 0) {
    const total34C = round2(
      prorrataNoPerLines.reduce((acc, l) => acc.plus(l.incideSS ?? 0), new Decimal(0))
    );
    checks.push({
      id: 'prorrata-no-periodica',
      category: 'atrasos',
      title: `Cotización prorrateada de paga no periódica (D /34C: ${formatEUR(total34C)})`,
      severity: 'info',
      detail: `Se cotizan ${prorrataNoPerLines.length} meses de retribución no periódica (suma ${formatEUR(total34C)} en base S.S., no afecta al bruto directo). Confirma que cobraste la paga correspondiente (por ejemplo, el pago único de 2.000 € brutos de octubre 2026 del BOE-A-2026-23241).`,
      reference: 'Punto 2.1 BOE-A-2026-23241',
    });
  }

  // 10. Claves no catalogadas
  if (uncatalogedCount > 0) {
    checks.push({
      id: 'claves-no-catalogadas',
      category: 'pluses',
      title: `${uncatalogedCount} línea(s) con clave SAP aún no catalogada`,
      severity: 'info',
      detail:
        'Estas claves se han incluido en el cuadre total sin error, pero todavía no tienen explicación en el diccionario. Puedes sugerir añadirlas en GitHub (sin incluir datos personales).',
    });
  }

  const okCount = checks.filter((c) => c.severity === 'ok').length;
  const warningCount = checks.filter((c) => c.severity === 'warning').length;
  const errorCount = checks.filter((c) => c.severity === 'error').length;
  const infoCount = checks.filter((c) => c.severity === 'info').length;

  const overallStatus: AuditSeverity =
    errorCount > 0 ? 'error' : warningCount > 0 ? 'warning' : 'ok';

  return {
    payroll,
    checks,
    lineExplanations,
    summary: {
      okCount,
      warningCount,
      errorCount,
      infoCount,
      overallStatus,
      tieneAtrasos,
      esPagaExtra: isExtraPay,
      incrementoDetectadoPct,
    },
  };
}
