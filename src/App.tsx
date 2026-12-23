import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ALL_EPISODES, ALL_MISSIONS } from './data/highSchoolMissions';
import { GradebookModal } from './components/GradebookModal';
import { Hud, type FeedbackPillState } from './components/Hud';
import { PauseMenu } from './components/PauseMenu';
import { ResultsScreen } from './components/ResultsScreen';
import { TitleScreen } from './components/TitleScreen';
import { AnimationEngine } from './game/animationEngine';
import { SoundEngine } from './game/audio';
import { buildTenStepLessonFlow, getEffectPayload } from './game/lessonFlow';
import {
  SHOWCASE_MISSION_ID,
  calculateAverageGrade,
  calculateBulgarianGrade,
  calculateRubricBreakdown,
  createInitialProgress,
  getDefaultElementFormForMission,
  getFirstMissionForGrade,
  getNextMissionId,
  getSceneKeyForMission,
} from './game/rules';
import type {
  ElementSceneState,
  EpisodeData,
  GamePhase,
  GradeLevel,
  InteractiveTask,
  LessonGrade,
  MissionData,
  MissionId,
  MissionProgress,
  RubricCriterion,
  StereoMode,
} from './game/types';

const EPISODES: EpisodeData[] = ALL_EPISODES;
const MISSIONS: MissionData[] = ALL_MISSIONS;
const INTRO_DURATION_MS = 10_000;
const REVEAL_DURATION_MS = 3_500;

const RUBRIC: RubricCriterion[] = [
  { id: 'accuracy', label: 'Точност на отговорите и задачите', max: 30, description: 'Верни решения в 10-те интерактивни стъпки' },
  { id: 'presentation', label: 'Преминати уроци (8–10 клас)', max: 20, description: 'Дял от завършените 46 учебни теми' },
  { id: 'interactivity', label: 'Активно участие в симулациите', max: 25, description: 'Експерименти и проверки в уроците' },
  { id: 'visuals', label: 'Посетени сезони и региони', max: 15, description: 'Сезон 1, 2, 3 и Големият Финал' },
  { id: 'creativity', label: 'Финална мисия: Пазител на България и Земята', max: 10, description: 'Отключена официална диплома' },
];

const GRADEBOOK_STORAGE_KEY = 'earth_explorer_10step_v4';
const STEREO_STORAGE_KEY = 'earth_explorer_stereo_v1';

function loadStereoSettings(): { mode: StereoMode; depth: number } {
  try {
    const raw = window.localStorage.getItem(STEREO_STORAGE_KEY);
    if (!raw) return { mode: '2d', depth: 55 };
    const parsed = JSON.parse(raw) as { mode?: string; depth?: number };
    const mode: StereoMode =
      parsed.mode === 'sbs' || parsed.mode === 'anaglyph' ? parsed.mode : '2d';
    const depth =
      typeof parsed.depth === 'number' && Number.isFinite(parsed.depth)
        ? Math.max(0, Math.min(100, parsed.depth))
        : 55;
    return { mode, depth };
  } catch {
    return { mode: '2d', depth: 55 };
  }
}

function createInitialElementState(missionId: MissionId, introActive = true): ElementSceneState {
  const m = MISSIONS.find((item) => item.id === missionId);
  const stageCount = m?.animationStages?.length ?? 2;
  return {
    form: getDefaultElementFormForMission(missionId),
    temperatureC: missionId === 's8_6' ? 24 : 18,
    virtualAltitudeM: missionId === 's8_6' ? 10 : 600,
    pressureHpa: 1013,
    axialTiltDeg: 23.4,
    orbitSpeed: 1.0,
    oceanTempBalance: 0,
    tectonicPush: 0,
    magmaPressure: 0.25,
    forestHealth: 0.55,
    plasticCleaned: false,
    ozoneSealed: false,
    rainPouring: false,
    snowMorph: false,
    stageParam: 0.1,
    stageIndex: Math.max(0, stageCount - 1),
    mistakeActive: false,
    mistakeText: '',
    mistakeTimer: 0,
    sparkleActive: false,
    sparkleTimer: 0,
    introActive,
    introProgress: 0,
    revealActive: false,
    revealKind: 'idle',
    revealProgress: 0,
    stepIndex: 0,
    stepTotal: 10,
    disasterStageIndex: 0,
    activeEffectId: '',
    activeReactionText: '',
    stereoMode: '2d',
    stereoDepth: 55,
  };
}

