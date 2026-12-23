import { useState } from 'react';
import { Play, RotateCcw, Home, GraduationCap, BookOpen, Award, Menu, Glasses } from 'lucide-react';
import {
  GRADE_LEVELS,
  calculateAverageGrade,
  getGradeForEpisode,
  getGradeLabel,
  groupMissionsByEpisode,
} from '../game/rules';
import type {
  EpisodeData,
  GradeLevel,
  LessonGrade,
  MissionData,
  MissionId,
  StereoMode,
} from '../game/types';

interface PauseMenuProps {
  episodes: EpisodeData[];
  missions: MissionData[];
  activeMissionId: MissionId;
  completedMissions: MissionId[];
  gradebook: Partial<Record<MissionId, LessonGrade>>;
  initialTab?: 'missions' | 'gradebook';
  stereoMode: StereoMode;
  stereoDepth: number;
  onChangeStereoMode: (mode: StereoMode) => void;
  onChangeStereoDepth: (depth: number) => void;
  onResume: () => void;
  onRestart: () => void;
  onTitle: () => void;
  onSelectMission: (id: MissionId) => void;
}

export function PauseMenu({
  episodes,
  missions,
  activeMissionId,
  completedMissions,
  gradebook,
  initialTab = 'missions',
  stereoMode,
  stereoDepth,
  onChangeStereoMode,
  onChangeStereoDepth,
  onResume,
  onRestart,
  onTitle,
  onSelectMission,
}: PauseMenuProps) {
  const [tab, setTab] = useState<'missions' | 'gradebook'>(initialTab);
  const [gradeFilter, setGradeFilter] = useState<'all' | GradeLevel>('all');
  const grouped = groupMissionsByEpisode(missions);
  const avg = calculateAverageGrade(gradebook);

  const visibleEpisodes = episodes.filter((ep) => {
    if (gradeFilter === 'all') return true;
    const g = ep.grade ?? getGradeForEpisode(ep.id);
    return g === gradeFilter;
  });

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(4, 12, 24, 0.84)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Меню и Електронен бележник"
    >
      <div
        className="visor-scroll flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-sky-400/35 shadow-2xl"
        style={{ backgroundColor: 'rgba(8, 22, 38, 0.97)' }}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
          <div>
            <h2 className="font-display flex items-center gap-2.5 text-2xl font-bold text-white">
              <Menu className="h-5 w-5 text-cyan-300" aria-hidden="true" />
              <span>МЕНЮ / КЛАСОВЕ (8–10 клас)</span>
            </h2>
            <p className="mt-0.5 text-xs text-slate-300">
              Завършени уроци: {completedMissions.length} / {missions.length} · Среден успех:{' '}
              <span className="font-bold" style={{ color: avg.color }}>
                {avg.count > 0 ? `${avg.avg.toFixed(2)} (${avg.label})` : 'Няма оценки'}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onResume}
            className="flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition-colors hover:bg-sky-400"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            Продължи
          </button>
        </div>

        {/* Two Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-white/10 bg-slate-950/40 px-6 py-3">
          <button
            type="button"
            data-testid="tab-missions"
            onClick={() => setTab('missions')}
            className={`flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-xs font-bold transition-colors md:text-sm ${
              tab === 'missions'
                ? 'border-sky-400 bg-sky-500/20 text-white'
                : 'border-white/10 bg-slate-900/60 text-slate-300 hover:border-sky-400/50 hover:text-white'
            }`}
          >
            <GraduationCap className="h-4 w-4" aria-hidden="true" />
            Избор на урок (46)
          </button>
          <button
            type="button"
            data-testid="tab-gradebook"
            onClick={() => setTab('gradebook')}
            className={`flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-xs font-bold transition-colors md:text-sm ${
              tab === 'gradebook'
                ? 'border-amber-400 bg-amber-500/20 text-amber-100'
                : 'border-white/10 bg-slate-900/60 text-slate-300 hover:border-amber-400/50 hover:text-white'
            }`}
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Електронен бележник ({avg.count}/{missions.length})
          </button>
        </div>

        {/* Tab Body */}
        <div className="visor-scroll flex-1 overflow-y-auto px-6 py-5">
          {tab === 'missions' ? (
            <div className="space-y-4">
              {/* Grade filter bar */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setGradeFilter('all')}
                  className={`cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    gradeFilter === 'all'
                      ? 'border-sky-300 bg-sky-500 text-slate-950'
                      : 'border-white/15 bg-slate-900/70 text-slate-200 hover:border-sky-300/60'
                  }`}
                >
                  Всички ({missions.length})
                </button>
                {GRADE_LEVELS.map((g) => {
                  const labelCount = g === 8 ? '16' : g === 9 ? '14' : '15 + Финал';
                  return (
                    <button
                      key={g}
                      type="button"
                      data-testid={`menu-grade-${g}`}
                      onClick={() => setGradeFilter(g)}
                      className={`cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                        gradeFilter === g
                          ? 'border-sky-300 bg-sky-500 text-slate-950'
                          : 'border-white/15 bg-slate-900/70 text-slate-200 hover:border-sky-300/60'
                      }`}
                    >
                      {getGradeLabel(g)} ({labelCount})
                    </button>
                  );
                })}
              </div>

              {visibleEpisodes.map((ep) => {
                const epMissions = grouped[ep.id] ?? [];
                const isFinale = ep.id === 'grand_finale';
                return (
                  <div
                    key={ep.id}
                    className={`rounded-xl border p-3.5 ${
                      isFinale
                        ? 'border-amber-400/50 bg-amber-950/25'
                        : 'border-white/10 bg-slate-900/50'
                    }`}
                  >
                    <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-2">
                      <span
                        className="font-display text-xs font-bold tracking-wider md:text-sm"
                        style={{ color: ep.accentColor }}
                      >
                        {ep.title}
                      </span>
                      <span className="text-[11px] font-medium text-slate-300">
                        {ep.lessons}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {epMissions.map((m) => {
                        const isActive = m.id === activeMissionId;
                        const entry = gradebook[m.id];
                        return (
                          <button
                            key={m.id}
                            type="button"
                            data-testid={`menu-mission-${m.id}`}
                            onClick={() => onSelectMission(m.id)}
                            className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left text-xs transition-colors ${
                              isActive
                                ? 'border-sky-400 bg-sky-500/20 text-white'
                                : entry
                                ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-100 hover:border-emerald-400/70'
                                : isFinale
                                ? 'border-amber-400/50 bg-amber-500/15 text-amber-100 hover:border-amber-300'
                                : 'border-white/10 bg-slate-800/60 text-slate-200 hover:border-sky-400/50'
                            }`}
                          >
                            <span className="font-semibold leading-snug">{m.shortTitle}</span>
                            {entry ? (
                              <span
                                className="shrink-0 rounded px-1.5 py-0.5 font-mono-tabular text-[11px] font-extrabold text-slate-950"
                                style={{ backgroundColor: entry.color }}
                              >
                                {entry.grade}
                              </span>
                            ) : (
                              <span className="shrink-0 text-[10px] text-slate-300">
                                {isActive ? 'Текущ' : isFinale ? 'Финал' : 'Старт'}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Summary card */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-400/35 bg-amber-500/10 p-4">
                <div className="flex items-center gap-3">
                  <Award className="h-8 w-8 text-amber-300" aria-hidden="true" />
                  <div>
                    <div className="text-xs font-semibold tracking-wider text-amber-200">
                      СРЕДЕН УСПЕХ (8–10 КЛАС)
                    </div>
                    <div className="text-lg font-extrabold text-white">
                      {avg.count > 0 ? avg.label : 'Завърши първия урок, за да получиш оценка'}
                    </div>
                  </div>
                </div>
                <div
                  className="font-mono-tabular text-4xl font-black"
                  style={{ color: avg.color }}
                >
                  {avg.count > 0 ? avg.avg.toFixed(2) : '—'}
                </div>
              </div>

              {/* Scale legend */}
              <div className="flex flex-wrap gap-2 text-[11px] font-semibold text-slate-300">
                <span className="rounded border border-red-400/40 bg-red-500/15 px-2 py-0.5 text-red-200">Слаб 2</span>
                <span className="rounded border border-orange-400/40 bg-orange-500/15 px-2 py-0.5 text-orange-200">Среден 3</span>
                <span className="rounded border border-amber-400/40 bg-amber-500/15 px-2 py-0.5 text-amber-200">Добър 4</span>
                <span className="rounded border border-sky-400/40 bg-sky-500/15 px-2 py-0.5 text-sky-200">Мн. добър 5</span>
                <span className="rounded border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 text-emerald-200">Отличен 6</span>
              </div>

              {/* All 46 lessons table */}
              <div className="overflow-hidden rounded-xl border border-white/10">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900/90 text-[11px] font-bold uppercase tracking-wider text-sky-300">
                    <tr>
                      <th className="px-4 py-2.5">Урок (8–10 клас)</th>
                      <th className="px-3 py-2.5 text-center">Точност</th>
                      <th className="px-4 py-2.5 text-right">Оценка</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 bg-slate-900/40">
                    {missions.map((m) => {
                      const entry = gradebook[m.id];
                      return (
                        <tr key={m.id} className="hover:bg-slate-800/40">
                          <td className="px-4 py-2.5 font-medium text-slate-100">
                            <button
                              type="button"
                              onClick={() => onSelectMission(m.id)}
                              className="cursor-pointer text-left hover:text-sky-300 hover:underline"
                            >
                              {m.shortTitle}
                            </button>
                          </td>
                          <td className="px-3 py-2.5 text-center font-mono-tabular text-slate-300">
                            {entry ? `${entry.correct}/${entry.total} (${entry.accuracyPct}%)` : '—'}
                          </td>
                          <td className="px-4 py-2.5 text-right">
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
              </div>
            </div>
          )}
        </div>

        {/* 3D Glasses & Depth Calibration Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-cyan-400/20 bg-slate-950/65 px-6 py-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-cyan-300 uppercase">
              <Glasses className="h-4 w-4" aria-hidden="true" />
              3D Режим:
            </span>
            {(
              [
                { id: '2d', label: '2D' },
                { id: 'sbs', label: 'RealD SBS 3D' },
                { id: 'anaglyph', label: 'Red / Cyan' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                data-testid={`pause-stereo-${opt.id}`}
                onClick={() => onChangeStereoMode(opt.id)}
                className={`cursor-pointer rounded-lg border px-3 py-1 text-xs font-bold transition-colors ${
                  stereoMode === opt.id
                    ? 'border-cyan-300 bg-cyan-400 text-slate-950'
                    : 'border-white/15 bg-slate-900/70 text-slate-200 hover:border-cyan-400/50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-3 text-xs font-bold text-slate-200">
            <span className="whitespace-nowrap text-cyan-200">3D Дълбочина</span>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={stereoDepth}
              data-testid="stereo-depth-slider"
              onChange={(e) => onChangeStereoDepth(Number(e.target.value))}
              className="h-1.5 w-36 cursor-pointer accent-cyan-400"
            />
            <span className="font-mono-tabular w-9 text-right text-cyan-300">{stereoDepth}%</span>
          </label>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-6 py-4">
          <button
            type="button"
            onClick={onRestart}
            className="flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-sky-400/50 hover:text-white"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Рестарт
          </button>
          <button
            type="button"
            onClick={onTitle}
            className="flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-sky-400/50 hover:text-white"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Начален екран
          </button>
        </div>
      </div>
    </div>
  );
}
