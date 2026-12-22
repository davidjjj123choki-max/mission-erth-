import type {
  AnimationSceneKey,
  AtmosphereLayer,
  BiomeType,
  BulgarianGrade,
  ElementForm,
  EpisodeId,
  GradeLevel,
  LessonGrade,
  MissionData,
  MissionId,
  MissionProgress,
  RubricBreakdownItem,
  RubricCriterion,
} from './types';

export const GRADE_LEVELS: GradeLevel[] = [8, 9, 10];

export const SEASON_1_MISSION_ORDER: MissionId[] = [
  's8_1', 's8_2', 's8_3', 's8_4', 's8_5', 's8_6', 's8_7', 's8_8',
  's8_9', 's8_10', 's8_11', 's8_12', 's8_13', 's8_14', 's8_15', 's8_16',
];

export const SEASON_2_MISSION_ORDER: MissionId[] = [
  's9_1', 's9_2', 's9_3', 's9_4', 's9_5', 's9_6', 's9_7', 's9_8',
  's9_9', 's9_10', 's9_11', 's9_12', 's9_13', 's9_14',
];

export const SEASON_3_MISSION_ORDER: MissionId[] = [
  's10_1', 's10_2', 's10_3', 's10_4', 's10_5', 's10_6', 's10_7', 's10_8',
  's10_9', 's10_10', 's10_11', 's10_12', 's10_13', 's10_14', 's10_15',
  'grand_finale',
];

export const MISSION_ORDER: MissionId[] = [
  ...SEASON_1_MISSION_ORDER,
  ...SEASON_2_MISSION_ORDER,
  ...SEASON_3_MISSION_ORDER,
];

export const SHOWCASE_MISSION_ID: MissionId = 's8_1';

export const EPISODE_ORDER: EpisodeId[] = ['s1', 's2', 's3', 'grand_finale'];

export function getGradeForEpisode(episodeId: EpisodeId): GradeLevel {
  if (episodeId === 's2') return 9;
  if (episodeId === 's3' || episodeId === 'grand_finale') return 10;
  return 8;
}

export function getGradeForMission(missionId: MissionId): GradeLevel {
  if (missionId.startsWith('s9_')) return 9;
  if (missionId.startsWith('s10_') || missionId === 'grand_finale') return 10;
  return 8;
}

export function getFirstMissionForGrade(grade: GradeLevel): MissionId {
  if (grade === 9) return 's9_1';
  if (grade === 10) return 's10_1';
  return 's8_1';
}

export function getGradeLabel(grade: GradeLevel): string {
  return `${grade}. клас`;
}

export function getSeasonTitle(grade: GradeLevel): string {
  if (grade === 8) return 'СЕЗОН 1: 8. КЛАС';
  if (grade === 9) return 'СЕЗОН 2: 9. КЛАС';
  return 'СЕЗОН 3: 10. КЛАС';
}

export function getSceneKeyForMission(
  _missionId: MissionId,
  explicitKey: AnimationSceneKey
): AnimationSceneKey {
  return explicitKey;
}

export function getDefaultElementFormForMission(missionId: MissionId): ElementForm {
  if (missionId === 's8_6') return 'water_drop';
  if (missionId === 's8_2' || missionId === 's8_1') return 'earth_orbit';
  if (missionId === 's8_4' || missionId === 's8_5' || missionId === 's8_8') return 'weather_balloon';
  if (missionId === 's8_7') return 'wind_current';
  if (missionId === 's8_9' || missionId === 's8_10' || missionId === 's8_11' || missionId === 's8_12') return 'ocean_current';
  if (missionId === 's8_13' || missionId === 's8_14' || missionId === 's8_15') return 'seismic_probe';
  if (missionId === 'grand_finale') return 'finale_avatar';
  return 'guardian_spirit';
}

export function getElementFormLabel(form: ElementForm): { name: string; color: string } {
  switch (form) {
    case 'water_drop': return { name: 'Капка вода', color: '#38bdf8' };
    case 'vapor': return { name: 'Водна пара', color: '#bae6fd' };
    case 'cloud': return { name: 'Облак (Купест)', color: '#e2e8f0' };
    case 'rain_cloud': return { name: 'Дъждовен облак', color: '#93c5fd' };
    case 'snowflake': return { name: 'Снежинка', color: '#e0f2fe' };
    case 'earth_orbit': return { name: 'Земя и орбита', color: '#38bdf8' };
    case 'weather_balloon': return { name: 'Метео-балон', color: '#60a5fa' };
    case 'wind_current': return { name: 'Въздушно течение', color: '#fde68a' };
    case 'ocean_current': return { name: 'Океанско течение', color: '#22d3ee' };
    case 'seismic_probe': return { name: 'Сеизмична сонда', color: '#fb923c' };
    case 'guardian_spirit': return { name: 'Изследовател', color: '#34d399' };
    case 'finale_avatar': return { name: 'Пазител на България и Земята', color: '#c084fc' };
  }
}

export function checkSequenceOrder(userOrder: string[], expectedOrder: string[]): boolean {
  if (userOrder.length !== expectedOrder.length) return false;
  return userOrder.every((id, idx) => id === expectedOrder[idx]);
}

/**
 * Computes official Bulgarian school grade (Слаб 2 .. Отличен 6) from accuracy.
 */