function loadSavedGradebook(): Partial<Record<MissionId, LessonGrade>> {
  try {
    const raw = window.localStorage.getItem(GRADEBOOK_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Partial<Record<MissionId, LessonGrade>>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<AnimationEngine | null>(null);
  const soundRef = useRef<SoundEngine | null>(null);

  const [phase, setPhase] = useState<GamePhase>(() =>
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1'
      ? 'playing'
      : 'title'
  );
  const [activeMissionId, setActiveMissionId] = useState<MissionId>(SHOWCASE_MISSION_ID);
  const [pauseTab, setPauseTab] = useState<'missions' | 'gradebook'>('missions');
  const [pendingGrade, setPendingGrade] = useState<LessonGrade | null>(null);
  const [diplomaGradebookOpen, setDiplomaGradebookOpen] = useState(false);
  const [animPlaying, setAnimPlaying] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Universal Step 0 (10s intro) -> Calm Question -> 3.5s Full-Screen Vivid Reveal
  const [introActive, setIntroActive] = useState(true);
  const [introProgress, setIntroProgress] = useState(0);
  const [revealActive, setRevealActive] = useState(false);
  const [revealKind, setRevealKind] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [revealProgress, setRevealProgress] = useState(0);

  const [stepIndex, setStepIndex] = useState(0);
  const [stepScores, setStepScores] = useState<boolean[]>([]);
  const [stepResolved, setStepResolved] = useState(false);
  const [stepMissedOnce, setStepMissedOnce] = useState(false);
  const [wrongOptions, setWrongOptions] = useState<number[]>([]);
  const [chosenCorrectOption, setChosenCorrectOption] = useState<number | null>(null);
  const [feedbackPill, setFeedbackPill] = useState<FeedbackPillState | null>(null);

  const [progress, setProgress] = useState<MissionProgress>(() => {
    const base = createInitialProgress();
    base.gradebook = loadSavedGradebook();
    base.completedMissions = Object.keys(base.gradebook) as MissionId[];
    return base;
  });
  const [elementState, setElementState] = useState<ElementSceneState>(() =>
    createInitialElementState(SHOWCASE_MISSION_ID, true)
  );
  const [muted, setMuted] = useState(false);
  const [stereoSettings, setStereoSettings] = useState<{ mode: StereoMode; depth: number }>(() =>
    loadStereoSettings()
  );
  const stereoMode = stereoSettings.mode;
  const stereoDepth = stereoSettings.depth;

  useEffect(() => {
    setElementState((prev) =>
      prev.stereoMode === stereoMode && prev.stereoDepth === stereoDepth
        ? prev
        : { ...prev, stereoMode, stereoDepth }
    );
    try {
      window.localStorage.setItem(STEREO_STORAGE_KEY, JSON.stringify({ mode: stereoMode, depth: stereoDepth }));
    } catch {
      // ignore storage errors
    }
  }, [stereoMode, stereoDepth]);

  const handleChangeStereoMode = useCallback((mode: StereoMode) => {
    setStereoSettings((prev) => ({ ...prev, mode }));
  }, []);

  const handleChangeStereoDepth = useCallback((depth: number) => {
    setStereoSettings((prev) => ({ ...prev, depth: Math.max(0, Math.min(100, depth)) }));
  }, []);

  const phaseRef = useRef<GamePhase>(phase);
  const pendingGradeRef = useRef<LessonGrade | null>(pendingGrade);
  const diplomaGradebookOpenRef = useRef(diplomaGradebookOpen);
  const stepScoresRef = useRef<boolean[]>(stepScores);
  phaseRef.current = phase;
  pendingGradeRef.current = pendingGrade;
  diplomaGradebookOpenRef.current = diplomaGradebookOpen;
  stepScoresRef.current = stepScores;

  const activeMission = useMemo(
    () => MISSIONS.find((m) => m.id === activeMissionId) ?? MISSIONS[0],
    [activeMissionId]
  );

  const lessonFlow = useMemo(
    () => buildTenStepLessonFlow(activeMission),
    [activeMission]
  );

  const score = useMemo(
    () => stepScores.filter(Boolean).length,
    [stepScores]
  );

  // Track fullscreen changes safely
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    try {
      if (!document.fullscreenElement) {
        void document.documentElement.requestFullscreen?.().catch(() => undefined);
      } else {
        void document.exitFullscreen?.().catch(() => undefined);
      }
    } catch {
      // ignore iframe fullscreen restriction gracefully
    }
  }, []);

  // Init SoundEngine + unlocked high-FPS 4K 2D AnimationEngine once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const sound = new SoundEngine();
    soundRef.current = sound;

    const engine = new AnimationEngine(container, createInitialElementState(SHOWCASE_MISSION_ID, true));
    engineRef.current = engine;
    engine.setScene('s8_shape');
    engine.setIsTitle(phaseRef.current === 'title');

    return () => {
      engine.dispose();
      sound.dispose();
      engineRef.current = null;
      soundRef.current = null;
    };
  }, []);

  // Sync phase, title mode, play/pause, scene key, and state to AnimationEngine
  useEffect(() => {
    document.body.dataset.state = phase;
    engineRef.current?.setIsTitle(phase === 'title');
    const shouldAnimate =
      animPlaying &&
      (phase === 'title' ||
        phase === 'gameover' ||
        (phase === 'playing' && !pendingGrade));
    engineRef.current?.setPlaying(shouldAnimate);
  }, [phase, pendingGrade, animPlaying]);

  useEffect(() => {
    const sceneKey = getSceneKeyForMission(activeMission.id, activeMission.sceneKey);
    engineRef.current?.setScene(sceneKey);
  }, [activeMission]);

  useEffect(() => {
    engineRef.current?.setState(elementState);
  }, [elementState]);

  // Step 0 Auto-Playing 10-second Story Intro timer
  useEffect(() => {
    if (phase !== 'playing' || !introActive || !animPlaying || pendingGrade) return;
    let lastTs = performance.now();
    const interval = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min(200, now - lastTs);
      lastTs = now;
      setIntroProgress((prev) => {
        const next = Math.min(1, prev + dt / INTRO_DURATION_MS);
        const stagesLen = activeMission.animationStages.length;
        const previewIdx = Math.min(stagesLen - 1, Math.floor(next * stagesLen));
        setElementState((es) => ({
          ...es,
          introActive: next < 1,
          introProgress: next,
          stageIndex: next < 1 ? previewIdx : Math.max(0, stagesLen - 1),
          stageParam: next,
          mistakeActive: false,
        }));
        if (next >= 1) {
          setIntroActive(false);
        }
        return next;
      });
    }, 60);
    return () => window.clearInterval(interval);
  }, [phase, introActive, animPlaying, pendingGrade, activeMission.animationStages.length]);

  const playSound = useCallback((kind: 'correct' | 'wrong' | 'complete' | 'beacon') => {
    const s = soundRef.current;
    if (!s) return;
    s.unlock();
    if (kind === 'correct') s.playCorrect();
    else if (kind === 'wrong') s.playWrong();
    else if (kind === 'complete') s.playMissionComplete();
    else s.playBeaconChime();
  }, []);

  const handleCompleteLesson = useCallback(
    (missionId: MissionId, finalScores: boolean[]) => {
      const currentM = MISSIONS.find((m) => m.id === missionId);
      const total = 10;
      const correctCount = finalScores.slice(0, total).filter(Boolean).length;
      const bg = calculateBulgarianGrade(correctCount, total);
      const accuracyPct = Math.round((correctCount / total) * 100);

      const entry: LessonGrade = {
        missionId,
        shortTitle: currentM?.shortTitle ?? missionId,
        correct: correctCount,
        total,
        accuracyPct,
        grade: bg.value,
        gradeLabel: bg.label,
        color: bg.color,
      };

      setProgress((prev) => {
        const completed = prev.completedMissions.includes(missionId)
          ? prev.completedMissions
          : [...prev.completedMissions, missionId];
        return {
          ...prev,
          completedMissions: completed,
          accuracyScore: prev.accuracyScore + correctCount,
          accuracyMax: prev.accuracyMax + total,
          interactivityCount: prev.interactivityCount + 1,
          gradebook: {
            ...prev.gradebook,
            [missionId]: entry,
          },
        };
      });

      playSound('complete');
      setRevealActive(false);
      setRevealKind('idle');
      setRevealProgress(0);
      setElementState((prev) => ({
        ...prev,
        revealActive: false,
        revealKind: 'idle',
        revealProgress: 0,
        mistakeActive: false,
        sparkleActive: true,
        sparkleTimer: Date.now(),
      }));
      setPendingGrade(entry);
    },
    [playSound]
  );

  const finishReveal = useCallback(
    (kind: 'idle' | 'correct' | 'wrong') => {
      setRevealActive(false);
      setRevealKind('idle');
      setRevealProgress(0);

      if (kind === 'correct') {
        if (stepIndex + 1 >= 10) {
          handleCompleteLesson(activeMission.id, stepScoresRef.current);
          return;
        }
        const nextIdx = stepIndex + 1;
        setStepIndex(nextIdx);
        setStepResolved(false);
        setStepMissedOnce(false);
        setWrongOptions([]);
        setChosenCorrectOption(null);
        setFeedbackPill(null);
        const nextTask = lessonFlow.tasks[nextIdx];
        setElementState((prev) => ({
          ...prev,
          revealActive: false,
          revealKind: 'idle',
          revealProgress: 0,
          stepIndex: nextIdx,
          stageIndex: nextTask ? nextTask.targetStageIndex : prev.stageIndex,
          stageParam: (nextIdx + 1) / 10,
          mistakeActive: false,
          mistakeText: '',
          sparkleActive: false,
          activeEffectId: '',
          activeReactionText: '',
        }));
      } else {
        // Return calmly to the same question so the student can try again!
        setElementState((prev) => ({
          ...prev,
          revealActive: false,
          revealKind: 'idle',
          revealProgress: 0,
          mistakeActive: false,
          mistakeText: '',
          sparkleActive: false,
          activeEffectId: '',
          activeReactionText: '',
        }));
      }
    },
    [stepIndex, activeMission.id, lessonFlow.tasks, handleCompleteLesson]
  );

  const finishRevealRef = useRef(finishReveal);
  finishRevealRef.current = finishReveal;

  // 3.5-second Full-Screen Post-Answer Animation Reveal timer
  useEffect(() => {
    if (phase !== 'playing' || !revealActive || !animPlaying || pendingGrade) return;
    let lastTs = performance.now();
    let elapsed = 0;
    const interval = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min(120, now - lastTs);
      lastTs = now;
      elapsed += dt;
      const pct = Math.min(1, elapsed / REVEAL_DURATION_MS);
      setRevealProgress(pct);
      setElementState((es) => ({
        ...es,
        revealActive: true,
        revealProgress: pct,
      }));
      if (pct >= 1) {
        window.clearInterval(interval);
        finishRevealRef.current(revealKind);
      }
    }, 50);
    return () => window.clearInterval(interval);
  }, [phase, revealActive, revealKind, animPlaying, pendingGrade]);

  // Persist Gradebook in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(GRADEBOOK_STORAGE_KEY, JSON.stringify(progress.gradebook));
    } catch {
      // ignore storage errors
    }
  }, [progress.gradebook]);

  // Keyboard shortcuts: Enter/Space to start on Title, ESC for Menu / close modals
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phaseRef.current === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        soundRef.current?.unlock();
        setPhase('playing');
        return;
      }
      if (e.code === 'Escape') {
        if (diplomaGradebookOpenRef.current) {
          setDiplomaGradebookOpen(false);
        } else if (pendingGradeRef.current) {
          setPendingGrade(null);
        } else if (phaseRef.current === 'playing') {
          setPauseTab('missions');
          setPhase('paused');
        } else if (phaseRef.current === 'paused') {
          setPhase('playing');
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const rubricResult = useMemo(
    () => calculateRubricBreakdown(progress, RUBRIC),
    [progress]
  );

  const averageGrade = useMemo(
    () => calculateAverageGrade(progress.gradebook),
    [progress.gradebook]
  );

  const resetLessonFlowState = useCallback((id: MissionId) => {
    setIntroActive(true);
    setIntroProgress(0);
    setRevealActive(false);
    setRevealKind('idle');
    setRevealProgress(0);
    setStepIndex(0);
    setStepScores([]);
    setStepResolved(false);
    setStepMissedOnce(false);
    setWrongOptions([]);
    setChosenCorrectOption(null);
    setFeedbackPill(null);
    setElementState(createInitialElementState(id, true));
  }, []);

  const handleSelectMission = useCallback(
    (id: MissionId) => {
      const target = MISSIONS.find((m) => m.id === id);
      if (!target) return;
      setActiveMissionId(id);
      resetLessonFlowState(id);
      setAnimPlaying(true);
      setPendingGrade(null);
      setDiplomaGradebookOpen(false);
      setPhase('playing');
      setProgress((prev) => ({
        ...prev,
        visitedZones: prev.visitedZones.includes(target.episodeId)
          ? prev.visitedZones
          : [...prev.visitedZones, target.episodeId],
      }));
    },
    [resetLessonFlowState]
  );

  const handleSkipIntro = useCallback(() => {
    setIntroActive(false);
    setIntroProgress(1);
    const stages = activeMission.animationStages;
    const correctIdx = Math.max(
      0,
      stages.findIndex((s) => s.isCorrect) !== -1
        ? stages.findIndex((s) => s.isCorrect)
        : stages.length - 1
    );
    setElementState((prev) => ({
      ...prev,
      introActive: false,
      introProgress: 1,
      revealActive: false,
      revealKind: 'idle',
      revealProgress: 0,
      stageIndex: correctIdx,
      stageParam: 0.1,
      mistakeActive: false,
      sparkleActive: false,
      activeEffectId: '',
      activeReactionText: '',
    }));
  }, [activeMission.animationStages]);

  const handleChooseOption = useCallback(
    (optionIndex: number, task: InteractiveTask) => {
      if (stepResolved || revealActive) return;

      const payload = getEffectPayload(task, optionIndex);

      if (payload.isCorrect) {
        playSound('correct');
        const earnedPoint = !stepMissedOnce;
        setStepScores((prev) => {
          const next = [...prev];
          next[stepIndex] = earnedPoint;
          stepScoresRef.current = next;
          return next;
        });
        setChosenCorrectOption(optionIndex);
        setStepResolved(true);
        setFeedbackPill({ kind: 'correct', text: payload.reactionText || task.correctFeedback });
        setRevealActive(true);
        setRevealKind('correct');
        setRevealProgress(0);
        setElementState((prev) => ({
          ...prev,
          stageIndex: payload.stageIndex,
          stageParam: task.progressValue,
          stepIndex,
          revealActive: true,
          revealKind: 'correct',
          revealProgress: 0,
          activeEffectId: payload.effectId,
          activeReactionText: payload.reactionText,
          mistakeActive: false,
          mistakeText: '',
          sparkleActive: true,
          sparkleTimer: Date.now(),
        }));
      } else {
        playSound('wrong');
        setStepMissedOnce(true);
        setWrongOptions((prev) => (prev.includes(optionIndex) ? prev : [...prev, optionIndex]));
        setFeedbackPill({ kind: 'wrong', text: payload.reactionText || task.wrongFeedback });
        setRevealActive(true);
        setRevealKind('wrong');
        setRevealProgress(0);
        setElementState((prev) => ({
          ...prev,
          stageIndex: payload.stageIndex,
          disasterStageIndex: payload.stageIndex,
          revealActive: true,
          revealKind: 'wrong',
          revealProgress: 0,
          activeEffectId: payload.effectId,
          activeReactionText: payload.reactionText,
          mistakeActive: true,
          mistakeText: '',
          mistakeTimer: Date.now(),
          sparkleActive: false,
        }));
      }

      setProgress((prev) => ({
        ...prev,
        interactivityCount: prev.interactivityCount + 1,
      }));
    },
    [stepResolved, revealActive, stepMissedOnce, stepIndex, playSound]
  );

  const handleJumpGrade = useCallback(
    (grade: GradeLevel) => {
      soundRef.current?.unlock();
      handleSelectMission(getFirstMissionForGrade(grade));
    },
    [handleSelectMission]
  );

  const handleNextAfterGrade = useCallback(() => {
    if (!pendingGrade) return;
    const finishedId = pendingGrade.missionId;
    setPendingGrade(null);
    if (finishedId === 'grand_finale') {
      setPhase('gameover');
      return;
    }
    const nextId = getNextMissionId(finishedId);
    if (nextId) {
      handleSelectMission(nextId);
    } else {
      setPhase('gameover');
    }
  }, [pendingGrade, handleSelectMission]);

  const handleRestart = useCallback(() => {
    const fresh = createInitialProgress();
    setProgress(fresh);
    try {
      window.localStorage.removeItem(GRADEBOOK_STORAGE_KEY);
    } catch {
      // ignore
    }
    setActiveMissionId(SHOWCASE_MISSION_ID);
    resetLessonFlowState(SHOWCASE_MISSION_ID);
    setAnimPlaying(true);
    setPendingGrade(null);
    setDiplomaGradebookOpen(false);
    setPhase('playing');
  }, [resetLessonFlowState]);

  const handleToggleMute = useCallback(() => {
    const s = soundRef.current;
    if (!s) return;
    const next = !s.isMuted();
    s.setMuted(next);
    setMuted(next);
  }, []);

  const uiContent = (
    <>
      {phase === 'title' && (
        <TitleScreen
          isFullscreen={isFullscreen}
          stereoMode={stereoMode}
          onChangeStereoMode={handleChangeStereoMode}
          onStart={() => {
            soundRef.current?.unlock();
            resetLessonFlowState(activeMissionId);
            setPhase('playing');
          }}
          onOpenMenu={() => {
            setPauseTab('missions');
            setPhase('paused');
          }}
          onJumpGrade={handleJumpGrade}
          onJumpFinale={() => {
            soundRef.current?.unlock();
            handleSelectMission('grand_finale');
          }}
          onToggleFullscreen={handleToggleFullscreen}
        />
      )}

      {phase === 'playing' && !pendingGrade && (
        <Hud
          mission={activeMission}
          lessonFlow={lessonFlow}
          elementState={elementState}
          averageGradeText={averageGrade.count > 0 ? averageGrade.avg.toFixed(2) : '—'}
          muted={muted}
          animPlaying={animPlaying}
          isFullscreen={isFullscreen}
          stereoMode={stereoMode}
          onChangeStereoMode={handleChangeStereoMode}
          introActive={introActive}
          introProgress={introProgress}
          revealActive={revealActive}
          revealKind={revealKind}
          revealProgress={revealProgress}
          stepIndex={stepIndex}
          score={score}
          stepResolved={stepResolved}
          wrongOptions={wrongOptions}
          chosenCorrectOption={chosenCorrectOption}
          feedbackPill={feedbackPill}
          onSkipIntro={handleSkipIntro}
          onSkipReveal={() => finishReveal(revealKind)}
          onChooseOption={handleChooseOption}
          onToggleMute={handleToggleMute}
          onToggleAnimPlaying={() => setAnimPlaying((p) => !p)}
          onToggleFullscreen={handleToggleFullscreen}
          onPause={(tab = 'missions') => {
            setPauseTab(tab);
            setPhase('paused');
          }}
        />
      )}

      {phase === 'playing' && pendingGrade && (
        <GradebookModal
          mode="summary"
          lessonGrade={pendingGrade}
          average={averageGrade}
          missions={MISSIONS}
          gradebook={progress.gradebook}
          hasNextLesson={
            pendingGrade.missionId !== 'grand_finale' &&
            getNextMissionId(pendingGrade.missionId) !== null
          }
          onNextLesson={handleNextAfterGrade}
          onReplayLesson={() => {
            setPendingGrade(null);
            resetLessonFlowState(pendingGrade.missionId);
          }}
          onOpenGradebookMenu={() => {
            setPendingGrade(null);
            setPauseTab('gradebook');
            setPhase('paused');
          }}
          onSelectMission={handleSelectMission}
        />
      )}

      {phase === 'paused' && (
        <PauseMenu
          episodes={EPISODES}
          missions={MISSIONS}
          activeMissionId={activeMissionId}
          completedMissions={progress.completedMissions}
          gradebook={progress.gradebook}
          initialTab={pauseTab}
          stereoMode={stereoMode}
          stereoDepth={stereoDepth}
          onChangeStereoMode={handleChangeStereoMode}
          onChangeStereoDepth={handleChangeStereoDepth}
          onResume={() => setPhase('playing')}
          onRestart={handleRestart}
          onTitle={() => {
            setPendingGrade(null);
            setDiplomaGradebookOpen(false);
            setPhase('title');
          }}
          onSelectMission={handleSelectMission}
        />
      )}

      {phase === 'gameover' && (
        <>
          <ResultsScreen
            items={rubricResult.items}
            total={rubricResult.total}
            maxTotal={rubricResult.maxTotal}
            completedCount={progress.completedMissions.length}
            totalLessons={MISSIONS.length}
            averageGrade={averageGrade}
            failed={progress.finaleFailed}
            onPlayAgain={handleRestart}
            onOpenGradebook={() => setDiplomaGradebookOpen(true)}
          />
          {diplomaGradebookOpen && (
            <GradebookModal
              mode="overview"
              average={averageGrade}
              missions={MISSIONS}
              gradebook={progress.gradebook}
              onSelectMission={handleSelectMission}
              onClose={() => setDiplomaGradebookOpen(false)}
            />
          )}
        </>
      )}
    </>
  );

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#06101b]" data-stereo-mode={stereoMode}>
      <div ref={mountRef} className="fixed inset-0 h-full w-full" />

      {stereoMode === 'sbs' ? (
        /* RealD 3D / 3D TV Half-SBS: duplicate UI cleanly into BOTH halves at 0.5x horizontal scale
           so when the 3D TV stretches each half to 100% width, every word stays razor-sharp! */
        <>
          <div
            data-testid="sbs-eye-left"
            className="pointer-events-none fixed inset-y-0 left-0 z-20 w-1/2 overflow-hidden"
          >
            <div
              className="pointer-events-none relative h-full w-[200%] origin-top-left"
              style={{ transform: 'scaleX(0.5)' }}
            >
              {uiContent}
            </div>
          </div>
          <div
            data-testid="sbs-eye-right"
            aria-hidden="true"
            className="pointer-events-none fixed inset-y-0 left-1/2 z-20 w-1/2 overflow-hidden border-l border-cyan-400/25"
          >
            <div
              className="pointer-events-none relative h-full w-[200%] origin-top-left"
              style={{ transform: 'scaleX(0.5)' }}
            >
              {uiContent}
            </div>
          </div>
        </>
      ) : (
        uiContent
      )}
    </div>
  );
}
