import { useRef, useState } from 'react';
import { PlayCircle, Lock, HelpCircle } from 'lucide-react';
import { VIDEO_GUIDES } from '../data/faq';

interface VideoGuidePlayerProps {
  onOpenFaq?: () => void;
}

export function VideoGuidePlayer({ onOpenFaq }: VideoGuidePlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [currentTime, setCurrentTime] = useState(0);

  const video = VIDEO_GUIDES[0];

  const activeChapterIdx = (() => {
    let idx = 0;
    for (let i = 0; i < video.chapters.length; i++) {
      if (currentTime >= video.chapters[i].time - 0.2) idx = i;
    }
    return idx;
  })();

  const handleJumpTo = (seconds: number) => {
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = seconds;
    void el.play();
  };

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <PlayCircle className="h-4 w-4 text-sky-600 dark:text-sky-400" />
          <h3 className="text-sm font-semibold text-slate-900 uppercase dark:text-slate-200">
            {video.title}
          </h3>
          <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-400">
            {video.duration}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-600/30 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
            <Lock className="h-3 w-3" /> Vídeo local · 0 trackers
          </span>
          {onOpenFaq && (
            <button
              type="button"
              onClick={onOpenFaq}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <HelpCircle className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
              Ver Preguntas Frecuentes
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-950 lg:col-span-3 dark:border-slate-800">
          <video
            ref={videoRef}
            controls
            playsInline
            preload="metadata"
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            className="aspect-video w-full bg-slate-950 object-contain"
          >
            <source src={video.src} type="video/mp4" />
            Tu navegador no soporta vídeo HTML5.
          </video>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-3.5 lg:col-span-2 dark:border-slate-800 dark:bg-slate-900/60">
          <div>
            <p className="mb-2 text-xs font-semibold text-slate-700 uppercase dark:text-slate-300">
              Capítulos (pulsa para saltar)
            </p>
            <div className="space-y-1">
              {video.chapters.map((ch, idx) => {
                const active = idx === activeChapterIdx && currentTime > 0;
                return (
                  <button
                    key={ch.timeText}
                    type="button"
                    onClick={() => handleJumpTo(ch.time)}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                      active
                        ? 'bg-sky-600 font-semibold text-white dark:bg-sky-500 dark:text-slate-950'
                        : 'text-slate-700 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="truncate">{ch.label}</span>
                    <span
                      className={`shrink-0 font-mono text-[11px] ${
                        active ? 'opacity-90' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {ch.timeText}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
