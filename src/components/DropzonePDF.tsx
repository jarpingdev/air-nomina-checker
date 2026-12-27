import { useRef, useState } from 'react';
import { FileUp, Lock, AlertCircle } from 'lucide-react';

interface DropzonePDFProps {
  onFileSelected: (file: File) => void;
  loading: boolean;
  error: string | null;
}

export function DropzonePDF({ onFileSelected, loading, error }: DropzonePDFProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      return;
    }
    onFileSelected(file);
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={`cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition ${
          dragging
            ? 'border-sky-500 bg-sky-50 dark:border-sky-400 dark:bg-sky-500/10'
            : 'border-slate-300 bg-white hover:border-sky-500 hover:bg-slate-50/80 dark:border-slate-700 dark:bg-slate-900/70 dark:hover:border-sky-500/70 dark:hover:bg-slate-900'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />

        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400">
          <FileUp className="h-7 w-7" />
        </div>

        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          {loading ? 'Analizando nómina PDF en local...' : 'Arrastra aquí tu nómina PDF de AIR'}
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Recibo oficial SAP de AIR Defence &amp; Space, AIR Operations o AIR Helicopters
          España
        </p>

        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-600/30 bg-emerald-50 px-3.5 py-1.5 text-xs font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
          <Lock className="h-3.5 w-3.5" />
          100 % local en tu navegador · Cero envío de datos · Funciona en modo avión
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
          <div>
            <p className="font-semibold">No se pudo leer el PDF</p>
            <p className="mt-0.5 opacity-90">{error}</p>
          </div>
        </div>
      )}
    </div>
  );
}
