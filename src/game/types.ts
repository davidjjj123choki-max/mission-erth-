export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';

export type GradeLevel = 8 | 9 | 10;

export type EpisodeId = 's1' | 's2' | 's3' | 'grand_finale';

export type MissionId =
  | 's8_1' | 's8_2' | 's8_3' | 's8_4' | 's8_5' | 's8_6' | 's8_7' | 's8_8'
  | 's8_9' | 's8_10' | 's8_11' | 's8_12' | 's8_13' | 's8_14' | 's8_15' | 's8_16'
  | 's9_1' | 's9_2' | 's9_3' | 's9_4' | 's9_5' | 's9_6' | 's9_7' | 's9_8'
  | 's9_9' | 's9_10' | 's9_11' | 's9_12' | 's9_13' | 's9_14'
  | 's10_1' | 's10_2' | 's10_3' | 's10_4' | 's10_5' | 's10_6' | 's10_7' | 's10_8'
  | 's10_9' | 's10_10' | 's10_11' | 's10_12' | 's10_13' | 's10_14' | 's10_15'
  | 'grand_finale';

export type AnimationSceneKey =
  // Season 1: 8th Grade (16 unique scenes)
  | 's8_shape' | 's8_motion' | 's8_spheres' | 's8_atmosphere'
  | 's8_heat' | 's8_water_cycle' | 's8_winds' | 's8_climate'
  | 's8_ocean_salt' | 's8_ocean_move' | 's8_glaciers' | 's8_rivers'
  | 's8_lithosphere' | 's8_tectonics' | 's8_landforms' | 's8_biosphere'
  // Season 2: 9th Grade (14 unique scenes)
  | 's9_polmap' | 's9_gov' | 's9_orgs' | 's9_pop_move'
  | 's9_pop_struct' | 's9_cities' | 's9_economy' | 's9_primary'
  | 's9_secondary' | 's9_tertiary' | 's9_eur_asia' | 's9_americas'
  | 's9_afr_aus' | 's9_global'
  // Season 3: 10th Grade Bulgaria (15 unique scenes + grand finale)
  | 's10_borders' | 's10_relief' | 's10_minerals' | 's10_climate'
  | 's10_waters' | 's10_soils' | 's10_parks' | 's10_pop'
  | 's10_settlements' | 's10_gov_econ' | 's10_agri' | 's10_energy'
  | 's10_transport' | 's10_south' | 's10_north' | 'grand_finale';

export interface AnimationStageDef {
  id: string;
  label: string;
  shortNote: string;
  value: number; // 0..1 normalized parameter driving the 2D animation
  isMistake?: boolean; // Triggers funny 😭 visual mistake animation in canvas!
  isCorrect?: boolean; // Highlights ✨ mastery state
}

export type BiomeType = 'ocean' | 'sand' | 'grass' | 'forest' | 'rock' | 'snow' | 'volcano' | 'glacier';

export type ElementForm =
  | 'water_drop'
  | 'vapor'
  | 'cloud'
  | 'rain_cloud'
  | 'snowflake'
  | 'earth_orbit'
  | 'weather_balloon'
  | 'wind_current'
  | 'ocean_current'
  | 'seismic_probe'
  | 'guardian_spirit'
  | 'finale_avatar';

export interface BulgarianGrade {
  value: 2 | 3 | 4 | 5 | 6;
  label: string;
  shortLabel: string;
  color: string;
}

export interface LessonGrade {
  missionId: MissionId;
  shortTitle: string;
  correct: number;
  total: number;
  accuracyPct: number;
  grade: 2 | 3 | 4 | 5 | 6;
  gradeLabel: string;
  color: string;
}

export interface ElementSceneState {
  form: ElementForm;
  temperatureC: number;
  virtualAltitudeM: number;
  pressureHpa: number;
  axialTiltDeg: number;
  orbitSpeed: number;
  oceanTempBalance: number;
  tectonicPush: number;
  magmaPressure: number;
  forestHealth: number;
  plasticCleaned: boolean;
  ozoneSealed: boolean;
  rainPouring: boolean;
  snowMorph: boolean;
  stageParam: number;
  stageIndex: number;
  mistakeActive: boolean;
  mistakeText: string;
  mistakeTimer: number;
  sparkleActive: boolean;
  sparkleTimer: number;
  introActive: boolean;
  introProgress: number; // 0..1 over 10 seconds
  stepIndex: number;     // 0..9 during interactive tasks
  stepTotal: number;     // 10
  disasterStageIndex: number; // which visual disaster index to render on wrong choice
  revealActive: boolean; // true during full-screen animated reveal AFTER answering
  revealKind: 'idle' | 'correct' | 'wrong';
  revealProgress: number; // 0..1 over reveal duration
  activeEffectId: string;     // exact 1-to-1 effectId sent from clicked option to Canvas renderer
  activeReactionText: string; // exact reaction text matching the clicked option
  stereoMode?: StereoMode;
  stereoDepth?: number; // 0..100 slider controlling stereoscopic parallax strength
}

