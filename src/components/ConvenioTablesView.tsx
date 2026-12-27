import { useState } from 'react';
import { BookOpen, Search } from 'lucide-react';
import { TABLA_2026_PROV } from '../data/convenio';
import { CLAVES_SAP } from '../data/clavesSap';
import { formatEUR } from '../core/numberUtils';

export function ConvenioTablesView() {
  const [claveQuery, setClaveQuery] = useState('');

  const table = TABLA_2026_PROV;
  const clavesList = Object.values(CLAVES_SAP).filter((c) => {
    if (!claveQuery.trim()) return true;
    const q = claveQuery.trim().toLowerCase();
    return `${c.codigo} ${c.titulo} ${c.explicacion} ${c.referenciaConvenio}`
      .toLowerCase()
      .includes(q);
  });

  return (
    <div className="space-y-8">
      {/* Tablas salariales 2026 */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Tablas salariales 2026 — VII Convenio AIR
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {table.fuenteBOE} · {table.nota}
            </p>
          </div>
          <span className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300">
            Vigente 2026 (+5,00 % a cuenta)
          </span>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900/60 dark:shadow-none">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                <th className="px-4 py-3">Banda / Nivel</th>
                <th className="px-4 py-3 text-right">Mín. Mensual</th>
                <th className="px-4 py-3 text-right">Mín. Anual (14p)</th>
                <th className="px-4 py-3 text-right">Máx. Anual</th>
                <th className="px-4 py-3 text-right">H. Extra A</th>
                <th className="px-4 py-3 text-right">H. Extra B</th>
                <th className="px-4 py-3 text-right">Variable</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/70">
              {Object.values(table.niveles).map((n) => (
                <tr key={n.nivel} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-slate-100">
                    {n.etiqueta}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono font-medium text-emerald-700 dark:text-emerald-300">
                    {formatEUR(n.minMensual)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-slate-800 dark:text-slate-200">
                    {formatEUR(n.minAnual)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-slate-500 dark:text-slate-400">
                    {n.maxAnual ? formatEUR(n.maxAnual) : '—'}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-sky-700 dark:text-sky-300">
                    {n.heTipoA ? formatEUR(n.heTipoA) : '—'}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-sky-700 dark:text-sky-300">
                    {n.heTipoB ? formatEUR(n.heTipoB) : '—'}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-xs text-slate-500 dark:text-slate-400">
                    {n.variableTargetPct} %
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pluses 2026 */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ['Plus Doble Turno', `${formatEUR(table.pluses.dobleTurnoHora)}/h`],
            ['Plus Triple Turno', `${formatEUR(table.pluses.tripleTurnoHora)}/h`],
            ['Plus Nocturnidad', `${formatEUR(table.pluses.nocturnidadHora)}/h`],
            ['Plus Fijo Noche', `${formatEUR(table.pluses.fijoNocheHora)}/h`],
            ['Bolsa Flex Laborable', `${formatEUR(table.pluses.bolsaFlexLaborableHora)}/h`],
            ['Bolsa Flex No Lab.', `${formatEUR(table.pluses.bolsaFlexNoLaborableHora)}/h`],
            ['Ayuda Comida Turno', `${formatEUR(table.pluses.ayudaComidaTurnoDia)}/día`],
            [
              'Ayuda Enseñanza',
              `${formatEUR(table.pluses.ayudaEnsenanza3a9)} / ${formatEUR(table.pluses.ayudaEnsenanza10a18)}`,
            ],
            ['Antigüedad / Prev. Soc.', `${formatEUR(table.pluses.antiguedadQuinquenio)}/mes`],
            ['Jornadas Especiales', `${formatEUR(table.pluses.jornadasEspecialesDia)}/día`],
            ['Plus Línea de Vuelo', `${formatEUR(table.pluses.lineaVueloHora)}/h`],
            ['Plus Team Leader', `${formatEUR(table.pluses.teamLeaderMes)}/mes`],
          ].map(([label, val]) => (
            <div
              key={label}
              className="rounded-xl border border-slate-200 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900/50 dark:shadow-none"
            >
              <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
              <p className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                {val}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Diccionario de claves SAP */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Diccionario de claves SAP de AIR ({clavesList.length})
            </h3>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              value={claveQuery}
              onChange={(e) => setClaveQuery(e.target.value)}
              placeholder="Buscar código (ej. 5571, 2193, 2770)..."
              className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {clavesList.map((c) => (
            <div
              key={c.codigo}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900/50 dark:shadow-none"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-sky-700 dark:text-sky-300">
                  {c.codigo}
                </span>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                  {c.categoria}
                </span>
              </div>
              <h4 className="mt-1 font-semibold text-slate-900 dark:text-slate-100">{c.titulo}</h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {c.explicacion}
              </p>
              <p className="mt-2 text-[11px] text-sky-700 dark:text-sky-400/90">
                {c.referenciaConvenio}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
