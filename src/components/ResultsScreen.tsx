import { Award, RotateCcw, BookOpen } from 'lucide-react';
import type { RubricBreakdownItem } from '../game/types';

interface ResultsScreenProps {
  items: RubricBreakdownItem[];
  total: number;
  maxTotal: number;
  completedCount: number;
  totalLessons: number;
  averageGrade: { avg: number; label: string; color: string; count: number };
  failed: boolean;
  onPlayAgain: () => void;
  onOpenGradebook: () => void;
}

export function ResultsScreen({
  items,
  total,
  maxTotal,
  completedCount,
  totalLessons,
  averageGrade,
  failed,
  onPlayAgain,
  onOpenGradebook,
}: ResultsScreenProps) {
  const gradeLabel =
    averageGrade.count > 0
      ? `${averageGrade.label} (${averageGrade.avg.toFixed(2)})`
      : total >= 90
      ? 'Отличен 6 (6.00)'
      : total >= 75
      ? 'Много добър 5 (5.00)'
      : total >= 55
      ? 'Добър 4 (4.00)'
      : total >= 40
      ? 'Среден 3 (3.00)'
      : 'Слаб 2 (2.00)';

  const numericScore =
    averageGrade.count > 0
      ? averageGrade.avg.toFixed(2)
      : total >= 90
      ? '6.00'
      : total >= 75
      ? '5.00'
      : total >= 55
      ? '4.00'
      : total >= 40
      ? '3.00'
      : '2.00';

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(4, 12, 24, 0.8)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Официална Диплома"
    >
      <div
        className="w-full max-w-2xl rounded-3xl border-2 border-amber-300/70 p-6 shadow-2xl md:p-8"
        style={{ backgroundColor: 'rgba(10, 22, 38, 0.97)' }}
      >
        {/* Official Diploma Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-amber-300/35 pb-5">
          <div>
            <div className="text-xs font-extrabold tracking-[0.18em] text-amber-300">
              ОФИЦИАЛНА ДИПЛОМА · 8–10 КЛАС
            </div>
            <h2 className="font-display mt-1 text-2xl font-extrabold text-white md:text-3xl">
              {failed ? 'Опитай отново!' : 'ПАЗИТЕЛ НА БЪЛГАРИЯ И ЗЕМЯТА'}
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              {failed
                ? 'Финалната мисия не беше завършена навреме.'
                : `Успешно премината поредица по география (${completedCount} / ${totalLessons} урока)`}
            </p>
          </div>
          {/* Gold Seal */}
          <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-full border-4 border-amber-300 bg-amber-500/20 shadow-[0_0_28px_rgba(251,191,36,0.45)]">
            <Award className="h-7 w-7 text-amber-300" aria-hidden="true" />
            <span className="font-mono-tabular mt-0.5 text-xl font-black text-amber-200">
              {numericScore}
            </span>
          </div>
        </div>

        {/* Summary row */}
        <div className="mt-5 flex flex-wrap items-baseline justify-between gap-3 border-b border-white/15 pb-4">
          <div>
            <div className="text-xs font-semibold tracking-wider text-sky-300">
              ОБЩ УСПЕХ В ДИПЛОМАТА (2.00 – 6.00)
            </div>
            <div className="mt-1 text-xl font-extrabold" style={{ color: averageGrade.color }}>
              {gradeLabel}
            </div>
          </div>
          <div className="font-mono-tabular text-3xl font-extrabold text-amber-300">
            {total} / {maxTotal} т.
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {items.map((item) => {
            const pct = item.max > 0 ? Math.round((item.earned / item.max) * 100) : 0;
            return (
              <div key={item.id}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-100">{item.label}</span>
                  <span className="font-mono-tabular font-bold text-sky-300">
                    {item.earned} / {item.max} т.
                  </span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-sky-400 transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-7 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            data-testid="diploma-gradebook-btn"
            onClick={onOpenGradebook}
            className="flex cursor-pointer items-center gap-2 rounded-xl border border-amber-400/45 px-5 py-3 text-sm font-bold text-amber-200 transition-colors hover:bg-amber-500/20"
          >
            <BookOpen className="h-4 w-4 text-amber-300" aria-hidden="true" />
            <span>Бележник</span>
          </button>
          <button
            type="button"
            data-start="true"
            onClick={onPlayAgain}
            className="flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl bg-sky-500 px-6 py-3 text-sm font-extrabold text-slate-950 transition-colors hover:bg-sky-400"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Играй отново
          </button>
        </div>
      </div>
    </div>
  );
}
