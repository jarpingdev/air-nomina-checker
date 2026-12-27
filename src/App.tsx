import { useState } from 'react';
import {
  ShieldCheck,
  FileSearch,
  Calculator,
  CalendarClock,
  BookOpen,
  Sun,
  Moon,
  Monitor,
  HelpCircle,
} from 'lucide-react';
import type { AuditReport } from './types/payroll';
import { parsePayrollPdf } from './core/pdfParser';
import { auditPayroll } from './core/auditor';
import { normalizeNivel } from './data/convenio';
import { useTheme } from './hooks/useTheme';
import { DropzonePDF } from './components/DropzonePDF';
import { AuditSummary } from './components/AuditSummary';
import { PayrollTable } from './components/PayrollTable';
import { SimulatorView } from './components/SimulatorView';
import { EfectoAbrilView } from './components/EfectoAbrilView';
import { ConvenioTablesView } from './components/ConvenioTablesView';
import { HelpModal } from './components/HelpModal';
import { VideoGuidePlayer } from './components/VideoGuidePlayer';

type TabId = 'auditor' | 'simulador' | 'abril' | 'convenio';

export default function App() {
  const [tab, setTab] = useState<TabId>('auditor');
  const [report, setReport] = useState<AuditReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const { preference, cycleTheme } = useTheme();

  const handleFile = async (file: File) => {
    setLoading(true);
    setError(null);
    try {
      const parsed = await parsePayrollPdf(file);
      const audit = auditPayroll(parsed);
      setReport(audit);
      setTab('auditor');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error inesperado leyendo el PDF.');
    } finally {
      setLoading(false);
    }
  };

  const detectedNivel = report
    ? normalizeNivel(report.payroll.header.nivel, report.payroll.header.banda)
    : '3A';

  const ThemeIcon = preference === 'light' ? Sun : preference === 'dark' ? Moon : Monitor;
  const themeLabel =
    preference === 'light' ? 'Claro' : preference === 'dark' ? 'Oscuro' : 'Sistema';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      {/* Navbar */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800/80 dark:bg-slate-950/90">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                AIR Nómina Checker
              </h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                VII Convenio España · BOE-A-2025-9799 + BOE-A-2026-23241
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <nav className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-100/90 p-1 dark:border-slate-800 dark:bg-slate-900/90">
              {[
                { id: 'auditor' as TabId, label: 'Auditor Nómina', icon: FileSearch },
                { id: 'simulador' as TabId, label: 'Simulador 2027', icon: Calculator },
                { id: 'abril' as TabId, label: 'Efecto Abril', icon: CalendarClock },
                { id: 'convenio' as TabId, label: 'Tablas y Claves', icon: BookOpen },
              ].map((t) => {
                const Icon = t.icon;
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-sky-600 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
                        : 'text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {t.label}
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              title="Ayuda, videoguía y preguntas frecuentes"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <HelpCircle className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
              <span className="hidden sm:inline">Ayuda</span>
            </button>

            <button
              type="button"
              onClick={cycleTheme}
              title={`Tema: ${themeLabel} (pulsa para cambiar entre Sistema / Claro / Oscuro)`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ThemeIcon className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
              <span className="hidden sm:inline">{themeLabel}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto max-w-6xl px-4 py-8">
        {tab === 'auditor' && (
          <div className="space-y-8">
            {!report ? (
              <>
                <DropzonePDF onFileSelected={handleFile} loading={loading} error={error} />
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-none">
                  <VideoGuidePlayer onOpenFaq={() => setHelpOpen(true)} />
                </div>
              </>
            ) : (
              <>
                <AuditSummary
                  report={report}
                  onReset={() => setReport(null)}
                  onGoToSimulator={() => setTab('simulador')}
                />
                <PayrollTable report={report} />
              </>
            )}
          </div>
        )}

        {tab === 'simulador' && (
          <SimulatorView
            initialNivel={detectedNivel}
            initialIRPF={
              report?.payroll.header.pctIRPF ? Math.max(report.payroll.header.pctIRPF, 18) : 18.5
            }
          />
        )}

        {tab === 'abril' && (
          <EfectoAbrilView
            initialNivel={detectedNivel}
            initialSalarioBase2026={report?.payroll.header.salarioBaseCabecera}
            initialIRPF={
              report?.payroll.header.pctIRPF ? Math.max(report.payroll.header.pctIRPF, 18) : 19
            }
          />
        )}

        {tab === 'convenio' && <ConvenioTablesView />}
      </main>

      {/* Modal Ayuda / FAQ / Vídeo */}
      <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />

      {/* Footer transparencia */}
      <footer className="mt-12 border-t border-slate-200 py-6 text-center text-xs text-slate-500 dark:border-slate-900">
        <div className="mx-auto max-w-6xl space-y-1 px-4">
          <p>
            Procesamiento <strong>100 % local en tu navegador</strong> (CSP estricta sin envío de
            datos). Ningún PDF ni importe sale de tu dispositivo.
          </p>
          <p>
            Herramienta comunitaria no oficial con carácter orientativo basada en BOE-A-2025-9799 y
            BOE-A-2026-23241. No sustituye a RR. HH. ni a la representación sindical.
          </p>
        </div>
      </footer>
    </div>
  );
}
