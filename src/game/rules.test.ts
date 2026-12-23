import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_EPISODES, ALL_MISSIONS } from '../data/highSchoolMissions';
import {
  GRADE_LEVELS,
  MISSION_ORDER,
  SEASON_1_MISSION_ORDER,
  SEASON_2_MISSION_ORDER,
  SEASON_3_MISSION_ORDER,
  SHOWCASE_MISSION_ID,
  calculateAverageGrade,
  calculateBulgarianGrade,
  calculateRubricBreakdown,
  checkSequenceOrder,
  createInitialProgress,
  formatCountdown,
  getFirstMissionForGrade,
  getGradeForMission,
  getNextMissionId,
  getSceneKeyForMission,
  groupMissionsByEpisode,
} from './rules';
import type { RubricCriterion } from './types';

const TEST_RUBRIC: RubricCriterion[] = [
  { id: 'accuracy', label: 'Точност', max: 30, description: '' },
  { id: 'presentation', label: 'Уроци', max: 20, description: '' },
  { id: 'interactivity', label: 'Интерактивност', max: 25, description: '' },
  { id: 'visuals', label: 'Региони', max: 15, description: '' },
  { id: 'creativity', label: 'Финал', max: 10, description: '' },
];

test('all 46 lessons across Seasons 1-3 and Grand Finale exist with 5 quiz questions and interactive stages', () => {
  assert.equal(ALL_EPISODES.length, 4);
  assert.equal(ALL_MISSIONS.length, 46);
  assert.equal(SEASON_1_MISSION_ORDER.length, 16);
  assert.equal(SEASON_2_MISSION_ORDER.length, 14);
  assert.equal(SEASON_3_MISSION_ORDER.length, 16);
  assert.equal(MISSION_ORDER.length, 46);
  assert.deepEqual(GRADE_LEVELS, [8, 9, 10]);

  const seenIds = new Set<string>();
  const seenScenes = new Set<string>();

  for (const m of ALL_MISSIONS) {
    assert.ok(!seenIds.has(m.id), `Duplicate mission id: ${m.id}`);
    seenIds.add(m.id);

    const sceneKey = getSceneKeyForMission(m.id, m.sceneKey);
    assert.ok(!seenScenes.has(sceneKey), `Duplicate sceneKey: ${sceneKey}`);
    seenScenes.add(sceneKey);

    assert.equal(
      m.quiz.length,
      5,
      `Mission ${m.id} must have exactly 5 quiz questions, got ${m.quiz.length}`
    );
    assert.ok(m.miniGame, `Mission ${m.id} missing miniGame`);
    assert.ok(
      m.animationStages && m.animationStages.length >= 2,
      `Mission ${m.id} must have at least 2 animation stages`
    );

    if (m.id !== 'grand_finale') {
      assert.ok(
        m.animationStages.some((s) => s.isMistake === true),
        `Mission ${m.id} must include at least one funny 😭 mistake stage`
      );
    }
  }

  const grouped = groupMissionsByEpisode(ALL_MISSIONS);
  assert.equal(grouped.s1.length, 16);
  assert.equal(grouped.s2.length, 14);
  assert.equal(grouped.s3.length, 15);
  assert.equal(grouped.grand_finale.length, 1);
});

test('progression across Seasons 1, 2, 3 and Grand Finale works accurately', () => {
  assert.equal(SHOWCASE_MISSION_ID, 's8_1');
  assert.equal(checkSequenceOrder(['a', 'b', 'c'], ['a', 'b', 'c']), true);
  assert.equal(checkSequenceOrder(['a', 'c', 'b'], ['a', 'b', 'c']), false);

  assert.equal(getNextMissionId('s8_1'), 's8_2');
  assert.equal(getNextMissionId('s8_16'), 's9_1');
  assert.equal(getNextMissionId('s9_14'), 's10_1');
  assert.equal(getNextMissionId('s10_15'), 'grand_finale');
  assert.equal(getNextMissionId('grand_finale'), null);

  assert.equal(getGradeForMission('s8_6'), 8);
  assert.equal(getGradeForMission('s9_1'), 9);
  assert.equal(getGradeForMission('s10_15'), 10);
  assert.equal(getGradeForMission('grand_finale'), 10);

  assert.equal(getFirstMissionForGrade(8), 's8_1');
  assert.equal(getFirstMissionForGrade(9), 's9_1');
  assert.equal(getFirstMissionForGrade(10), 's10_1');
  assert.equal(formatCountdown(125), '02:05');
});

