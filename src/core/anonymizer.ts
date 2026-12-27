import type { AuditReport } from '../types/payroll';
import { formatEUR, formatNum, formatPct } from './numberUtils';

export function maskSensitive(val: string, keepEnd = 4): string {
  if (!val) return '***';
  const clean = val.trim();
  if (clean.length <= keepEnd) return '*'.repeat(clean.length);
  return `${'*'.repeat(Math.max(4, clean.length - keepEnd))}${clean.slice(-keepEnd)}`;
}

/**
 * Genera un informe en texto plano / Markdown sin datos personales (DNI, IBAN, NAF, nombre)
 * listo para copiar y consultar a RR. HH. o a la representación sindical.
 */
export function buildAnonymizedReportText(report: AuditReport): string {
  const { header, lines: payrollLines } = report.payroll;
  const isExtra = Boolean(report.summary.esPagaExtra || header.esPagaExtra);
  const ssText =
    isExtra && header.baseContComunes === 0
      ? 'No aplica (paga extra prorrateada mensualmente)'
      : `${formatEUR(header.baseContComunes)} / ${formatEUR(header.baseContProf)}`;

  const lines: string[] = [
    `# Revisión de Nómina AIR (Anonimizada)`,
    ``,
    `- **Empresa / Centro**: ${header.empresa || 'AIR'} · ${header.centroTrabajo || '—'}`,
    `- **Periodo**: ${header.periodoTexto || `${header.periodoMes}/${header.periodoAnio}`}${isExtra ? ' (Paga Extraordinaria)' : ''}`,
    `- **Clasificación**: ${header.grupoFuncional} · GP${header.grupoProfesional} · Banda ${header.banda} · Nivel ${header.nivel}`,
    `- **Salario Base (cabecera)**: ${formatEUR(header.salarioBaseCabecera)}`,
    `- **Total Abonos**: ${formatEUR(header.totalAbonos)} | **Total Descuentos**: ${formatEUR(header.totalDescuentos)} | **Líquido**: ${formatEUR(header.liquidoPercibir)}`,
    `- **Base Cot. CC / CP**: ${ssText} | **IRPF**: ${formatPct(header.pctIRPF)}`,
    ``,
    `## Comprobaciones (${report.summary.okCount} OK · ${report.summary.warningCount} avisos · ${report.summary.errorCount} errores)`,
    ``,
  ];

  for (const check of report.checks) {
    const icon =
      check.severity === 'ok'
        ? '[OK]'
        : check.severity === 'warning'
          ? '[AVISO]'
          : check.severity === 'error'
            ? '[ERROR]'
            : '[INFO]';
    lines.push(`- ${icon} **${check.title}**: ${check.detail}`);
    if (check.expected && check.actual) {
      lines.push(`  - Esperado: ${check.expected} | En nómina: ${check.actual}`);
    }
  }

  if (payrollLines.length > 0 && payrollLines.length <= 40) {
    lines.push(``);
    lines.push(`## Desglose de conceptos (sin datos personales)`);
    lines.push(``);
    lines.push(`| Clave | Concepto | Origen | Cantidad | Descuentos | Abonos |`);
    lines.push(`| --- | --- | --- | ---: | ---: | ---: |`);
    for (const l of payrollLines) {
      const clave = l.claveGrupo === 'TECH' ? l.codigo : `${l.claveGrupo} ${l.codigo}`;
      const cant = l.cantidad !== null ? formatNum(l.cantidad, 2) : '—';
      const desc = l.descuento !== null ? formatEUR(l.descuento) : '—';
      const abono = l.abono !== null ? formatEUR(l.abono) : '—';
      lines.push(`| ${clave} | ${l.concepto} | ${l.fechaOrigen} | ${cant} | ${desc} | ${abono} |`);
    }
  }

  lines.push(``);
  lines.push(
    `_Informe generado localmente con AIR Nómina Checker (sin datos personales). Referencia: BOE-A-2025-9799 y BOE-A-2026-23241._`
  );
  return lines.join('\n');
}
