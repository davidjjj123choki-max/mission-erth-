import { Maximize2, Minimize2, Menu, Compass } from 'lucide-react';
import { StereoToggle } from './StereoToggle';
import { GRADE_LEVELS, getSeasonTitle } from '../game/rules';
import type { GradeLevel, StereoMode } from '../game/types';

interface TitleScreenProps {
  isFullscreen: boolean;
  stereoMode: StereoMode;
  onChangeStereoMode: (mode: StereoMode) => void;
  onStart: () => void;
  onOpenMenu: () => void;
  onJumpGrade: (grade: GradeLevel) => void;
  onJumpFinale: () => void;
  onToggleFullscreen: () => void;
}

export function TitleScreen({
  isFullscreen,
  stereoMode,
  onChangeStereoMode,
  onStart,
  onOpenMenu,
  onJumpGrade,
  onJumpFinale,
  onToggleFullscreen,
}: TitleScreenProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-5 md:p-10">
      <div
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          background:
            'radial-gradient(circle at 22% 34%, rgba(4, 14, 28, 0.8) 0%, rgba(4, 14, 28, 0.44) 48%, rgba(4, 14, 28, 0.14) 100%), linear-gradient(to top, rgba(4, 12, 24, 0.78) 0%, rgba(4, 12, 24, 0) 32%)',
        }}
      />

      {/* Top Smart Board bar */}
      <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-2.5">
        <StereoToggle mode={stereoMode} onChange={onChangeStereoMode} />
        <button
          type="button"
          data-testid="title-fullscreen-btn"
          onClick={(e) => {
            e.currentTarget.blur();
            onToggleFullscreen();
          }}
          className="flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl border border-slate-400/25 px-4 py-2.5 text-sm font-bold text-slate-100 shadow-lg backdrop-blur-md transition-colors hover:border-cyan-300/70 hover:bg-white/10"
          style={{ backgroundColor: 'rgba(5, 16, 30, 0.88)' }}
        >
          {isFullscreen ? (
            <>
              <Minimize2 className="h-4 w-4 text-slate-200" aria-hidden="true" />
              <span>Изход</span>
            </>
          ) : (
            <>
              <Maximize2 className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              <span>Цял екран</span>
            </>
          )}
        </button>
        <button
          type="button"
          data-testid="title-menu-btn"
          onClick={(e) => {
            e.currentTarget.blur();
            onOpenMenu();
          }}
          className="flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl border border-cyan-400/55 px-4 py-2.5 text-sm font-extrabold tracking-wide text-white shadow-lg backdrop-blur-md transition-colors hover:bg-cyan-500/25"
          style={{ backgroundColor: 'rgba(7, 29, 52, 0.92)' }}
        >
          <Menu className="h-4 w-4 text-cyan-300" aria-hidden="true" />
          <span>МЕНЮ / КЛАСОВЕ</span>
        </button>
      </div>

      <div className="my-auto max-w-2xl">
        <div className="mb-3 flex items-center gap-3 text-xs font-extrabold tracking-[0.14em] text-amber-300 md:text-sm">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/50 bg-cyan-500/15 shadow-[0_4px_18px_rgba(34,211,238,0.28)]">
            <Compass className="h-5 w-5 text-cyan-300" aria-hidden="true" />
          </div>
          <span>3 СЕЗОНА · 46 ИНТЕРАКТИВНИ УРОКА · 8–10 КЛАС</span>
        </div>

        <h1
          className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-white md:text-6xl"
          style={{
            textWrap: 'balance',
            textShadow: '0 4px 26px rgba(2, 10, 22, 0.88)',
          }}
        >
          ИЗСЛЕДОВАТЕЛ НА ЗЕМЯТА
          <span className="mt-1.5 block text-2xl font-bold tracking-[0.1em] text-sky-300 md:text-3xl">
            ПРОЕКТ 8 · БЪЛГАРИЯ И СВЕТА
          </span>
        </h1>

        <p
          className="mt-4 max-w-xl text-base font-medium leading-relaxed text-slate-100 md:text-lg"
          style={{ textShadow: '0 2px 12px rgba(0, 0, 0, 0.72)' }}
        >
          Високоскоростна 4K 2D анимация за интерактивна дъска — всеки от 46-те урока започва с анимирана история и 10 последователни задачи, без подсказки на бутоните, с автоматична оценка от 2 до 6.
        </p>

        {/* Primary actions */}
        <div className="pointer-events-auto mt-6 flex flex-wrap items-center gap-3.5">
          <button
            type="button"
            data-start="true"
            onClick={(e) => {
              e.currentTarget.blur();
              onStart();
            }}
            className="font-display cursor-pointer whitespace-nowrap rounded-2xl bg-sky-500 px-9 py-4 text-lg font-extrabold tracking-wide text-slate-950 shadow-[0_10px_30px_rgba(14,165,233,0.48)] transition-all duration-150 hover:bg-sky-400 active:scale-[0.98]"
          >
            ЗАПОЧНИ СЕЗОН 1
          </button>

          <button
            type="button"
            data-testid="title-choose-lesson"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenMenu();
            }}
            className="font-display cursor-pointer whitespace-nowrap rounded-2xl border border-white/30 px-6 py-4 text-base font-bold text-white shadow-xl transition-all duration-150 hover:border-sky-300 hover:bg-white/15"
            style={{ backgroundColor: 'rgba(6, 18, 32, 0.88)' }}
          >
            Всички уроци (46)
          </button>
        </div>

        {/* Instant 1-click Season Jump Bar */}
        <div className="pointer-events-auto mt-6">
          <div className="mb-2 text-xs font-extrabold tracking-wider text-slate-200/90">
            БЪРЗ ИЗБОР НА СЕЗОН:
          </div>
          <div className="flex flex-wrap gap-2.5">
            {GRADE_LEVELS.map((grade) => {
              const count = grade === 8 ? 16 : grade === 9 ? 14 : 15;
              return (
                <button
                  key={grade}
                  type="button"
                  data-testid={`title-grade-${grade}`}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onJumpGrade(grade);
                  }}
                  className="font-display cursor-pointer whitespace-nowrap rounded-xl border border-sky-300/45 px-4 py-2.5 text-sm font-extrabold text-white shadow-lg transition-all duration-150 hover:border-sky-300 hover:bg-sky-500/30"
                  style={{ backgroundColor: 'rgba(6, 18, 32, 0.86)' }}
                >
                  {getSeasonTitle(grade)} ({count})
                </button>
              );
            })}
            <button
              type="button"
              data-testid="title-finale-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onJumpFinale();
              }}
              className="font-display cursor-pointer whitespace-nowrap rounded-xl border border-amber-300/60 px-4 py-2.5 text-sm font-extrabold text-amber-200 shadow-lg transition-all duration-150 hover:border-amber-200 hover:bg-amber-500/30"
              style={{ backgroundColor: 'rgba(42, 24, 6, 0.88)' }}
            >
              ГОЛЕМИЯТ ФИНАЛ
            </button>
          </div>
        </div>
      </div>

      <div
        className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-white/20 pt-3 text-sm font-medium text-slate-100 md:justify-start"
        style={{ textShadow: '0 1px 6px rgba(0,0,0,0.85)' }}
      >
        <span>46 урока × 10 задачи</span>
        <span aria-hidden="true">·</span>
        <span>100% български език</span>
        <span aria-hidden="true">·</span>
        <span>Анимирана история преди всеки урок</span>
        <span aria-hidden="true">·</span>
        <span>Оценки от 2 до 6</span>
      </div>
    </div>
  );
}