test('rubric scoring sums to 100 points on perfect 46-lesson completion', () => {
  const progress = createInitialProgress();
  progress.completedMissions = [...MISSION_ORDER];
  progress.visitedZones = ['s1', 's2', 's3', 'grand_finale'];
  progress.visitedLayers = [
    'troposphere',
    'stratosphere',
    'mesosphere',
    'thermosphere',
    'exosphere',
  ];
  progress.accuracyScore = 230;
  progress.accuracyMax = 230;
  progress.interactivityCount = 15;

  const result = calculateRubricBreakdown(progress, TEST_RUBRIC);
  assert.equal(result.maxTotal, 100);
  assert.equal(result.total, 100);
});

test('Bulgarian 2-6 grade calculation and average work accurately', () => {
  assert.equal(calculateBulgarianGrade(10, 10).value, 6);
  assert.equal(calculateBulgarianGrade(9, 10).label, 'Отличен 6');
  assert.equal(calculateBulgarianGrade(8, 10).value, 5);
  assert.equal(calculateBulgarianGrade(6, 10).value, 4);
  assert.equal(calculateBulgarianGrade(4, 10).value, 3);
  assert.equal(calculateBulgarianGrade(2, 10).value, 2);
  assert.equal(calculateBulgarianGrade(0, 10).label, 'Слаб 2');

  const avg = calculateAverageGrade({
    s8_1: {
      missionId: 's8_1',
      shortTitle: '8.1',
      correct: 5,
      total: 5,
      accuracyPct: 100,
      grade: 6,
      gradeLabel: 'Отличен 6',
      color: '#34d399',
    },
    s10_1: {
      missionId: 's10_1',
      shortTitle: '10.1',
      correct: 4,
      total: 5,
      accuracyPct: 80,
      grade: 5,
      gradeLabel: 'Много добър 5',
      color: '#38bdf8',
    },
  });
  assert.equal(avg.avg, 5.5);
  assert.equal(avg.label, 'Отличен 6');
  assert.equal(avg.count, 2);
});

