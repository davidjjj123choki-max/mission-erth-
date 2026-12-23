import {
  Volume2,
  VolumeX,
  Play,
  Pause,
  BookOpen,
  SkipForward,
  Maximize2,
  Minimize2,
  Menu,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { StereoToggle } from './StereoToggle';
import { getGradeForMission, getGradeLabel } from '../game/rules';
import type {
  ElementSceneState,
  InteractiveTask,
  LessonFlowData,
  MissionData,
  StereoMode,
} from '../game/types';

export interface FeedbackPillState {
  kind: 'correct' | 'wrong';
  text: string;
}

interface HudProps {
  mission: MissionData;
  lessonFlow: LessonFlowData;
  elementState: ElementSceneState;
  averageGradeText: string;
  muted: boolean;
  animPlaying: boolean;
  isFullscreen: boolean;
  stereoMode: StereoMode;
  onChangeStereoMode: (mode: StereoMode) => void;
  introActive: boolean;
  introProgress: number; // 0..1
  revealActive: boolean;
  revealKind: 'idle' | 'correct' | 'wrong';
  revealProgress: number; // 0..1 over 3.5s
  stepIndex: number; // 0..9
  score: number; // 0..10
  stepResolved: boolean;
  wrongOptions: number[];
  chosenCorrectOption: number | null;
  feedbackPill: FeedbackPillState | null;
  onSkipIntro: () => void;
  onSkipReveal: () => void;
  onChooseOption: (optionIndex: number, task: InteractiveTask) => void;
  onToggleMute: () => void;
  onToggleAnimPlaying: () => void;
  onToggleFullscreen: () => void;
  onPause: (tab?: 'missions' | 'gradebook') => void;
}

export function Hud({
  mission,
  lessonFlow,
  elementState,
  averageGradeText,
  muted,
  animPlaying,
  isFullscreen,
  stereoMode,
  onChangeStereoMode,
  introActive,
  introProgress,
  revealActive,
  revealKind,
  revealProgress,
  stepIndex,
  score,
  stepResolved,
  wrongOptions,
  chosenCorrectOption,
  feedbackPill,
  onSkipIntro,
  onSkipReveal,
  onChooseOption,
  onToggleMute,
  onToggleAnimPlaying,
  onToggleFullscreen,
  onPause,
}: HudProps) {
  const grade = mission.grade ?? getGradeForMission(mission.id);
  const currentTask = lessonFlow.tasks[Math.min(stepIndex, lessonFlow.tasks.length - 1)];

  const subtitleIdx = introProgress < 0.34 ? 0 : introProgress < 0.68 ? 1 : 2;
  const currentSubtitle = lessonFlow.introSubtitles[subtitleIdx];
  const remainingSec = Math.max(0, Math.ceil((1 - introProgress) * 10));

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-3.5 md:p-5">
      {/* TOP BAR: Title + crisp feedback pill + AAA Sci-Fi Smart Board controls */}
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        {/* Top-Left: Grade + Lesson Title */}
        <div
          className="pointer-events-auto rounded-xl border border-cyan-400/30 px-4 py-2 shadow-xl backdrop-blur-md md:px-5 md:py-2.5"
          style={{ backgroundColor: 'rgba(5, 16, 30, 0.86)' }}
        >
          <div className="text-[11px] font-bold tracking-[0.12em] text-cyan-300 uppercase">
            {mission.subtitle.startsWith(getGradeLabel(grade))
              ? mission.subtitle
              : `${getGradeLabel(grade)} · ${mission.subtitle}`}
          </div>
          <div className="mt-0.5 text-sm font-extrabold text-slate-50 md:text-lg">
            {mission.title}
          </div>
        </div>

        {/* Center-Top: Crisp feedback pill (hint on wrong — NEVER reveals the answer!) */}
        {!introActive && feedbackPill && (
          <div
            data-testid="hud-feedback-pill"
            className={`pointer-events-none flex max-w-lg items-center gap-2.5 rounded-xl border px-4 py-2.5 text-left text-xs font-bold shadow-2xl backdrop-blur-md md:text-sm ${
              feedbackPill.kind === 'correct'
                ? 'border-emerald-400/65 text-emerald-100'
                : 'border-amber-400/70 text-amber-100'
            }`}
            style={{
              backgroundColor:
                feedbackPill.kind === 'correct'
                  ? 'rgba(4, 47, 46, 0.92)'
                  : 'rgba(69, 26, 3, 0.92)',
            }}
          >
            {feedbackPill.kind === 'correct' ? (
              <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-300" aria-hidden="true" />
            ) : (
              <AlertTriangle className="h-4.5 w-4.5 shrink-0 text-amber-300" aria-hidden="true" />
            )}
            <span>{feedbackPill.text}</span>
          </div>
        )}

        {/* Top-Right: AAA Sci-Fi Control Strip (zero emojis, zero avatars!) */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <StereoToggle mode={stereoMode} onChange={onChangeStereoMode} />

          <button
            type="button"
            tabIndex={-1}
            data-testid="hud-play-pause"
            aria-label={animPlaying ? 'Пауза на анимацията' : 'Пусни анимацията'}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleAnimPlaying();
            }}
            className="flex h-11 cursor-pointer items-center gap-2 rounded-xl border border-cyan-400/35 px-3.5 text-sm font-bold text-cyan-100 shadow-lg backdrop-blur-md transition-colors hover:border-cyan-300 hover:bg-cyan-500/20"
            style={{ backgroundColor: 'rgba(5, 16, 30, 0.88)' }}
          >
            {animPlaying ? (
              <>
                <Pause className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                <span>Пауза</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4 text-amber-300" aria-hidden="true" />
                <span>Пусни</span>
              </>
            )}
          </button>

          <button
            type="button"
            tabIndex={-1}
            data-testid="hud-gradebook-btn"
            onClick={(e) => {
              e.currentTarget.blur();
              onPause('gradebook');
            }}
            className="flex h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl border border-amber-400/40 px-3.5 text-sm font-bold text-amber-100 shadow-lg backdrop-blur-md transition-colors hover:border-amber-300 hover:bg-amber-500/20"
            style={{ backgroundColor: 'rgba(5, 16, 30, 0.88)' }}
          >
            <BookOpen className="h-4 w-4 text-amber-300" aria-hidden="true" />
            <span>Бележник: {averageGradeText}</span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label={muted ? 'Звук: Изкл.' : 'Звук: Вкл.'}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            className="flex h-11 cursor-pointer items-center justify-center rounded-xl border border-slate-400/25 px-3 text-slate-100 shadow-lg backdrop-blur-md transition-colors hover:border-cyan-300/60"
            style={{ backgroundColor: 'rgba(5, 16, 30, 0.88)' }}
          >
            {muted ? (
              <VolumeX className="h-4 w-4 text-slate-400" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4 text-cyan-300" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            tabIndex={-1}
            data-testid="hud-fullscreen-btn"
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleFullscreen();
            }}
            className="flex h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl border border-slate-400/25 px-3.5 text-sm font-bold text-slate-100 shadow-lg backdrop-blur-md transition-colors hover:border-cyan-300/60"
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
            tabIndex={-1}
            data-testid="hud-menu-btn"
            onClick={(e) => {
              e.currentTarget.blur();
              onPause('missions');
            }}
            className="flex h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl border border-cyan-400/55 px-4 text-sm font-extrabold tracking-wide text-white shadow-lg backdrop-blur-md transition-colors hover:bg-cyan-500/25"
            style={{ backgroundColor: 'rgba(7, 29, 52, 0.92)' }}
          >
            <Menu className="h-4 w-4 text-cyan-300" aria-hidden="true" />
            <span>МЕНЮ / КЛАСОВЕ</span>
          </button>
        </div>
      </div>

      {/* CENTER CANVAS IS 100% OPEN */}

      {/* BOTTOM AREA: Intro bar / Full-screen Reveal bar / Question Dock */}
      {introActive ? (
        <div
          data-testid="lesson-intro-bar"
          className="pointer-events-auto mx-auto w-full max-w-4xl rounded-xl border border-cyan-400/35 px-5 py-3.5 shadow-2xl backdrop-blur-md"
          style={{ backgroundColor: 'rgba(4, 14, 26, 0.9)' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex items-center gap-3 text-[11px] font-bold tracking-[0.14em] text-cyan-300 uppercase">
                <span>Въведение · История на урока</span>
                <span className="font-mono-tabular text-amber-300">{remainingSec} сек.</span>
              </div>
              <p
                data-testid="intro-subtitle-text"
                className="text-sm font-semibold leading-snug text-white md:text-base"
              >
                {currentSubtitle}
              </p>
            </div>
            <button
              type="button"
              data-testid="skip-intro-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onSkipIntro();
              }}
              className="flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl border border-amber-400/55 bg-amber-500/15 px-5 py-2.5 text-sm font-extrabold text-amber-100 shadow-lg transition-colors hover:bg-amber-400/25"
            >
              <SkipForward className="h-4 w-4 text-amber-300" aria-hidden="true" />
              <span>Пропусни</span>
            </button>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-cyan-400 transition-[width] duration-100"
              style={{ width: `${Math.round(introProgress * 100)}%` }}
            />
          </div>
        </div>
      ) : revealActive ? (
        /* FULL-SCREEN POST-ANSWER ANIMATION REVEAL: question dock is completely hidden! */
        <div
          data-testid="reveal-overlay-bar"
          className="pointer-events-none flex w-full flex-col gap-2.5"
        >
          <div className="flex items-end justify-between gap-4">
            <div
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold tracking-[0.12em] uppercase backdrop-blur-md ${
                revealKind === 'correct'
                  ? 'border-emerald-400/45 bg-emerald-950/75 text-emerald-200'
                  : 'border-amber-400/45 bg-amber-950/75 text-amber-200'
              }`}
            >
              {revealKind === 'correct'
                ? 'Симулация: Потвърден модел'
                : 'Симулация: Аномалия — опитай отново след миг'}
            </div>
            <button
              type="button"
              data-testid="skip-reveal-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onSkipReveal();
              }}
              className="pointer-events-auto flex cursor-pointer items-center gap-2 rounded-xl border border-cyan-400/50 px-4 py-2 text-xs font-bold text-cyan-100 shadow-lg backdrop-blur-md transition-colors hover:border-cyan-300 hover:bg-cyan-500/25 md:text-sm"
              style={{ backgroundColor: 'rgba(5, 16, 30, 0.88)' }}
            >
              <span>Продължи</span>
              <SkipForward className="h-4 w-4 text-cyan-300" aria-hidden="true" />
            </button>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900/80 ring-1 ring-white/10">
            <div
              className={`h-full rounded-full transition-[width] duration-75 ${
                revealKind === 'correct'
                  ? 'bg-gradient-to-r from-cyan-400 to-emerald-400'
                  : 'bg-gradient-to-r from-amber-500 to-rose-400'
              }`}
              style={{ width: `${Math.round(Math.min(1, Math.max(0, revealProgress)) * 100)}%` }}
            />
          </div>
        </div>
      ) : (
        /* CALM READING STATE: sleek Sci-Fi bottom task dock */
        <div
          data-testid="lesson-task-dock"
          className="pointer-events-auto mx-auto w-full max-w-6xl rounded-xl border border-cyan-400/30 p-3.5 shadow-2xl backdrop-blur-md transition-all duration-200 md:p-4"
          style={{ backgroundColor: 'rgba(5, 16, 30, 0.9)' }}
        >
          {/* Step Counter + 10-Segment Telemetry Bar + Score */}
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <span
                data-testid="step-counter"
                className="font-mono-tabular rounded-lg border border-cyan-400/30 bg-cyan-500/15 px-2.5 py-1 text-xs font-extrabold text-cyan-200 md:text-sm"
              >
                Стъпка {stepIndex + 1} / {elementState.stepTotal}
              </span>
              <div className="hidden items-center gap-1 sm:flex">
                {Array.from({ length: elementState.stepTotal }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 w-5 rounded-full transition-colors ${
                      i < stepIndex
                        ? 'bg-emerald-400'
                        : i === stepIndex
                        ? stepResolved
                          ? 'bg-emerald-300'
                          : 'bg-cyan-400'
                        : 'bg-slate-700/80'
                    }`}
                  />
                ))}
              </div>
            </div>
            <span className="font-mono-tabular text-xs font-extrabold text-amber-300 md:text-sm">
              Точки: {score} / {elementState.stepTotal}
            </span>
          </div>

          {/* Sharp, short Task Prompt */}
          <div
            data-testid="task-prompt"
            className="mb-3 text-sm font-extrabold leading-snug text-white md:text-lg"
          >
            {currentTask.prompt}
          </div>

          {/* Crisp Sci-Fi Choice Buttons (ZERO emojis!) */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {currentTask.options.map((opt, idx) => {
              const isWrongPicked = wrongOptions.includes(idx);
              const isCorrectPicked = chosenCorrectOption === idx;

              let btnStyle =
                'border-slate-400/25 bg-slate-900/75 text-slate-100 hover:border-cyan-300/80 hover:bg-cyan-950/60';
              if (isCorrectPicked) {
                btnStyle =
                  'border-emerald-300 bg-emerald-500/90 text-slate-950 shadow-md';
              } else if (isWrongPicked) {
                btnStyle =
                  'border-amber-400/70 bg-amber-950/75 text-amber-100';
              }

              return (
                <button
                  key={`${currentTask.id}_${idx}`}
                  type="button"
                  data-testid={`choice-btn-${idx}`}
                  data-effect-id={opt.effectId}
                  disabled={stepResolved}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onChooseOption(idx, currentTask);
                  }}
                  className={`cursor-pointer rounded-xl border px-4 py-3 text-left text-sm font-bold leading-snug transition-colors disabled:cursor-default md:text-[15px] ${btnStyle}`}
                >
                  {opt.text}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
