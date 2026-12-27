import { useMemo, useState } from 'react';
import { Calculator, TrendingUp } from 'lucide-react';
import { TABLA_2025 } from '../data/convenio';
import { runSimulation, type SimulatorInput } from '../core/simulator';
import { formatEUR, formatPct } from '../core/numberUtils';

interface SimulatorViewProps {
  initialNivel?: string;
  initialIRPF?: number;
}

const NIVELES_ORDERED = ['ING_GP2', '3A', '3B', '4A', '4B', '4C', '4D', '5', '5R', 'VI', 'V.2', 'V.1'];

function getNextNivel(current: string): string {
  const idx = NIVELES_ORDERED.indexOf(current);
  if (idx >= 0 && idx < NIVELES_ORDERED.length - 1) return NIVELES_ORDERED[idx + 1];
  return current;
}

export function SimulatorView({ initialNivel = '3A', initialIRPF = 18.5 }: SimulatorViewProps) {
  const [input, setInput] = useState<SimulatorInput>({
    nivelActual: initialNivel,
    nivelFuturo: getNextNivel(initialNivel),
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
    pctIRPFEstimado: initialIRPF,
    mesesTrabajados2026: 12,
    diasHuelga2026: 0,
    plusesAnualesEst2026: 2000,
  });

  const result = useMemo(() => runSimulation(input), [input]);

  const setNum = (key: keyof SimulatorInput, value: string) => {
    const parsed = parseFloat(value);
    setInput((prev) => ({ ...prev, [key]: Number.isNaN(parsed) ? 0 : parsed }));
  };

  const inputClass =
    'mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900 focus:border-sky-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100';

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-none">
        <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400">
          <Calculator className="h-5 w-5" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Simulador 2026–2027 (Regularización IPC + Cambio de subnivel + Neto mensual)
          </h2>
        </div>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Calcula tu pago único de regularización de 2026 (enero/febrero 2027) y tu nómina mensual
          estimada en 2027 aplicando el acuerdo <span className="font-mono">BOE-A-2026-23241</span>{' '}
          (IPC real + 2 % anual y MEI 2027 del 0,17 %).
        </p>

        {/* Controles principales */}
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Nivel actual (2026)
            </label>
            <select
              value={input.nivelActual}
              onChange={(e) =>
                setInput((p) => ({
                  ...p,
                  nivelActual: e.target.value,
                  nivelFuturo: getNextNivel(e.target.value),
                }))
              }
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
              Nivel futuro (2027 / salto banda)
            </label>
            <select
              value={input.nivelFuturo}
              onChange={(e) => setInput((p) => ({ ...p, nivelFuturo: e.target.value }))}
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
              IPC real dic. 2026 (%):{' '}
              <strong className="text-sky-700 dark:text-sky-300">
                {input.ipcDic2026.toFixed(1)} %
              </strong>
            </label>
            <input
              type="range"
              min="2.0"
              max="5.5"
              step="0.1"
              value={input.ipcDic2026}
              onChange={(e) => setNum('ipcDic2026', e.target.value)}
              className="mt-2 w-full accent-sky-600 dark:accent-sky-400"
            />
            <div className="mt-1 flex gap-1.5 text-[11px]">
              {[
                { l: '3,8 %', v: 3.8 },
                { l: '4,1 % (nov)', v: 4.1 },
                { l: '4,5 % (Funcas)', v: 4.5 },
              ].map((p) => (
                <button
                  key={p.v}
                  type="button"
                  onClick={() => setInput((s) => ({ ...s, ipcDic2026: p.v }))}
                  className="rounded bg-slate-100 px-2 py-0.5 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  {p.l}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              IPC proyectado 2027 (%):{' '}
              <strong className="text-indigo-700 dark:text-indigo-300">
                {input.ipcProy2027.toFixed(1)} %
              </strong>
            </label>
            <input
              type="range"
              min="1.5"
              max="4.5"
              step="0.1"
              value={input.ipcProy2027}
              onChange={(e) => setNum('ipcProy2027', e.target.value)}
              className="mt-2 w-full accent-indigo-600 dark:accent-indigo-400"
            />
            <div className="mt-1 flex gap-1.5 text-[11px]">
              {[
                { l: '2,5 %', v: 2.5 },
                { l: '3,1 % (Funcas)', v: 3.1 },
                { l: '3,7 % (BdE)', v: 3.7 },
              ].map((p) => (
                <button
                  key={p.v}
                  type="button"
                  onClick={() => setInput((s) => ({ ...s, ipcProy2027: p.v }))}
                  className="rounded bg-slate-100 px-2 py-0.5 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  {p.l}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Resultados clave */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-5 dark:border-amber-500/30 dark:bg-amber-500/5">
          <p className="text-xs font-semibold text-amber-800 uppercase dark:text-amber-300">
            1. Pago único atrasos 2026 (ene/feb 2027)
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {formatEUR(result.atraso2026Bruto)}{' '}
            <span className="text-sm font-normal text-slate-500 dark:text-slate-400">brutos</span>
          </p>
          <p className="mt-1 text-sm text-amber-900 dark:text-amber-200/90">
            Neto estimado: <strong>{formatEUR(result.atraso2026NetoEst)}</strong>
          </p>
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
            Desviación vs 3,0 % a cuenta: {result.desviacion2026Pct >= 0 ? '+' : ''}
            {formatPct(result.desviacion2026Pct)} (sobre {input.mesesTrabajados2026} meses y{' '}
            {input.diasHuelga2026} d huelga).
          </p>
        </div>

        <div className="rounded-2xl border border-sky-300 bg-sky-50/70 p-5 dark:border-sky-500/30 dark:bg-sky-500/5">
          <p className="text-xs font-semibold text-sky-800 uppercase dark:text-sky-300">
            2. Salario Base 2027 ({input.nivelFuturo})
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {formatEUR(result.sb2027NivelFuturo)}
            <span className="text-sm font-normal text-slate-500 dark:text-slate-400">/mes</span>
          </p>
          <p className="mt-1 text-sm text-sky-900 dark:text-sky-200/90">
            <strong>{formatEUR(result.anual2027NivelFuturo)}</strong> / año (14 pagas)
          </p>
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
            +{formatEUR(result.subidaMensualVsHoy)}/mes vs hoy ({formatEUR(result.sbActualProv2026)}
            ) · de los cuales +{formatEUR(result.subidaSoloCambioNivel)}/mes son por salto{' '}
            {input.nivelActual}→{input.nivelFuturo}.
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-5 dark:border-emerald-500/35 dark:bg-emerald-500/10">
          <p className="text-xs font-semibold text-emerald-800 uppercase dark:text-emerald-300">
            3. Neto mensual estimado (2027 · {input.nivelFuturo})
          </p>
          <p className="mt-2 text-2xl font-bold text-emerald-700 dark:text-emerald-300">
            {formatEUR(result.nominaMes2027.netoMes)}
            <span className="text-sm font-normal text-emerald-700/70 dark:text-emerald-200/70">
              /mes
            </span>
          </p>
          <p className="mt-1 text-sm text-emerald-900 dark:text-emerald-100/90">
            Bruto mes: <strong>{formatEUR(result.nominaMes2027.brutoMes)}</strong>
          </p>
          <p className="mt-2 text-xs text-emerald-800/80 dark:text-emerald-200/80">
            + 2 Pagas Extras de ~{formatEUR(result.nominaMes2027.pagaExtraNetaEst)} netas · Bonus{' '}
            {result.nominaMes2027.variableTargetPct}% target (~
            {formatEUR(result.nominaMes2027.variableAnualTargetBruto)} brutos)
          </p>
        </div>
      </div>

      {/* Configuración detallada de mes tipo y atrasos */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/60 dark:shadow-none">
          <h3 className="text-sm font-semibold text-slate-800 uppercase dark:text-slate-200">
            Parámetros de tu mes tipo (2027)
          </h3>

          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <label className="text-xs text-slate-600 dark:text-slate-400">Régimen de turno</label>
              <select
                value={input.tipoTurno}
                onChange={(e) =>
                  setInput((p) => ({
                    ...p,
                    tipoTurno: e.target.value as SimulatorInput['tipoTurno'],
                  }))
                }
                className={inputClass}
              >
                <option value="ninguno">Jornada general (sin plus turno)</option>
                <option value="doble">
                  Doble turno ({formatEUR(result.tarifas2027.turnoHora)}/h)
                </option>
                <option value="triple">Triple turno</option>
                <option value="fijo_tarde">Fijo tarde</option>
                <option value="fijo_noche">Fijo noche</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-600 dark:text-slate-400">
                Horas turno / mes
              </label>
              <input
                type="number"
                value={input.horasTurnoMes}
                onChange={(e) => setNum('horasTurnoMes', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="text-xs text-slate-600 dark:text-slate-400">
                Horas nocturnas ({formatEUR(result.tarifas2027.nocturnidadHora)}/h)
              </label>
              <input
                type="number"
                value={input.horasNocturnasMes}
                onChange={(e) => setNum('horasNocturnasMes', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="text-xs text-slate-600 dark:text-slate-400">
                Días ayuda comida ({formatEUR(result.tarifas2027.comidaDia)}/d)
              </label>
              <input
                type="number"
                value={input.diasAyudaComidaMes}
                onChange={(e) => setNum('diasAyudaComidaMes', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="text-xs text-slate-600 dark:text-slate-400">
                Horas Extra Tipo A ({formatEUR(result.tarifas2027.heTipoA)}/h)
              </label>
              <input
                type="number"
                value={input.horasExtraTipoA}
                onChange={(e) => setNum('horasExtraTipoA', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="text-xs text-slate-600 dark:text-slate-400">
                Bolsa Flex DNL ({formatEUR(result.tarifas2027.bolsaFlexDNL)}/h)
              </label>
              <input
                type="number"
                value={input.horasBolsaFlexDNL}
                onChange={(e) => setNum('horasBolsaFlexDNL', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="text-xs text-slate-600 dark:text-slate-400">
                Hijos 3–9 años / 10–18 años
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  type="number"
                  min={0}
                  value={input.hijos3a9}
                  onChange={(e) => setNum('hijos3a9', e.target.value)}
                  className="w-1/2 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  title="Hijos de 3 a 9 años"
                />
                <input
                  type="number"
                  min={0}
                  value={input.hijos10a18}
                  onChange={(e) => setNum('hijos10a18', e.target.value)}
                  className="w-1/2 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  title="Hijos de 10 a 18 años"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-slate-600 dark:text-slate-400">
                IRPF estimado (%)
              </label>
              <input
                type="number"
                step="0.5"
                value={input.pctIRPFEstimado}
                onChange={(e) => setNum('pctIRPFEstimado', e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
            <p className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-400">
              Parámetros para atrasos de 2026 (pago único ene/feb 2027)
            </p>
            <div className="grid grid-cols-3 gap-2 text-sm">
              <div>
                <label className="text-[11px] text-slate-500 dark:text-slate-400">
                  Meses alta 2026
                </label>
                <input
                  type="number"
                  step="0.1"
                  max={12}
                  value={input.mesesTrabajados2026}
                  onChange={(e) => setNum('mesesTrabajados2026', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500 dark:text-slate-400">
                  Días huelga 2026
                </label>
                <input
                  type="number"
                  min={0}
                  value={input.diasHuelga2026}
                  onChange={(e) => setNum('diasHuelga2026', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500 dark:text-slate-400">
                  Pluses 2026 (€)
                </label>
                <input
                  type="number"
                  min={0}
                  value={input.plusesAnualesEst2026}
                  onChange={(e) => setNum('plusesAnualesEst2026', e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Desglose nómina estimada 2027 */}
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/60 dark:shadow-none">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-sm font-semibold text-slate-800 uppercase dark:text-slate-200">
              Desglose nómina simulada 2027 ({input.nivelFuturo})
            </h3>
          </div>

          <dl className="divide-y divide-slate-200/80 text-sm dark:divide-slate-800/80">
            <div className="flex justify-between py-2">
              <dt className="text-slate-600 dark:text-slate-400">
                Salario Base ({input.nivelFuturo})
              </dt>
              <dd className="font-mono text-slate-900 dark:text-slate-100">
                {formatEUR(result.nominaMes2027.salarioBase)}
              </dd>
            </div>
            <div className="flex justify-between py-2">
              <dt className="text-slate-600 dark:text-slate-400">
                Pluses habituales (turno, noct., comida, ens.)
              </dt>
              <dd className="font-mono text-emerald-700 dark:text-emerald-300">
                +{formatEUR(result.nominaMes2027.plusesHabituales)}
              </dd>
            </div>
            {result.nominaMes2027.extrasYBolsa > 0 && (
              <div className="flex justify-between py-2">
                <dt className="text-slate-600 dark:text-slate-400">Horas Extra + Bolsa Flexible</dt>
                <dd className="font-mono text-emerald-700 dark:text-emerald-300">
                  +{formatEUR(result.nominaMes2027.extrasYBolsa)}
                </dd>
              </div>
            )}
            <div className="flex justify-between py-2">
              <dt className="text-slate-600 dark:text-slate-400">Ajuste Seguro de Vida (DA 1ª)</dt>
              <dd className="font-mono text-amber-700 dark:text-amber-300">
                {formatEUR(result.nominaMes2027.ajusteSeguroVida)}
              </dd>
            </div>
            <div className="flex justify-between py-2 font-semibold">
              <dt className="text-slate-900 dark:text-white">TOTAL BRUTO MES</dt>
              <dd className="font-mono text-slate-900 dark:text-white">
                {formatEUR(result.nominaMes2027.brutoMes)}
              </dd>
            </div>
            <div className="flex justify-between py-2">
              <dt className="text-slate-600 dark:text-slate-400">
                Seguridad Social trabajador (6,52 % + 4,7 % HE)
              </dt>
              <dd className="font-mono text-rose-600 dark:text-rose-300">
                −{formatEUR(result.nominaMes2027.cuotaSS)}
              </dd>
            </div>
            <div className="flex justify-between py-2">
              <dt className="text-slate-600 dark:text-slate-400">
                Plan de Pensiones empleado (0,4 %) · Empresa aporta +
                {formatEUR(result.nominaMes2027.planPensionesEmpresa)}
              </dt>
              <dd className="font-mono text-rose-600 dark:text-rose-300">
                −{formatEUR(result.nominaMes2027.planPensionesEmpleado)}
              </dd>
            </div>
            <div className="flex justify-between py-2">
              <dt className="text-slate-600 dark:text-slate-400">
                IRPF estimado ({formatPct(input.pctIRPFEstimado)})
              </dt>
              <dd className="font-mono text-rose-600 dark:text-rose-300">
                −{formatEUR(result.nominaMes2027.retencionIRPF)}
              </dd>
            </div>
            <div className="flex justify-between pt-3 text-base font-bold">
              <dt className="text-emerald-700 dark:text-emerald-300">LÍQUIDO ESTIMADO EN CUENTA</dt>
              <dd className="font-mono text-emerald-700 dark:text-emerald-300">
                {formatEUR(result.nominaMes2027.netoMes)}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