test('all 46 lessons produce a 10-second intro and EXACTLY 10 unique, crisp, zero-emoji, zero-spoiler tasks', async () => {
  const { buildTenStepLessonFlow } = await import('./lessonFlow');
  const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
  const bannedTemplates = [
    'Към коя категория спада',
    'Вярно ли е следното твърдение',
    'Кой модел на анимацията показва',
    'Бърза проверка',
    'Защо сценарият',
  ];
  let nonZeroCorrectCount = 0;

  for (const m of ALL_MISSIONS) {
    const flow = buildTenStepLessonFlow(m);
    assert.equal(flow.introSubtitles.length, 3, `${m.id} must have 3 intro subtitles`);
    for (const sub of flow.introSubtitles) {
      assert.ok(sub.length > 10, `${m.id} intro subtitle too short`);
      assert.equal(emojiRegex.test(sub), false, `Emoji in intro subtitle of ${m.id}`);
    }

    assert.equal(flow.tasks.length, 10, `${m.id} must have EXACTLY 10 interactive tasks`);
    const seenPrompts = new Set<string>();

    for (let i = 0; i < flow.tasks.length; i++) {
      const t = flow.tasks[i];
      assert.ok(t.prompt.length > 5, `${m.id} task ${i} missing prompt`);
      assert.ok(!seenPrompts.has(t.prompt), `Duplicate prompt in ${m.id}: "${t.prompt}"`);
      seenPrompts.add(t.prompt);

      for (const banned of bannedTemplates) {
        assert.ok(
          !t.prompt.includes(banned),
          `Banned repetitive template "${banned}" found in ${m.id} task ${i}: "${t.prompt}"`
        );
      }

      assert.equal(emojiRegex.test(t.prompt), false, `Emoji in prompt of ${m.id} task ${i}`);
      assert.equal(emojiRegex.test(t.correctFeedback), false, `Emoji in correctFeedback of ${m.id} task ${i}`);
      assert.equal(emojiRegex.test(t.wrongFeedback), false, `Emoji in wrongFeedback of ${m.id} task ${i}`);

      assert.ok(t.options.length >= 2, `${m.id} task ${i} needs >= 2 options`);
      assert.ok(t.correctIndex >= 0 && t.correctIndex < t.options.length, `${m.id} task ${i} invalid correctIndex`);
      if (t.correctIndex !== 0) nonZeroCorrectCount++;

      // Wrong hint MUST NOT leak the correct answer text!
      const correctOpt = t.options[t.correctIndex].text.trim().toLowerCase();
      if (correctOpt.length >= 4) {
        assert.equal(
          t.wrongFeedback.toLowerCase().includes(correctOpt),
          false,
          `Spoiler leak in wrongFeedback for ${m.id} task ${i}: hint "${t.wrongFeedback}" reveals "${correctOpt}"`
        );
      }

      assert.equal(t.progressValue, Number(((i + 1) / 10).toFixed(2)), `${m.id} task ${i} progressValue mismatch`);
      assert.ok(t.targetStageIndex >= 0 && t.targetStageIndex < m.animationStages.length);
      assert.ok(t.disasterStageIndex >= 0 && t.disasterStageIndex < m.animationStages.length);

      for (const opt of t.options) {
        assert.ok(opt.text.length > 0, `Empty option text in ${m.id} task ${i}`);
        assert.ok(opt.effectId.length > 0, `Empty effectId in ${m.id} task ${i}`);
        assert.ok(opt.reactionText.length > 0, `Empty reactionText in ${m.id} task ${i}`);
        assert.equal(
          emojiRegex.test(opt.text),
          false,
          `Spoiler emoji found in unclicked option of ${m.id} task ${i}: "${opt.text}"`
        );
        assert.equal(
          emojiRegex.test(opt.reactionText),
          false,
          `Emoji found in reactionText of ${m.id} task ${i}: "${opt.reactionText}"`
        );
      }
    }

    assert.equal(seenPrompts.size, 10, `${m.id} must have 10 unique prompts`);
  }

  assert.ok(nonZeroCorrectCount > 150, `Expected shuffled answers across 460 tasks, got only ${nonZeroCorrectCount} non-zero`);
});