export type StereoMode = '2d' | 'sbs' | 'anaglyph';

export type ParticleTheme = 'rock' | 'water' | 'gas' | 'crystal';

export interface TaskOption {
  text: string;         // clean Bulgarian button label (zero emojis!)
  effectId: string;     // exact 1-to-1 Canvas animation effect triggered by clicking THIS option
  reactionText: string; // concise cause-and-effect Bulgarian reaction caption (zero spoilers on wrong!)
}

export interface InteractiveTask {
  id: string;
  prompt: string;
  options: TaskOption[];      // EXACTLY 1-to-1 effectId + reactionText on every option!
  correctIndex: number;       // shuffled deterministically
  correctFeedback: string;    // clean Bulgarian feedback shown in top pill
  wrongFeedback: string;      // clean Bulgarian feedback shown in top pill (non-spoiler hint)
  targetStageIndex: number;   // default canvas visual stage to advance to on correct answer
  disasterStageIndex: number; // fallback canvas disaster stage
  progressValue: number;      // 0.1..1.0 evolving scene progress
}

export interface LessonFlowData {
  introSubtitles: [string, string, string]; // 3 timed subtitles across 10s intro
  tasks: InteractiveTask[];                 // EXACTLY 10 sequential interactive tasks
}

export interface RubricCriterion {
  id: 'accuracy' | 'presentation' | 'interactivity' | 'visuals' | 'creativity';
  label: string;
  max: number;
  description: string;
}

export interface EpisodeData {
  id: EpisodeId;
  grade: GradeLevel;
  title: string;
  lessons: string;
  accentColor: string;
}

export interface QuizQuestion {
  q: string;
  options: string[];
  correct: number;
}

export interface OrderMiniGame {
  kind: 'order';
  title: string;
  instruction: string;
  items: { id: string; label: string; detail?: string }[];
  correctOrder: string[];
}

export interface MatchMiniGame {
  kind: 'match';
  title: string;
  instruction: string;
  categories: { id: string; label: string }[];
  items: { id: string; label: string; clue: string; correctCategory: string }[];
}

export interface WeatherMiniGame {
  kind: 'weather';
  title: string;
  instruction: string;
  symbols: { id: string; label: string }[];
  cities: {
    id: string;
    name: string;
    region: string;
    temp: string;
    clue: string;
    correctSymbol: string;
  }[];
}

export interface EscapeRoomMiniGame {
  kind: 'escape';
  title: string;
  instruction: string;
  stages: {
    id: string;
    title: string;
    question: string;
    options: string[];
    correct: number;
    digit: string;
  }[];
}

export type MiniGameData =
  | OrderMiniGame
  | MatchMiniGame
  | WeatherMiniGame
  | EscapeRoomMiniGame;

export interface AtmosphereLayer {
  id: string;
  name: string;
  altitudeLabel: string;
  worldYMin: number;
  worldYMax: number;
  color: string;
}

export interface CustomLessonTask {
  id: string;
  prompt: string;
  options: TaskOption[];
  correctIndex: number;
  correctFeedback: string;
  wrongFeedback: string;
  targetStageIndex: number;
  disasterStageIndex: number;
}

export interface MissionData {
  id: MissionId;
  episodeId: EpisodeId;
  grade: GradeLevel;
  sceneKey: AnimationSceneKey;
  animationStages: AnimationStageDef[];
  code: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  briefing: string;
  maxPoints: number;
  effectOnComplete?: 'ozone' | 'rainbow' | 'earth_sync' | 'volcano_calm' | 'finale';
  miniGame: MiniGameData;
  quiz: QuizQuestion[];
  customTasks?: CustomLessonTask[];
}

export interface MissionProgress {
  completedMissions: MissionId[];
  calibratedBeacons: string[];
  visitedLayers: string[];
  accuracyScore: number;
  accuracyMax: number;
  interactivityCount: number;
  visitedZones: EpisodeId[];
  ozoneActive: boolean;
  rainbowActive: boolean;
  finaleTimeRemaining: number;
  finaleFailed: boolean;
  gradebook: Partial<Record<MissionId, LessonGrade>>;
}

export interface RubricBreakdownItem {
  id: RubricCriterion['id'];
  label: string;
  earned: number;
  max: number;
}
