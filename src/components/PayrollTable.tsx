import { Fragment, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Search,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Info,
} from 'lucide-react';
import type { AuditReport, PayrollLine } from '../types/payroll';
import { formatEUR, formatNum } from '../core/numberUtils';

interface PayrollTableProps {
  report: AuditReport;
}

type FilterMode = 'all' | 'abonos' | 'descuentos' | 'solo_ss' | 'atrasos' | 'alertas';

export function PayrollTable({ report }: PayrollTableProps) {
  const { header, lines } = report.payroll;
  const periodoMMYYYY = `${String(header.periodoMes).padStart(2, '0')}/${header.periodoAnio}`;

  const [filter, setFilter] = useState<FilterMode>('all');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [hideTech, setHideTech] = useState(true);

  const filtered = useMemo(() => {
    return lines.filter((line: PayrollLine) => {
      if (hideTech && line.claveGrupo === 'TECH') return false;

      const exp = report.lineExplanations[line.id];
      if (filter === 'abonos' && line.abono === null) return false;
      if (filter === 'descuentos' && line.descuento === null) return false;
      if (filter === 'solo_ss' && line.claveGrupo !== 'D') return false;
      if (filter === 'atrasos' && line.fechaOrigen === periodoMMYYYY) return false;
      if (filter === 'alertas' && exp?.severity !== 'warning' && exp?.severity !== 'error') {
        return false;
      }

      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hay =
          `${line.claveGrupo} ${line.codigo} ${line.concepto} ${line.fechaOrigen} ${exp?.titulo ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [lines, filter, query, hideTech, periodoMMYYYY, report.lineExplanations]);

  const filterButtons: { id: FilterMode; label: string }[] = [
    { id: 'all', label: 'Todos' },
    { id: 'abonos', label: 'Abonos' },
    { id: 'descuentos', label: 'Descuentos' },
    { id: 'solo_ss', label: 'Solo Base S.S. (D)' },
    { id: 'atrasos', label: 'Atrasos / otros meses' },
    { id: 'alertas', label: 'Alertas' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-sm font-semibold tracking-wide text-slate-700 uppercase dark:text-slate-300">
          Desglose y explicador de conceptos ({filtered.length} líneas)
        </h3>
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
          <input
            type="checkbox"
            checked={hideTech}
            onChange={(e) => setHideTech(e.target.checked)}
            className="rounded border-slate-300 bg-white accent-sky-600 dark:border-slate-600 dark:bg-slate-800 dark:accent-sky-500"
          />
          Ocultar líneas técnicas informativas (`/342`, `/343`, `/399`)
        </label>
      </div>

      {/* Filtros + búsqueda */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {filterButtons.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setFilter(b.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                filter === b.id
                  ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-slate-950'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar clave, concepto, mes..."
            className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>
      </div>

      {/* Tabla */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900/60 dark:shadow-none">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-400">
              <th className="w-8 px-3 py-3" />
              <th className="px-3 py-3">Clave</th>
              <th className="px-3 py-3">Concepto</th>
              <th className="px-3 py-3">Origen</th>
              <th className="px-3 py-3 text-right">Cant. / %</th>
              <th className="px-3 py-3 text-right">Descuentos</th>
              <th className="px-3 py-3 text-right">Abonos</th>
              <th className="px-3 py-3 text-right">Base S.S.</th>
              <th className="px-3 py-3 text-center">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/70">
            {filtered.map((line) => {
              const exp = report.lineExplanations[line.id];
              const isOpen = expandedId === line.id;
              const sev = exp?.severity ?? 'ok';

              const StatusIcon =
                sev === 'error'
                  ? XCircle
                  : sev === 'warning'
                    ? AlertTriangle
                    : sev === 'info'
                      ? Info
                      : CheckCircle2;

              const statusColor =
                sev === 'error'
                  ? 'text-rose-600 dark:text-rose-400'
                  : sev === 'warning'
                    ? 'text-amber-600 dark:text-amber-400'
                    : sev === 'info'
                      ? 'text-sky-600 dark:text-sky-400'
                      : 'text-emerald-600 dark:text-emerald-400';

              return (
                <Fragment key={line.id}>
                  <tr
                    onClick={() => setExpandedId(isOpen ? null : line.id)}
                    className="cursor-pointer transition hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    <td className="px-3 py-2.5 text-slate-400 dark:text-slate-500">
                      {isOpen ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 font-mono text-xs font-medium text-sky-700 dark:text-sky-300">
                      {line.claveGrupo !== 'TECH' ? `${line.claveGrupo} ` : ''}
                      {line.codigo}
                    </td>
                    <td className="px-3 py-2.5 font-medium text-slate-900 dark:text-slate-200">
                      {line.concepto}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                      {line.fechaOrigen || '—'}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono text-xs text-slate-700 dark:text-slate-300">
                      {line.cantidad !== null ? formatNum(line.cantidad, 2) : '—'}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono text-xs text-rose-600 dark:text-rose-300">
                      {line.descuento !== null ? formatEUR(line.descuento) : '—'}
                    </td>
                    <td
                      className={`whitespace-nowrap px-3 py-2.5 text-right font-mono text-xs ${
                        (line.abono ?? 0) < 0
                          ? 'text-amber-700 dark:text-amber-300'
                          : 'text-emerald-700 dark:text-emerald-300'
                      }`}
                    >
                      {line.abono !== null ? formatEUR(line.abono) : '—'}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono text-xs text-slate-500 dark:text-slate-400">
                      {line.incideSS !== null ? formatEUR(line.incideSS) : '—'}
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <StatusIcon className={`mx-auto h-4 w-4 ${statusColor}`} />
                    </td>
                  </tr>

                  {isOpen && exp && (
                    <tr className="bg-slate-50/90 dark:bg-slate-950/70">
                      <td colSpan={9} className="px-6 py-4">
                        <div className="space-y-2 text-sm">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-slate-900 dark:text-white">
                              {exp.titulo}
                            </span>
                            <span className="rounded bg-slate-200 px-2 py-0.5 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                              {exp.categoria}
                            </span>
                            <span className="text-xs text-sky-700 dark:text-sky-400">
                              {exp.referenciaConvenio}
                            </span>
                          </div>
                          <p className="text-slate-700 dark:text-slate-300">{exp.explicacion}</p>
                          {exp.notaVerificacion && (
                            <p className={`text-xs font-medium ${statusColor}`}>
                              Verificación: {exp.notaVerificacion}
                            </p>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}

            {filtered.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-sm text-slate-500">
                  No hay líneas que coincidan con el filtro actual.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-500">
        Pulsa en cualquier fila para ver qué significa esa clave SAP y el artículo del VII Convenio
        aplicable.
      </p>
    </div>
  );
}
