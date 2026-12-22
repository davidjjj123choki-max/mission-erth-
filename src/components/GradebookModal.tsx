import { useState } from 'react';
import { BookOpen, ArrowRight, Award, RotateCcw, X, Layers } from 'lucide-react';
import { GRADE_LEVELS, calculateAverageGrade, getGradeForMission, getGradeLabel } from '../game/rules';
import type { GradeLevel, LessonGrade, MissionData, MissionId } from '../game/types';

interface GradebookModalProps {
  mode?: 'summary' | 'overview';
  lessonGrade?: LessonGrade | null;
  average: { avg: number; label: string; color: string; count: number };
  missions?: MissionData[];
  gradebook?: Partial<Record<MissionId, LessonGrade>>;
  hasNextLesson?: boolean;
  onNextLesson?: () => void;
  onReplayLesson?: () => void;
  onOpenGradebookMenu?: () => void;
  onSelectMission?: (id: MissionId) => void;
  onClose?: () => void;
}

export function GradebookModal({
  mode = 'summary',
  lessonGrade,
  average,
  missions = [],
  gradebook = {},
  hasNextLesson = false,
  onNextLesson,
  onReplayLesson,
  onOpenGradebookMenu,
  onSelectMission,
  onClose,
}: GradebookModalProps) {
  const [viewMode, setViewMode] = useState<'summary' | 'overview'>(
    mode === 'overview' || !lessonGrade ? 'overview' : 'summary'
  );
  const [gradeFilter, setGradeFilter] = useState<'all' | GradeLevel>('all');

  if (viewMode === 'overview') {
    const visibleGrades: GradeLevel[] =
      gradeFilter === 'all' ? [...GRADE_LEVELS] : [gradeFilter];

    return (
      <div
        data-testid="gradebook-overview-modal"
        className="fixed inset-0 z-40 flex items-center justify-center p-4"
        style={{ backgroundColor: 'rgba(3, 10, 20, 0.86)' }}
        role="dialog"
        aria-modal="true"
        aria-label="Електронен бележник"
      >
        <div
          className="visor-scroll flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-cyan-400/35 shadow-2xl backdrop-blur-md"
          style={{ backgroundColor: 'rgba(6, 18, 34, 0.97)' }}
        >
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/45 bg-amber-500/15">
                <BookOpen className="h-5 w-5 text-amber-300" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-xl font-extrabold text-white">
                  Електронен бележник · 8–10 клас
                </h2>
                <p className="text-xs text-slate-300">
                  Оценени уроци: {average.count} / {missions.length || 46} · Общ успех:{' '}
                  <span className="font-bold" style={{ color: average.color }}>
                    {average.count > 0 ? `${average.avg.toFixed(2)} (${average.label})` : '—'}
                  </span>
                </p>
              </div>
            </div>

            <button
              type="button"
              data-testid="gradebook-close-btn"
              onClick={() => {
                if (onClose) onClose();
                else if (lessonGrade) setViewMode('summary');
              }}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-400/30 bg-slate-900/70 px-4 py-2 text-sm font-bold text-slate-100 transition-colors hover:border-cyan-300 hover:text-white"
            >
              <X className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              <span>{mode === 'summary' && lessonGrade ? 'Назад' : 'Затвори'}</span>
            </button>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-slate-950/45 px-6 py-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setGradeFilter('all')}
                className={`cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  gradeFilter === 'all'
                    ? 'border-cyan-300 bg-cyan-500 text-slate-950'
                    : 'border-white/15 bg-slate-900/70 text-slate-200 hover:border-cyan-300/60'
                }`}
              >
                Всички класове
              </button>
              {GRADE_LEVELS.map((g) => (
                <button
                  key={g}
                  type="button"
                  data-testid={`gradebook-filter-${g}`}
                  onClick={() => setGradeFilter(g)}
                  className={`cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    gradeFilter === g
                      ? 'border-cyan-300 bg-cyan-500 text-slate-950'
                      : 'border-white/15 bg-slate-900/70 text-slate-200 hover:border-cyan-300/60'
                  }`}
                >
                  {getGradeLabel(g)}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
              <Award className="h-4 w-4" aria-hidden="true" />
              <span>
                {average.count > 0 ? `Среден успех: ${average.avg.toFixed(2)}` : 'Няма вписани оценки'}
              </span>
            </div>
          </div>

          {/* Grouped Grade Tables (8. клас, 9. клас, 10. клас) */}
          <div className="visor-scroll flex-1 space-y-5 overflow-y-auto px-6 py-5">
            {visibleGrades.map((g) => {
              const groupMissions = missions.filter(
                (m) => (m.grade ?? getGradeForMission(m.id)) === g
              );
              const subBook: Partial<Record<MissionId, LessonGrade>> = {};
              for (const m of groupMissions) {
                if (gradebook[m.id]) subBook[m.id] = gradebook[m.id];
              }
              const subAvg = calculateAverageGrade(subBook);

              return (
                <section
                  key={g}
                  data-testid={`gradebook-section-${g}`}
                  className="overflow-hidden rounded-xl border border-cyan-400/20 bg-slate-900/50"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-slate-950/60 px-4 py-2.5">
                    <div className="flex items-center gap-2 text-sm font-extrabold text-cyan-200">
                      <Layers className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                      <span>{getGradeLabel(g)}</span>
                      <span className="text-xs font-semibold text-slate-400">
                        ({subAvg.count} / {groupMissions.length} оценени)
                      </span>
                    </div>
                    <span
                      className="font-mono-tabular rounded-md px-2.5 py-0.5 text-xs font-extrabold"
                      style={{
                        color: subAvg.count > 0 ? '#020617' : '#94a3b8',
                        backgroundColor: subAvg.count > 0 ? subAvg.color : 'rgba(30,41,59,0.8)',
                      }}
                    >
                      {subAvg.count > 0 ? `${subAvg.avg.toFixed(2)} · ${subAvg.label}` : 'Без оценки'}
                    </span>
                  </div>

                  <table className="w-full text-left text-xs">
                    <tbody className="divide-y divide-white/10">
                      {groupMissions.map((m) => {
                        const entry = gradebook[m.id];
                        return (
                          <tr key={m.id} className="hover:bg-slate-800/40">
                            <td className="px-4 py-2 font-medium text-slate-100">
                              {onSelectMission ? (
                                <button
                                  type="button"
                                  onClick={() => onSelectMission(m.id)}
                                  className="cursor-pointer text-left hover:text-cyan-300 hover:underline"
                                >
                                  {m.shortTitle}
                                </button>
                              ) : (
                                m.shortTitle
                              )}
                            </td>
                            <td className="px-3 py-2 text-center font-mono-tabular text-slate-300">
                              {entry ? `${entry.correct}/${entry.total} (${entry.accuracyPct}%)` : '—'}
                            </td>
                            <td className="px-4 py-2 text-right">
                              {entry ? (
                                <span
                                  className="inline-block rounded-md px-2.5 py-0.5 font-bold text-slate-950"
                                  style={{ backgroundColor: entry.color }}
                                >
                                  {entry.gradeLabel}
                                </span>
                              ) : (
                                <span className="text-slate-400">Неоценен</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </section>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Summary mode right after finishing Step 10/10
  if (!lessonGrade) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(3, 10, 20, 0.84)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Ученически бележник"
    >
      <div
        className="w-full max-w-md rounded-2xl border-2 p-6 shadow-2xl backdrop-blur-md md:p-7"
        style={{
          backgroundColor: 'rgba(6, 18, 34, 0.97)',
          borderColor: `${lessonGrade.color}88`,
        }}
      >
        <div className="flex items-center justify-center gap-2 text-xs font-extrabold tracking-[0.16em] text-cyan-300 uppercase">
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          Ученически бележник
        </div>

        <h2 className="font-display mt-2 text-center text-xl font-extrabold text-white">
          {lessonGrade.shortTitle}
        </h2>

        {/* Official Bulgarian Grade Stamp */}
        <div className="mt-5 flex flex-col items-center">
          <div
            className="flex h-28 w-28 flex-col items-center justify-center rounded-full border-4 shadow-xl"
            style={{
              borderColor: lessonGrade.color,
              backgroundColor: `${lessonGrade.color}1e`,
            }}
          >
            <span
              className="font-mono-tabular text-5xl font-black leading-none"
              style={{ color: lessonGrade.color }}
              data-testid="lesson-grade-value"
            >
              {lessonGrade.grade}
            </span>
          </div>
          <div
            className="mt-3 text-xl font-extrabold"
            style={{ color: lessonGrade.color }}
          >
            {lessonGrade.gradeLabel}
          </div>
          <div className="mt-1 text-sm font-semibold text-slate-200">
            Резултат: {lessonGrade.correct} / {lessonGrade.total} ({lessonGrade.accuracyPct}%)
          </div>
        </div>

        {/* Running average */}
        <div className="mt-5 flex items-center justify-between rounded-xl border border-white/10 bg-slate-900/65 px-4 py-3 text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <Award className="h-4 w-4 text-amber-300" aria-hidden="true" />
            <span>Среден успех ({average.count} урока):</span>
          </div>
          <span className="font-mono-tabular text-sm font-bold" style={{ color: average.color }}>
            {average.avg.toFixed(2)} ({average.label})
          </span>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            data-testid="next-lesson-btn"
            onClick={onNextLesson}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-extrabold text-slate-950 transition-colors hover:bg-cyan-400"
          >
            <span>{hasNextLesson ? 'Следващ урок' : 'Към дипломата'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onReplayLesson}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/20 px-4 py-2.5 text-xs font-bold text-slate-200 transition-colors hover:border-cyan-400/50 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Повтори урока
            </button>
            <button
              type="button"
              data-testid="summary-gradebook-btn"
              onClick={() => {
                if (missions.length > 0) setViewMode('overview');
                else onOpenGradebookMenu?.();
              }}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-amber-400/45 px-4 py-2.5 text-xs font-bold text-amber-200 transition-colors hover:border-amber-300 hover:bg-amber-500/20"
            >
              <BookOpen className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              <span>Бележник</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