test('all 16 Grade 8 lessons use bespoke 1-to-1 effectIds and ParticleSwarmEngine smoothly morphs over 1.5s', async () => {
  const { buildTenStepLessonFlow, getEffectPayload } = await import('./lessonFlow');
  const { ParticleSwarmEngine, getParticleThemeForScene } = await import('./particleEngine');

  const expectedIds = [
    's8_1', 's8_2', 's8_3', 's8_4', 's8_5', 's8_6', 's8_7', 's8_8',
    's8_9', 's8_10', 's8_11', 's8_12', 's8_13', 's8_14', 's8_15', 's8_16',
  ];
  for (const id of expectedIds) {
    const m = ALL_MISSIONS.find((x) => x.id === id);
    assert.ok(m, `Missing mission ${id}`);
    const flow = buildTenStepLessonFlow(m);
    assert.equal(flow.tasks.length, 10);
    for (const task of flow.tasks) {
      assert.equal(task.options.length, 4, `${id} task ${task.id} must have 4 options`);
      for (let oi = 0; oi < task.options.length; oi++) {
        const payload = getEffectPayload(task, oi);
        assert.ok(
          payload.effectId.startsWith('s8_'),
          `Expected custom s8_ effectId in ${id}, got ${payload.effectId}`
        );
      }
    }
  }

  // ParticleSwarmEngine invariant checks
  assert.equal(getParticleThemeForScene('s8_shape'), 'rock');
  assert.equal(getParticleThemeForScene('s8_heat'), 'gas');
  assert.equal(getParticleThemeForScene('s8_water_cycle'), 'gas');
  assert.equal(getParticleThemeForScene('s8_winds'), 'water');
  assert.equal(getParticleThemeForScene('s8_climate'), 'crystal');

  const swarm = new ParticleSwarmEngine(220, 'rock');
  assert.equal(swarm.particles.length, 220);
  swarm.setTheme('water');
  assert.equal(swarm.particles.length, 220);
  assert.equal(swarm.theme, 'water');

  // 90 frames @ 60fps = 1.5s -> morphAlpha converges smoothly > 0.94
  swarm.triggerPulse(1);
  for (let f = 0; f < 90; f++) swarm.update(1 / 60, 1);
  assert.ok(swarm.morphAlpha > 0.94, `Expected morphAlpha > 0.94 after 1.5s, got ${swarm.morphAlpha}`);

  // Dissolve back out over 1.5s
  for (let f = 0; f < 90; f++) swarm.update(1 / 60, 0);
  assert.ok(swarm.morphAlpha < 0.06, `Expected morphAlpha < 0.06 after 1.5s dissolve, got ${swarm.morphAlpha}`);
});

test('all 14 Grade 9 lessons (s9_1..s9_14) use bespoke 1-to-1 effectIds', async () => {
  const { buildTenStepLessonFlow, getEffectPayload } = await import('./lessonFlow');
  const g9Ids = [
    's9_1', 's9_2', 's9_3', 's9_4', 's9_5', 's9_6', 's9_7',
    's9_8', 's9_9', 's9_10', 's9_11', 's9_12', 's9_13', 's9_14',
  ];
  for (const id of g9Ids) {
    const m = ALL_MISSIONS.find((x) => x.id === id);
    assert.ok(m, `Missing mission ${id}`);
    const flow = buildTenStepLessonFlow(m);
    assert.equal(flow.tasks.length, 10);
    for (const task of flow.tasks) {
      assert.equal(task.options.length, 4, `${id} task ${task.id} must have 4 options`);
      for (let oi = 0; oi < task.options.length; oi++) {
        const payload = getEffectPayload(task, oi);
        assert.ok(
          payload.effectId.startsWith('s9_'),
          `Expected custom s9_ effectId in ${id}, got ${payload.effectId}`
        );
      }
    }
  }
});

test('all 15 Grade 10 lessons (s10_1..s10_15) and grand_finale use bespoke 1-to-1 effectIds', async () => {
  const { buildTenStepLessonFlow, getEffectPayload } = await import('./lessonFlow');
  const g10Ids = [
    's10_1', 's10_2', 's10_3', 's10_4', 's10_5', 's10_6', 's10_7', 's10_8',
    's10_9', 's10_10', 's10_11', 's10_12', 's10_13', 's10_14', 's10_15', 'grand_finale',
  ];
  for (const id of g10Ids) {
    const m = ALL_MISSIONS.find((x) => x.id === id);
    assert.ok(m, `Missing mission ${id}`);
    const flow = buildTenStepLessonFlow(m);
    assert.equal(flow.tasks.length, 10);
    const prefix = id === 'grand_finale' ? 'gf_' : 's10_';
    for (const task of flow.tasks) {
      assert.equal(task.options.length, 4, `${id} task ${task.id} must have 4 options`);
      for (let oi = 0; oi < task.options.length; oi++) {
        const payload = getEffectPayload(task, oi);
        assert.ok(
          payload.effectId.startsWith(prefix),
          `Expected custom ${prefix} effectId in ${id}, got ${payload.effectId}`
        );
      }
    }
  }
});