export function calculateBulgarianGrade(correct: number, total: number): BulgarianGrade {
  const ratio = total > 0 ? Math.max(0, Math.min(1, correct / total)) : 0;
  if (ratio >= 0.9) return { value: 6, label: 'Отличен 6', shortLabel: '6', color: '#34d399' };
  if (ratio >= 0.75) return { value: 5, label: 'Много добър 5', shortLabel: '5', color: '#38bdf8' };
  if (ratio >= 0.58) return { value: 4, label: 'Добър 4', shortLabel: '4', color: '#fbbf24' };
  if (ratio >= 0.4) return { value: 3, label: 'Среден 3', shortLabel: '3', color: '#fb923c' };
  return { value: 2, label: 'Слаб 2', shortLabel: '2', color: '#f87171' };
}

export function calculateAverageGrade(
  gradebook: Partial<Record<MissionId, LessonGrade>>
): { avg: number; label: string; color: string; count: number } {
  const entries = Object.values(gradebook).filter(Boolean) as LessonGrade[];
  if (entries.length === 0) {
    return { avg: 0, label: 'Няма оценки', color: '#94a3b8', count: 0 };
  }
  const sum = entries.reduce((acc, g) => acc + g.grade, 0);
  const avg = Math.round((sum / entries.length) * 100) / 100;
  if (avg >= 5.5) return { avg, label: 'Отличен 6', color: '#34d399', count: entries.length };
  if (avg >= 4.5) return { avg, label: 'Много добър 5', color: '#38bdf8', count: entries.length };
  if (avg >= 3.5) return { avg, label: 'Добър 4', color: '#fbbf24', count: entries.length };
  if (avg >= 2.5) return { avg, label: 'Среден 3', color: '#fb923c', count: entries.length };
  return { avg, label: 'Слаб 2', color: '#f87171', count: entries.length };
}

export function createInitialProgress(): MissionProgress {
  return {
    completedMissions: [],
    calibratedBeacons: [],
    visitedLayers: ['troposphere'],
    accuracyScore: 0,
    accuracyMax: 0,
    interactivityCount: 0,
    visitedZones: ['s1'],
    ozoneActive: false,
    rainbowActive: false,
    finaleTimeRemaining: 180,
    finaleFailed: false,
    gradebook: {},
  };
}

export function getNextMissionId(current: MissionId): MissionId | null {
  const idx = MISSION_ORDER.indexOf(current);
  if (idx === -1 || idx >= MISSION_ORDER.length - 1) return null;
  return MISSION_ORDER[idx + 1];
}

export function groupMissionsByEpisode(
  missions: MissionData[]
): Record<EpisodeId, MissionData[]> {
  const grouped: Record<EpisodeId, MissionData[]> = {
    s1: [],
    s2: [],
    s3: [],
    grand_finale: [],
  };
  for (const m of missions) {
    if (grouped[m.episodeId]) grouped[m.episodeId].push(m);
  }
  return grouped;
}

export function calculateRubricBreakdown(
  progress: MissionProgress,
  rubric: RubricCriterion[]
): { items: RubricBreakdownItem[]; total: number; maxTotal: number } {
  const completedCount = new Set(progress.completedMissions).size;
  const totalMissions = MISSION_ORDER.length;
  const visitedZonesCount = new Set(progress.visitedZones).size;
  const visitedLayersCount = new Set(progress.visitedLayers).size;

  const accuracyRatio =
    progress.accuracyMax > 0
      ? Math.min(1, progress.accuracyScore / progress.accuracyMax)
      : completedCount > 0
      ? 0.85
      : 0;

  const scoresById: Record<RubricCriterion['id'], number> = {
    accuracy: Math.round(accuracyRatio * 30),
    presentation: Math.round((completedCount / totalMissions) * 20),
    interactivity: Math.min(25, Math.round(Math.min(1, (progress.interactivityCount + visitedLayersCount) / 14) * 25)),
    visuals: Math.min(15, Math.round(Math.min(1, visitedZonesCount / EPISODE_ORDER.length) * 15)),
    creativity: progress.completedMissions.includes('grand_finale')
      ? 10
      : Math.min(6, Math.round((completedCount / totalMissions) * 6)),
  };

  const items: RubricBreakdownItem[] = rubric.map((crit) => {
    const earned = Math.max(0, Math.min(crit.max, scoresById[crit.id]));
    return { id: crit.id, label: crit.label, earned, max: crit.max };
  });

  const total = items.reduce((acc, item) => acc + item.earned, 0);
  const maxTotal = items.reduce((acc, item) => acc + item.max, 0);
  return { items, total, maxTotal };
}

export function formatCountdown(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function isCloudRainAltitudeValid(altitudeMeters: number): boolean {
  return altitudeMeters >= 1500 && altitudeMeters <= 3800;
}

export function isAxialTiltCorrect(tiltDeg: number): boolean {
  return Math.abs(tiltDeg - 23.5) <= 1.2;
}

export function classifyBiome(x: number, z: number, height: number): BiomeType {
  if (height < 0.25) return 'ocean';
  if (height > 17.5) return 'snow';
  if (height > 11.2) return 'rock';
  if (height < 1.85) return 'sand';
  if (Math.hypot(x - 48, z + 10) < 17) return 'volcano';
  return 'grass';
}

export function getAtmosphereLayerAtAltitude(
  altitude: number,
  layers: AtmosphereLayer[]
): { layer: AtmosphereLayer; index: number } {
  for (let i = 0; i < layers.length; i++) {
    const layer = layers[i];
    if (altitude >= layer.worldYMin && altitude < layer.worldYMax) {
      return { layer, index: i };
    }
  }
  const lastIdx = Math.max(0, layers.length - 1);
  return { layer: layers[lastIdx], index: lastIdx };
}
