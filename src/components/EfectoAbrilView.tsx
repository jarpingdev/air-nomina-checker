import { useMemo, useState } from 'react';
import { CalendarClock, Info, CheckCircle2, AlertTriangle } from 'lucide-react';
import { TABLA_2025 } from '../data/convenio';
import { simulateEfectoAbril } from '../core/simulator';
import { formatEUR, formatPct, round2 } from '../core/numberUtils';

interface EfectoAbrilViewProps {
  initialNivel?: string;
  initialSalarioBase2026?: number;
  initialIRPF?: number;
}

const NIVELES_ORDERED = ['ING_GP2', '3A', '3B', '4A', '4B', '4C', '4D', '5', '5R', 'VI', 'V.2', 'V.1'];

function estimate2027SBFromNivel(nivel: string): number {
  const lvl = TABLA_2025.niveles[nivel] ?? TABLA_2025.niveles['3A'];
  // Base 2025 * 1.061 (IPC 4.1% + 2% en 2026) * 1.051 (IPC 3.1% + 2% en 2027)
  const sb25 = round2(lvl.minAnual / 14);
  return round2(round2(sb25 * 1.061) * 1.051);
}

export function EfectoAbrilView({
  initialNivel = '3A',
  initialSalarioBase2026,
  initialIRPF = 19,
}: EfectoAbrilViewProps) {
  const [selectedNivel, setSelectedNivel] = useState<string>(
    TABLA_2025.niveles[initialNivel] ? initialNivel : '3A'
  );
  // Si el usuario subió nómina en 2026, proyectamos su SB 2026 (~+1.1% ajuste 2026 y +5.1% 2027)
  const [salarioBase2027, setSalarioBase2027] = useState<number>(() =>
    initialSalarioBase2026 && initialSalarioBase2026 > 0
      ? round2(initialSalarioBase2026 * 1.062)
      : estimate2027SBFromNivel(initialNivel)
  );
  const [ipcEstimado, setIpcEstimado] = useState<number>(2.5);
  const [extra2030Plus, setExtra2030Plus] = useState<number>(0);
  const [cobroPagoUnico, setCobroPagoUnico] = useState<boolean>(true);
  const [pctIRPF, setPctIRPF] = useState<number>(initialIRPF);

  const result = useMemo(
    () =>
      simulateEfectoAbril({
        salarioBase2027,
        ipcEstimado2028Plus: ipcEstimado,
        extra2030PlusPct: extra2030Plus,
        cobroPagoUnico2000: cobroPagoUnico,
        pctIRPF,
        horizonteAnios: 7, // 2028 - 2034
      }),
    [salarioBase2027, ipcEstimado, extra2030Plus, cobroPagoUnico, pctIRPF]
  );

  const handleNivelChange = (nivel: string) => {
    setSelectedNivel(nivel);
    setSalarioBase2027(estimate2027SBFromNivel(nivel));
  };

  return (
    <div className="space-y-6">
      {/* Cabecera explicativa */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-none">
        <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400">
          <CalendarClock className="h-5 w-5" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Calculadora del «Efecto Abril» (2028 en adelante)
          </h2>
        </div>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Según el punto <strong>2.1 del BOE-A-2026-23241</strong>, a partir de <strong>2028</strong>{' '}
          la revisión salarial anual pasa del <strong>1 de enero al 1 de abril</strong> (ciclo
          abril–marzo). Cada año se cobran <strong>3 mensualidades (ene–mar)</strong> con el salario
          del ejercicio anterior, mientras que las <strong>pagas extras no se ven afectadas</strong>.
          Para compensarlo se pagó un <strong>pago único de 2.000 € brutos</strong> en octubre de
          2026.
        </p>

        {/* Controles */}
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Cargar salario orientativo por nivel (2027)
            </label>
            <select
              value={selectedNivel}
              onChange={(e) => handleNivelChange(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {NIVELES_ORDERED.map((k) => (
                <option key={k} value={k}>
                  {TABLA_2025.niveles[k].etiqueta}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Tu Salario Base mensual a fin de 2027 (€)
            </label>
            <input
              type="number"
              step="10"
              min="1000"
              value={salarioBase2027}
              onChange={(e) => setSalarioBase2027(Math.max(0, parseFloat(e.target.value) || 0))}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Editable (útil si estás por encima del mínimo de banda)
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              IPC medio estimado 2028+:{' '}
              <strong className="text-sky-700 dark:text-sky-300">
                {ipcEstimado.toFixed(1)} %
              </strong>
            </label>
            <input
              type="range"
              min="1.5"
              max="4.5"
              step="0.1"
              value={ipcEstimado}
              onChange={(e) => setIpcEstimado(parseFloat(e.target.value))}
              className="mt-2.5 w-full accent-sky-600 dark:accent-sky-400"
            />
            <div className="mt-1 flex justify-between text-[11px] text-slate-500">
              <span>1,5 %</span>
              <span>2,5 % (medio)</span>
              <span>4,5 %</span>
            </div>
          </div>

          <div className="space-y-2.5">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                IRPF aprox. (%) / Extra desde 2030 (%)
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="45"
                  value={pctIRPF}
                  onChange={(e) => setPctIRPF(parseFloat(e.target.value) || 0)}
                  className="w-1/2 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  title="IRPF aproximado (%)"
                />
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="5"
                  value={extra2030Plus}
                  onChange={(e) => setExtra2030Plus(parseFloat(e.target.value) || 0)}
                  className="w-1/2 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  title="Incremento adicional sobre IPC a partir de 2030 (%)"
                />
              </div>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={cobroPagoUnico}
                onChange={(e) => setCobroPagoUnico(e.target.checked)}
                className="rounded border-slate-300 accent-sky-600 dark:border-slate-600 dark:accent-sky-500"
              />
              Cobré los 2.000 € brutos (oct. 2026)
            </label>
          </div>
        </div>
      </div>

      {/* KPIs resumen */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-none">
          <p className="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">
            Coste del trimestre en 2028 (ene–mar)
          </p>
          <p className="mt-2 text-2xl font-bold text-rose-600 dark:text-rose-300">
            −{formatEUR(result.coste2028Bruto)}
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            3 meses cobrando salario 2027 antes de aplicar la subida de 2028 (
            {formatPct(result.rows[0]?.subidaPct)}).
          </p>
        </div>

        <div
          className={`rounded-2xl border p-5 ${
            result.balanceFinAcuerdo2029Bruto >= 0
              ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-500/35 dark:bg-emerald-500/10'
              : 'border-rose-300 bg-rose-50 dark:border-rose-500/35 dark:bg-rose-500/10'
          }`}
        >
          <p
            className={`text-xs font-semibold uppercase ${
              result.balanceFinAcuerdo2029Bruto >= 0
                ? 'text-emerald-800 dark:text-emerald-300'
                : 'text-rose-800 dark:text-rose-300'
            }`}
          >
            Saldo al cierre del acuerdo (fin 2029)
          </p>
          <p
            className={`mt-2 text-2xl font-bold ${
              result.balanceFinAcuerdo2029Bruto >= 0
                ? 'text-emerald-700 dark:text-emerald-300'
                : 'text-rose-700 dark:text-rose-300'
            }`}
          >
            {result.balanceFinAcuerdo2029Bruto >= 0 ? '+' : ''}
            {formatEUR(result.balanceFinAcuerdo2029Bruto)}
          </p>
          <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
            Neto est.:{' '}
            <strong>
              {result.balanceFinAcuerdo2029NetoEst >= 0 ? '+' : ''}
              {formatEUR(result.balanceFinAcuerdo2029NetoEst)}
            </strong>{' '}
            (Pago único {formatEUR(result.pagoUnicoBruto)} − coste 2028–2029{' '}
            {formatEUR(result.costeBienio2028_2029Bruto)})
          </p>
        </div>

        <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-5 dark:border-amber-500/30 dark:bg-amber-500/5">
          <p className="text-xs font-semibold text-amber-800 uppercase dark:text-amber-300">
            Punto de equilibrio (Break-even)
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {!cobroPagoUnico
              ? 'Desde 2028'
              : result.anioEquilibrio
                ? `Año ${result.anioEquilibrio}`
                : 'Más allá de 2034'}
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            {!cobroPagoUnico
              ? 'Sin el pago único de 2.000 € (nuevas incorporaciones), el cambio a abril supone pérdida desde el primer año.'
              : result.anioEquilibrio
                ? `A partir de ${result.anioEquilibrio}, el desfase acumulado de 3 meses/año supera los 2.000 € brutos recibidos.`
                : 'Los 2.000 € brutos cubren el coste acumulado del efecto abril durante más de 7 años.'}
          </p>
        </div>
      </div>

      {/* Tabla año a año */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold tracking-wide text-slate-700 uppercase dark:text-slate-300">
          Proyección año a año: Pago único (2.000 €) vs. Desfase de 3 meses
        </h3>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900/60 dark:shadow-none">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                <th className="px-4 py-3">Año</th>
                <th className="px-4 py-3">Revisión convenio</th>
                <th className="px-4 py-3 text-right">SB Anterior</th>
                <th className="px-4 py-3 text-right">SB Nuevo (abr.)</th>
                <th className="px-4 py-3 text-right">Coste 3 meses</th>
                <th className="px-4 py-3 text-right">Coste acum.</th>
                <th className="px-4 py-3 text-right">Balance bruto</th>
                <th className="px-4 py-3 text-center">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/70">
              {result.rows.map((row) => {
                const positive = row.balanceAcumuladoBruto >= 0;
                return (
                  <tr
                    key={row.anio}
                    className={`hover:bg-slate-50 dark:hover:bg-slate-800/40 ${
                      row.anio === 2029 ? 'bg-sky-50/40 dark:bg-sky-500/5' : ''
                    }`}
                  >
                    <td className="px-4 py-2.5 font-mono font-bold text-slate-900 dark:text-white">
                      {row.anio}
                      {row.anio <= 2029 && (
                        <span className="ml-1.5 rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-semibold text-sky-700 dark:bg-sky-500/20 dark:text-sky-300">
                          Acuerdo
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-slate-600 dark:text-slate-300">
                      {row.etiquetaSubida}{' '}
                      <span className="font-mono text-slate-500">({formatPct(row.subidaPct)})</span>
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-slate-500 dark:text-slate-400">
                      {formatEUR(row.sbAnterior)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono font-medium text-slate-900 dark:text-slate-100">
                      {formatEUR(row.sbNuevo)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-rose-600 dark:text-rose-300">
                      −{formatEUR(row.costeTrimestreBruto)}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-slate-600 dark:text-slate-400">
                      −{formatEUR(row.costeAcumuladoBruto)}
                    </td>
                    <td
                      className={`px-4 py-2.5 text-right font-mono font-semibold ${
                        positive
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : 'text-rose-600 dark:text-rose-300'
                      }`}
                    >
                      {positive ? '+' : ''}
                      {formatEUR(row.balanceAcumuladoBruto)}
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      {positive ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">
                          <CheckCircle2 className="h-3 w-3" /> A favor
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-800 dark:bg-rose-500/15 dark:text-rose-300">
                          <AlertTriangle className="h-3 w-3" /> En contra
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
          <p>
            Cálculo sobre <strong>Salario Base</strong> (3 mensualidades por año, excluyendo las 2
            pagas extras que por el punto 2.1 del BOE reciben la subida completa). Si percibes
            pluses variables importantes (turnos, horas extra, bolsa flexible), el coste trimestral
            será ligeramente mayor en proporción a esos pluses. No incluye el valor financiero del
            dinero (cobrar los 2.000 € por adelantado en 2026).
          </p>
        </div>
      </div>
    </div>
  );
}
