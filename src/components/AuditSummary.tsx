import { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Info,
  Copy,
  Check,
  RotateCcw,
  EyeOff,
  Eye,
} from 'lucide-react';
import type { AuditReport, AuditSeverity } from '../types/payroll';
import { formatEUR, formatPct } from '../core/numberUtils';
import { buildAnonymizedReportText, maskSensitive } from '../core/anonymizer';

interface AuditSummaryProps {
  report: AuditReport;
  onReset: () => void;
  onGoToSimulator: () => void;
}

const SEVERITY_STYLES: Record<
  AuditSeverity,
  { badge: string; border: string; iconColor: string; icon: typeof CheckCircle2; label: string }
> = {
  ok: {
    badge:
      'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
    border:
      'border-emerald-200 bg-emerald-50/70 dark:border-emerald-500/25 dark:bg-emerald-500/5',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    icon: CheckCircle2,
    label: 'OK',
  },
  warning: {
    badge:
      'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
    border: 'border-amber-300 bg-amber-50/80 dark:border-amber-500/35 dark:bg-amber-500/5',
    iconColor: 'text-amber-600 dark:text-amber-400',
    icon: AlertTriangle,
    label: 'Revisar',
  },
  error: {
    badge:
      'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
    border: 'border-rose-300 bg-rose-50/80 dark:border-rose-500/40 dark:bg-rose-500/10',
    iconColor: 'text-rose-600 dark:text-rose-400',
    icon: XCircle,
    label: 'Error',
  },
  info: {
    badge:
      'bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
    border: 'border-slate-200 bg-white dark:border-slate-700/80 dark:bg-slate-900/60',
    iconColor: 'text-sky-600 dark:text-sky-400',
    icon: Info,
    label: 'Info',
  },
};

export function AuditSummary({ report, onReset, onGoToSimulator }: AuditSummaryProps) {
  const { header } = report.payroll;
  const { summary, checks } = report;
  const [copied, setCopied] = useState(false);
  const [hidePersonal, setHidePersonal] = useState(true);

  const handleCopyReport = async () => {
    const text = buildAnonymizedReportText(report);
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Cabecera del documento y acciones */}
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/80 dark:shadow-none">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-sky-100 px-2 py-0.5 text-xs font-semibold text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
              {header.empresa}
            </span>
            {(summary.esPagaExtra || header.esPagaExtra) && (
              <span className="rounded-md bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                Paga Extra
              </span>
            )}
            {header.centroTrabajo && (
              <span className="text-xs text-slate-600 dark:text-slate-400">
                {header.centroTrabajo}
              </span>
            )}
            <span className="text-xs text-slate-400 dark:text-slate-500">
              · {report.payroll.rawPageCount} págs.
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {header.periodoTexto || `Periodo ${header.periodoMes}/${header.periodoAnio}`}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {header.grupoFuncional || '—'} · GP{header.grupoProfesional || '—'} ·{' '}
            <strong className="text-slate-900 dark:text-slate-200">
              Banda {header.banda} / Nivel {header.nivel}
            </strong>
            {header.fechaAlta && ` · Alta ${header.fechaAlta}`}
            {!hidePersonal && header.empleadoNombre && ` · ${header.empleadoNombre}`}
            {!hidePersonal && header.dni && ` (${maskSensitive(header.dni, 4)})`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setHidePersonal((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            {hidePersonal ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            {hidePersonal ? 'Mostrar datos' : 'Ocultar datos'}
          </button>
          <button
            type="button"
            onClick={handleCopyReport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-medium text-sky-700 hover:bg-sky-100 dark:border-sky-500/40 dark:bg-sky-500/15 dark:text-sky-200 dark:hover:bg-sky-500/25"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Informe copiado' : 'Copiar informe anonimizado'}
          </button>
          <button
            type="button"
            onClick={onGoToSimulator}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500"
          >
            Simular 2027 / Cambio banda →
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Otra nómina
          </button>
        </div>
      </div>

      {/* KPIs principales */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-none">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Abonos (Bruto)</p>
          <p className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">
            {formatEUR(header.totalAbonos)}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            SB tabla: {formatEUR(header.salarioBaseCabecera)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-none">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Descuentos</p>
          <p className="mt-1 text-xl font-bold text-rose-600 dark:text-rose-300">
            −{formatEUR(header.totalDescuentos)}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">IRPF: {formatPct(header.pctIRPF)}</p>
        </div>
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10">
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300/90">
            Líquido a percibir
          </p>
          <p className="mt-1 text-xl font-bold text-emerald-700 dark:text-emerald-300">
            {formatEUR(header.liquidoPercibir)}
          </p>
          <p className="mt-0.5 text-xs text-emerald-700/80 dark:text-emerald-300/70">
            {(summary.esPagaExtra || header.esPagaExtra) && header.totalBaseSS === 0
              ? 'Sin S.S. (prorrateada)'
              : `Base S.S.: ${formatEUR(header.totalBaseSS)}`}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-none">
          <p className="text-xs text-slate-500 dark:text-slate-400">Resultado Auditoría</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5 text-xs font-semibold">
            <span className="rounded bg-emerald-100 px-2 py-0.5 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
              {summary.okCount} OK
            </span>
            {summary.warningCount > 0 && (
              <span className="rounded bg-amber-100 px-2 py-0.5 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                {summary.warningCount} avisos
              </span>
            )}
            {summary.errorCount > 0 && (
              <span className="rounded bg-rose-100 px-2 py-0.5 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300">
                {summary.errorCount} errores
              </span>
            )}
          </div>
          {summary.incrementoDetectadoPct !== undefined && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              SB s/2025: +{summary.incrementoDetectadoPct.toFixed(2)} %
            </p>
          )}
        </div>
      </div>

      {/* Lista de comprobaciones */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-semibold tracking-wide text-slate-700 uppercase dark:text-slate-300">
          Comprobaciones automáticas (VII Convenio + BOE-A-2026-23241)
        </h3>
        <div className="grid gap-2.5">
          {checks.map((c) => {
            const st = SEVERITY_STYLES[c.severity];
            const Icon = st.icon;
            return (
              <div key={c.id} className={`rounded-xl border p-4 ${st.border}`}>
                <div className="flex items-start gap-3">
                  <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${st.iconColor}`} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-semibold text-slate-900 dark:text-slate-100">
                        {c.title}
                      </h4>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${st.badge}`}
                      >
                        {st.label}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{c.detail}</p>
                    {(c.expected || c.actual || c.reference) && (
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                        {c.expected && (
                          <span>
                            Esperado:{' '}
                            <strong className="text-slate-900 dark:text-slate-200">
                              {c.expected}
                            </strong>
                          </span>
                        )}
                        {c.actual && (
                          <span>
                            En nómina:{' '}
                            <strong className="text-slate-900 dark:text-slate-200">
                              {c.actual}
                            </strong>
                          </span>
                        )}
                        {c.reference && (
                          <span className="text-sky-700 dark:text-sky-400/90">
                            Ref: {c.reference}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
