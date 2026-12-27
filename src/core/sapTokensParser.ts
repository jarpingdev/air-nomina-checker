import type { ClaveGrupo, ParsedPayroll, PayrollHeader, PayrollLine } from '../types/payroll';
import { parseSapNumber } from './numberUtils';

export interface PdfTextToken {
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

const MESES_ES: Record<string, number> = {
  enero: 1,
  febrero: 2,
  marzo: 3,
  abril: 4,
  mayo: 5,
  junio: 6,
  julio: 7,
  agosto: 8,
  septiembre: 9,
  octubre: 10,
  noviembre: 11,
  diciembre: 12,
};

function groupTokensByRow(tokens: PdfTextToken[], yTol = 3.0): PdfTextToken[][] {
  const sorted = [...tokens].sort((a, b) => b.y - a.y || a.x - b.x);
  const rows: PdfTextToken[][] = [];
  for (const t of sorted) {
    if (!t.str.trim()) continue;
    const lastRow = rows[rows.length - 1];
    if (lastRow && Math.abs(lastRow[0].y - t.y) <= yTol) {
      lastRow.push(t);
    } else {
      rows.push([t]);
    }
  }
  for (const r of rows) {
    r.sort((a, b) => a.x - b.x);
  }
  return rows;
}

function parseClaveFromPrefix(text: string): {
  claveGrupo: ClaveGrupo;
  codigo: string;
  rest: string;
} | null {
  const s = text.trim();
  if (!s) return null;

  // Ej: "A1 0080 SALARIO BASE", "C /398 Acum.TR...", "D /34C Prorrata...", "D 777E SEG.MED..."
  const mGroup = s.match(/^(A[1-5]|B1|C|D)\s*(\/[A-Z0-9]{2,5}|\d{3}[A-Z0-9]|[A-Z0-9]{4})\b\s*(.*)$/i);
  if (mGroup) {
    return {
      claveGrupo: mGroup[1].toUpperCase() as ClaveGrupo,
      codigo: mGroup[2].toUpperCase(),
      rest: mGroup[3].trim(),
    };
  }

  // Ej: "/399 Aportac empresa...", "/342 BC cont.comunes"
  const mTech = s.match(/^(\/\d{3}[A-Z0-9]?)\b\s*(.*)$/i);
  if (mTech) {
    return {
      claveGrupo: 'TECH',
      codigo: mTech[1].toUpperCase(),
      rest: mTech[2].trim(),
    };
  }

  return null;
}

function findValueBelowLabel(
  tokens: PdfTextToken[],
  labelRegex: RegExp,
  xPadLeft = 18,
  xPadRight = 30,
  maxDy = 30
): string {
  const rows = groupTokensByRow(tokens, 3.0);
  for (const row of rows) {
    const rowText = row.map((t) => t.str).join(' ');
    const match = rowText.match(labelRegex);
    if (!match) continue;

    let acc = '';
    let startX = row[0].x;
    let endX = row[row.length - 1].x + row[row.length - 1].width;
    const matchStart = match.index ?? 0;
    const matchEnd = matchStart + match[0].length;
    for (const tok of row) {
      const prevLen = acc.length;
      acc += (acc ? ' ' : '') + tok.str;
      if (prevLen <= matchStart && acc.length >= matchStart) {
        startX = tok.x;
      }
      if (prevLen <= matchEnd && acc.length >= matchEnd) {
        endX = tok.x + tok.width;
      }
    }

    const labelY = row[0].y;
    const below = tokens
      .filter(
        (t) =>
          t.str.trim() &&
          t.y < labelY - 4 &&
          t.y >= labelY - maxDy &&
          t.x + t.width >= startX - xPadLeft &&
          t.x <= endX + xPadRight
      )
      .sort((a, b) => b.y - a.y || a.x - b.x);

    if (below.length > 0) {
      const belowRows = groupTokensByRow(below, 3.0);
      const valRow = belowRows[belowRows.length - 1];
      return valRow.map((t) => t.str.trim()).join(' ').trim();
    }
  }
  return '';
}

function findTableYBounds(tokens: PdfTextToken[]): { headerY: number; sumasY: number } | null {
  const rows = groupTokensByRow(tokens, 3.5);

  let headerY: number | null = null;
  let sumasY: number | null = null;

  for (const r of rows) {
    const text = r.map((t) => t.str).join(' ');
    if (
      headerY === null &&
      ((/CLAVE/i.test(text) && /CONCEPTO/i.test(text)) || /CONCEPTO\s+DE\s+PAGO/i.test(text))
    ) {
      headerY = r[0].y;
    }
    if (/SUMAS/i.test(text)) {
      sumasY = r[0].y;
    }
  }

  if (headerY === null || sumasY === null || headerY <= sumasY) return null;
  return { headerY, sumasY };
}

interface NumericColumnAnchors {
  cantRightMax: number;
  descRightMax: number;
  abonoRightMax: number;
}

function detectNumericColumnAnchors(
  tokens: PdfTextToken[],
  headerY: number,
  sumasY: number
): NumericColumnAnchors {
  const sumasTokens = tokens
    .filter((t) => Math.abs(t.y - sumasY) <= 4.0)
    .sort((a, b) => a.x - b.x);
  const sumasNums = sumasTokens.filter((t) => parseSapNumber(t.str) !== null && t.str.includes(','));

  const hdrTokens = tokens.filter((t) => t.y <= headerY + 4 && t.y >= headerY - 16);
  const findCenter = (re: RegExp): number | null => {
    const found = hdrTokens.find((t) => re.test(t.str));
    return found ? found.x + found.width / 2 : null;
  };
  const findRight = (re: RegExp): number | null => {
    const found = hdrTokens.find((t) => re.test(t.str));
    return found ? found.x + found.width : null;
  };

  if (sumasNums.length >= 2) {
    const descRight = sumasNums[0].x + sumasNums[0].width;
    const abonoRight = sumasNums[1].x + sumasNums[1].width;
    const colGap = abonoRight - descRight;

    const cantRightMax = descRight - colGap * 0.55;
    const descRightMax = descRight + Math.min(10, colGap * 0.25);
    const abonoRightMax = abonoRight + Math.min(10, colGap * 0.25);
    return { cantRightMax, descRightMax, abonoRightMax };
  }

  const cCant = findCenter(/HORAS|CANTIDAD/i) ?? 382;
  const cDesc = findCenter(/DESCUENTOS/i) ?? 438;
  const cAbono = findCenter(/ABONOS/i) ?? 492;
  const cIncide = findCenter(/INCIDE|COMPUTAB/i) ?? 546;
  const rDesc = findRight(/DESCUENTOS/i) ?? cDesc + 24;
  const rAbono = findRight(/ABONOS/i) ?? cAbono + 22;

  return {
    cantRightMax: (cCant + cDesc) / 2,
    descRightMax: Math.max(rDesc + 4, (cDesc + cAbono) / 2),
    abonoRightMax: Math.max(rAbono + 4, (cAbono + cIncide) / 2),
  };
}

function parseHeaderFromPage1(tokens: PdfTextToken[], tableHeaderY: number | null): PayrollHeader {
  const topTokens = tableHeaderY ? tokens.filter((t) => t.y > tableHeaderY + 2) : tokens;
  const allRows = groupTokensByRow(tokens, 3.5);
  const topRows = groupTokensByRow(topTokens, 3.0);
  const topText = topRows.map((r) => r.map((t) => t.str).join(' ')).join('\n');
  const fullText = allRows.map((r) => r.map((t) => t.str).join(' ')).join('\n');

  const empresaMatch = topText.match(
    /([A-Za-z]+\s+(?:Defence\s+and\s+Space|Operations|Helicopters\s+España)[^\n]*)/i
  );
  const empresa = (empresaMatch ? empresaMatch[1].trim() : 'AIR España')
    .replace(/\s+Extra\s+(?:Julio|Diciembre|Navidad|Verano)\b.*$/i, '')
    .replace(
      /\s+(?:Enero|Febrero|Marzo|Abril|Mayo|Junio|Julio|Agosto|Septiembre|Octubre|Noviembre|Diciembre)\s*\(.*$/i,
      ''
    )
    .replace(/\s+CIF:.*$/i, '')
    .trim();
  const cifMatch = topText.match(/CIF:\s*([A-Z0-9]+)/i);

  const periodoMatch = topText.match(
    /(Enero|Febrero|Marzo|Abril|Mayo|Junio|Julio|Agosto|Septiembre|Octubre|Noviembre|Diciembre)\s*\(\s*\d{2}\.(\d{2})\.(\d{4})\s*a\s*\d{2}\.\d{2}\.\d{4}\s*\)/i
  );
  const extraPeriodoMatch = !periodoMatch
    ? topText.match(/\b(Extra\s+(Julio|Diciembre|Navidad|Verano)\s+(\d{4}))\b/i)
    : null;

  let periodoTexto = periodoMatch ? periodoMatch[0] : '';
  let periodoMes = periodoMatch
    ? parseInt(periodoMatch[2], 10) || MESES_ES[periodoMatch[1].toLowerCase()] || 1
    : 1;
  let periodoAnio = periodoMatch ? parseInt(periodoMatch[3], 10) : new Date().getFullYear();
  const esPagaExtra = Boolean(extraPeriodoMatch);

  if (extraPeriodoMatch) {
    periodoTexto = extraPeriodoMatch[1].trim();
    const mesWord = extraPeriodoMatch[2].toLowerCase();
    periodoMes = mesWord === 'julio' || mesWord === 'verano' ? 7 : 12;
    periodoAnio = parseInt(extraPeriodoMatch[3], 10);
  }

  const diasRaw = findValueBelowLabel(topTokens, /\bDIAS\b/i, 12, 12, 26);
  const dias = parseSapNumber(diasRaw) ?? 30;

  const centroTrabajo =
    findValueBelowLabel(topTokens, /CENTRO DE TRABAJO/i, 40, 80, 28) ||
    (topText.match(/(ME\d{2}\s+[^\n]+)/i)?.[1]?.trim() ?? '');

  const fechaAlta =
    findValueBelowLabel(topTokens, /FECHA DE ALTA EN LA/i, 15, 25, 36).match(/\d{2}\.\d{2}\.\d{4}/)?.[0] ??
    '';
  const fechaAntiguedad =
    findValueBelowLabel(topTokens, /FECHA EFECTO PLUS/i, 15, 25, 36).match(/\d{2}\.\d{2}\.\d{4}/)?.[0] ??
    fechaAlta;

  const grupoFuncional =
    findValueBelowLabel(topTokens, /GRUPO FUNCIONAL/i, 25, 35, 26) ||
    (topText.match(/\b(TALLER|EMPLEADOS?|T[EÉ]CNICOS?)\b/i)?.[1] ?? '');

  const grupoProfesional =
    findValueBelowLabel(topTokens, /GRUPO PROFESIONAL/i, 20, 20, 26).match(/\d/)?.[0] ?? '';

  const bandaRaw = findValueBelowLabel(topTokens, /BANDA/i, 14, 18, 36);
  const banda =
    bandaRaw.match(/\b(VIII|VI|V\.2|V\.1|IV|III|II|I)\b/i)?.[1] ??
    (topText.match(/\b(VIII|V\.2|V\.1)\b/)?.[1] ?? 'VIII');

  const nivelRaw = findValueBelowLabel(topTokens, /NIVEL DE/i, 14, 20, 36);
  const nivel =
    nivelRaw.match(/\b(3-?[AB]|4-?[ABCD]|5R?|VI|V\.?[12])\b/i)?.[1] ??
    (topText.match(/\b(3-?[AB]|4-?[ABCD]|5R)\b/)?.[1] ?? '');

  const sbRaw = findValueBelowLabel(topTokens, /SALARIO BASE/i, 20, 25, 30);
  const salarioBaseCabecera = parseSapNumber(sbRaw) ?? 0;

  let remunPeriodoSS = 0;
  let prorrataSS = 0;
  let totalBaseSS = 0;
  let grupoCotizacion = '';
  let baseMinimaSS = 0;
  let baseMaximaSS = 0;

  const idxRemunRow = topRows.findIndex((r) =>
    r.map((t) => t.str).join(' ').match(/TOT\.\s*BASE\s*COMPUTABLE|REMUN\.\s*DEL\s*PERIODO/i)
  );
  if (idxRemunRow >= 0) {
    for (let k = idxRemunRow + 1; k <= Math.min(idxRemunRow + 5, topRows.length - 1); k++) {
      const parts = topRows[k].map((t) => t.str.trim());
      const moneyNums = parts.filter((s) => /^\d{1,3}(\.\d{3})*,\d{2}$/.test(s));
      if (moneyNums.length >= 5) {
        remunPeriodoSS = parseSapNumber(moneyNums[0]) ?? 0;
        prorrataSS = parseSapNumber(moneyNums[1]) ?? 0;
        totalBaseSS = parseSapNumber(moneyNums[2]) ?? 0;
        baseMinimaSS = parseSapNumber(moneyNums[3]) ?? 0;
        baseMaximaSS = parseSapNumber(moneyNums[4]) ?? 0;
        const grp = parts.find((s) => /^\d{2}$/.test(s));
        if (grp) grupoCotizacion = grp;
        break;
      }
    }
  }

  let baseContComunes = totalBaseSS;
  let pctContComunes = 0;
  let baseContProf = totalBaseSS;
  let pctContProf = 0;
  let pctHEFM = 2.0;
  let pctRestoHE = 4.7;
  let baseIRPF = 0;
  let pctIRPF = 0;

  const idxBasesHeader = topRows.findIndex((r) =>
    r.map((t) => t.str).join(' ').match(/BASES DE COTIZACI[OÓ]N EN EL PERIODO/i)
  );
  if (idxBasesHeader >= 0) {
    for (let k = idxBasesHeader + 1; k <= Math.min(idxBasesHeader + 5, topRows.length - 1); k++) {
      const moneyTokens = topRows[k]
        .map((t) => ({ val: parseSapNumber(t.str), str: t.str.trim() }))
        .filter((t) => t.val !== null && t.str.includes(','));
      if (moneyTokens.length >= 6) {
        const isEmptySSBasesRow =
          moneyTokens.length === 6 &&
          (esPagaExtra ||
            totalBaseSS === 0 ||
            ((moneyTokens[0].val ?? 0) < 20 && (moneyTokens[2].val ?? 0) < 20));

        if (isEmptySSBasesRow) {
          // En nóminas de Paga Extra las casillas de Base CC y Base CP van vacías:
          // la fila contiene [%CC, %CP, %HEFM, %RestoHE, BaseIRPF, %IRPF]
          baseContComunes = 0;
          pctContComunes = moneyTokens[0].val ?? 0;
          baseContProf = 0;
          pctContProf = moneyTokens[1].val ?? 0;
          pctHEFM = moneyTokens[2].val ?? 2.0;
          pctRestoHE = moneyTokens[3].val ?? 4.7;
          baseIRPF = moneyTokens[4].val ?? 0;
          pctIRPF = moneyTokens[5].val ?? 0;
        } else {
          baseContComunes = moneyTokens[0].val ?? totalBaseSS;
          pctContComunes = moneyTokens[1].val ?? 0;
          baseContProf = moneyTokens[2].val ?? totalBaseSS;
          pctContProf = moneyTokens[3].val ?? 0;
          baseIRPF = moneyTokens[moneyTokens.length - 2].val ?? 0;
          pctIRPF = moneyTokens[moneyTokens.length - 1].val ?? 0;
          if (moneyTokens.length >= 8) {
            pctHEFM = moneyTokens[4].val ?? 2.0;
            pctRestoHE = moneyTokens[5].val ?? 4.7;
          }
        }
        break;
      }
    }
  }

  let totalDescuentos = 0;
  let totalAbonos = 0;
  let liquidoPercibir = 0;

  const sumasRow = allRows.find((r) => r.map((t) => t.str).join(' ').match(/SUMAS/i));
  if (sumasRow) {
    const nums = sumasRow
      .map((t) => parseSapNumber(t.str))
      .filter((v): v is number => v !== null);
    if (nums.length >= 2) {
      totalDescuentos = nums[0];
      totalAbonos = nums[1];
    }
  }

  const liqRow = allRows.find((r) => r.map((t) => t.str).join(' ').match(/L[IÍ]QUIDO A PERCIBIR/i));
  if (liqRow) {
    const nums = liqRow
      .map((t) => parseSapNumber(t.str))
      .filter((v): v is number => v !== null);
    if (nums.length >= 1) {
      liquidoPercibir = nums[nums.length - 1];
    }
  }

  const dniMatch = fullText.match(/\b(\d{8}[A-Z]|[XYZ]\d{7}[A-Z])\b/);
  const ibanMatch = fullText.match(/\b(ES\d{2}\s*\d{4}[^\n]*)/);

  return {
    empresa,
    cif: cifMatch ? cifMatch[1].trim() : '',
    periodoTexto,
    periodoMes,
    periodoAnio,
    esPagaExtra,
    dias,
    empleadoNombre: findValueBelowLabel(topTokens, /APELLIDOS Y NOMBRE/i, 40, 80, 26),
    empleadoId: findValueBelowLabel(topTokens, /GROUP EMPL/i, 15, 15, 24),
    dni: dniMatch ? dniMatch[1] : '',
    numEmpleado: findValueBelowLabel(topTokens, /NUM\.EMPLEADO/i, 15, 15, 24),
    centroTrabajo,
    fechaAlta,
    fechaAntiguedad,
    grupoFuncional,
    grupoProfesional,
    banda: banda.toUpperCase(),
    nivel: nivel.toUpperCase().replace('-', ''),
    salarioBaseCabecera,
    naf: '',
    remunPeriodoSS,
    prorrataSS,
    totalBaseSS,
    grupoCotizacion,
    baseMinimaSS,
    baseMaximaSS,
    baseContComunes,
    pctContComunes,
    baseContProf,
    pctContProf,
    pctHEFM,
    pctRestoHE,
    baseIRPF,
    pctIRPF,
    totalDescuentos,
    totalAbonos,
    liquidoPercibir,
    iban: ibanMatch ? ibanMatch[1].trim() : '',
  };
}

function parseLinesFromPage(
  tokens: PdfTextToken[],
  pageIndex: number,
  bounds: { headerY: number; sumasY: number }
): PayrollLine[] {
  const { headerY, sumasY } = bounds;
  const numAnchors = detectNumericColumnAnchors(tokens, headerY, sumasY);

  const tableTokens = tokens.filter(
    (t) => t.str.trim() && t.y < headerY - 4 && t.y > sumasY + 3
  );
  const rows = groupTokensByRow(tableTokens, 2.8);

  const result: PayrollLine[] = [];
  let rowIdx = 0;

  for (const row of rows) {
    const fechaIdx = row.findIndex((t) => /^\d{2}\/\d{4}$/.test(t.str.trim()));
    if (fechaIdx === -1) continue;

    const fechaTok = row[fechaIdx];
    const fechaOrigen = fechaTok.str.trim();

    const leftText = row
      .slice(0, fechaIdx)
      .map((t) => t.str.trim())
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

    const claveParsed = parseClaveFromPrefix(leftText);
    if (!claveParsed) continue;

    const rightTokens = row.slice(fechaIdx + 1);
    let cantidad: number | null = null;
    let descuento: number | null = null;
    let abono: number | null = null;
    let incideSS: number | null = null;

    const mergedNumTokens: PdfTextToken[] = [];
    for (const tok of rightTokens) {
      const prev = mergedNumTokens[mergedNumTokens.length - 1];
      if (prev && tok.x - (prev.x + prev.width) < 4 && /^[-,\d.]+$/.test(tok.str.trim())) {
        prev.str += tok.str.trim();
        prev.width = tok.x + tok.width - prev.x;
      } else {
        mergedNumTokens.push({ ...tok, str: tok.str.trim() });
      }
    }

    for (const tok of mergedNumTokens) {
      const val = parseSapNumber(tok.str);
      if (val === null) continue;
      const rightX = tok.x + tok.width;

      if (rightX <= numAnchors.cantRightMax) {
        cantidad = val;
      } else if (rightX <= numAnchors.descRightMax) {
        descuento = val;
      } else if (rightX <= numAnchors.abonoRightMax) {
        abono = val;
      } else {
        incideSS = val;
      }
    }

    result.push({
      id: `p${pageIndex + 1}-r${rowIdx++}-${claveParsed.codigo}-${fechaOrigen}`,
      claveGrupo: claveParsed.claveGrupo,
      codigo: claveParsed.codigo,
      concepto: claveParsed.rest,
      fechaOrigen,
      cantidad,
      descuento,
      abono,
      incideSS,
    });
  }

  return result;
}

export function parseTokensFromPages(pagesTokens: PdfTextToken[][]): ParsedPayroll {
  if (pagesTokens.length === 0) {
    throw new Error('El PDF no contiene páginas legibles.');
  }

  let header: PayrollHeader | null = null;
  const allLines: PayrollLine[] = [];

  for (let i = 0; i < pagesTokens.length; i++) {
    const tokens = pagesTokens[i];
    const bounds = findTableYBounds(tokens);

    if (i === 0) {
      header = parseHeaderFromPage1(tokens, bounds?.headerY ?? null);
    }

    if (bounds) {
      const pageLines = parseLinesFromPage(tokens, i, bounds);
      allLines.push(...pageLines);
    }
  }

  if (!header) {
    throw new Error('No se pudo leer la cabecera de la nómina PDF.');
  }

  if (allLines.length === 0) {
    throw new Error(
      'No se encontraron líneas de nómina con formato SAP de AIR. Asegúrate de subir el recibo oficial de nómina en PDF (no escaneado como imagen).'
    );
  }

  // Fallback por si el PDF de paga extra no traía "Extra ..." legible en cabecera
  const extraLine = allLines.find((l) => ['0414', '0415', '0418'].includes(l.codigo));
  const hasMonthlyBase = allLines.some((l) => l.codigo === '0080');
  if (!header.esPagaExtra && extraLine && !hasMonthlyBase) {
    header.esPagaExtra = true;
    const mOrig = extraLine.fechaOrigen.match(/^(\d{2})\/(\d{4})$/);
    if (!header.periodoTexto && mOrig) {
      const m = parseInt(mOrig[1], 10);
      const y = parseInt(mOrig[2], 10);
      header.periodoMes = m;
      header.periodoAnio = y;
      header.periodoTexto = m === 7 ? `Extra Julio ${y}` : `Extra Diciembre ${y}`;
    }
  }

  return {
    header,
    lines: allLines,
    rawPageCount: pagesTokens.length,
  };
}
