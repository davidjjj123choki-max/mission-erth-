import type {
  InteractiveTask,
  LessonFlowData,
  MissionData,
  TaskOption,
} from './types';

/**
 * Strips all Unicode emojis and pictographs so UI controls, choices,
 * prompts, and feedback stay 100% crisp AAA Sci-Fi text.
 */
export function stripEmojis(text: string): string {
  return text
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]+/gu, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function hashStr(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/** Deterministically shuffles TaskOption[] while keeping exact 1-to-1 effectId & reactionText binding. */
export function shuffleOptions(
  options: TaskOption[],
  correctIndex: number,
  seed: string
): { options: TaskOption[]; correctIndex: number } {
  const clean: TaskOption[] = options.map((o) => ({
    text: stripEmojis(o.text),
    effectId: o.effectId,
    reactionText: stripEmojis(o.reactionText),
  }));
  const tagged = clean.map((opt, idx) => ({ opt, isCorrect: idx === correctIndex }));

  let s = hashStr(seed) || 1;
  const nextRand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };

  for (let i = tagged.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [tagged[i], tagged[j]] = [tagged[j], tagged[i]];
  }

  return {
    options: tagged.map((t) => t.opt),
    correctIndex: tagged.findIndex((t) => t.isCorrect),
  };
}

/** Returns exact 1-to-1 visual effect payload triggered by clicking optionIndex on task. */
export function getEffectPayload(
  task: InteractiveTask,
  optionIndex: number
): { effectId: string; reactionText: string; isCorrect: boolean; stageIndex: number } {
  const safeIndex = Math.min(Math.max(0, optionIndex), Math.max(0, task.options.length - 1));
  const chosen = task.options[safeIndex];
  const isCorrect = safeIndex === task.correctIndex;
  const fallbackStage = isCorrect ? task.targetStageIndex : task.disasterStageIndex;

  if (!chosen) {
    return {
      effectId: `stage:${fallbackStage}`,
      reactionText: isCorrect ? task.correctFeedback : task.wrongFeedback,
      isCorrect,
      stageIndex: fallbackStage,
    };
  }

  // Legacy stage-coded options carry explicit stage index inside effectId ("stage:N")
  let stageIndex = fallbackStage;
  if (chosen.effectId.startsWith('stage:')) {
    const parsed = Number.parseInt(chosen.effectId.slice('stage:'.length), 10);
    if (Number.isFinite(parsed) && parsed >= 0) {
      stageIndex = parsed;
    }
  }

  return {
    effectId: chosen.effectId,
    reactionText: chosen.reactionText || (isCorrect ? task.correctFeedback : task.wrongFeedback),
    isCorrect,
    stageIndex,
  };
}

/**
 * Sanitizes a wrong-answer hint so it NEVER leaks the correct option text.
 */
function ensureNonSpoilerHint(hint: string, correctOption: string, fallback: string): string {
  const cleanHint = stripEmojis(hint);
  const cleanCorrect = stripEmojis(correctOption).toLowerCase();
  if (!cleanHint) return fallback;
  if (cleanCorrect.length >= 4 && cleanHint.toLowerCase().includes(cleanCorrect)) {
    return fallback;
  }
  if (cleanCorrect.split(/\s+/).length === 1 && cleanCorrect.length >= 5) {
    if (cleanHint.toLowerCase().includes(cleanCorrect)) return fallback;
  }
  return cleanHint;
}

const GENERIC_NON_SPOILER_HINTS = [
  'Не съвсем — сравни внимателно природните закони на екрана!',
  'Още веднъж — обърни внимание на мащаба и посоката на процеса.',
  'Помисли за причината, която движи това явление в природата.',
  'Близо си — провери коя величина или зона отговаря на факта.',
  'Погледни анимацията — този избор нарушава баланса на системата!',
  'Не е това — спомни си ключевия рекорд или граница от урока.',
];

function pickGenericHint(seed: string): string {
  return GENERIC_NON_SPOILER_HINTS[hashStr(seed) % GENERIC_NON_SPOILER_HINTS.length];
}

function wrapLegacyOptions(
  rawOptions: string[],
  correctIndex: number,
  correctStageIdx: number,
  disasterStageIdx: number,
  correctReaction: string,
  wrongReaction: string
): TaskOption[] {
  return rawOptions.map((text, idx) => {
    const isCorrect = idx === correctIndex;
    const stageIdx = isCorrect ? correctStageIdx : disasterStageIdx;
    return {
      text: stripEmojis(text),
      effectId: `stage:${stageIdx}`,
      reactionText: stripEmojis(isCorrect ? correctReaction : wrongReaction),
    };
  });
}

/** Builds crisp 10-second Bulgarian story intro subtitles for any lesson. */
function buildIntroSubtitles(m: MissionData): [string, string, string] {
  const titleClean = stripEmojis(m.title);
  const briefClean = stripEmojis(m.briefing);

  switch (m.id) {
    case 's8_1':
      return [
        'Слънцето държи Земята в тясната обитаема зона на Слънчевата система.',
        'Огромният Юпитер пази планетата от космически скали и комети.',
        'Провери как всяка орбита променя съдбата на океаните в 10 стъпки.',
      ];
    case 's8_2':
      return [
        'Преди 4,5 милиарда години космически скали се слепват от гравитацията.',
        'Въртенето леко сплесква полюсите и оформя истинския геоид.',
        'Сравни куб, диск, гигантска планета и реалните размери на Земята.',
      ];
    case 's8_3':
      return [
        'На всеки 24 часа Земята завърта континентите от тъмнина към светлина.',
        'Околоосното въртене ражда деня, нощта, часовите пояси и Кориолис.',
        'Провери какво става, ако въртенето спре, се ускори или се обърне.',
      ];
    case 's8_4':
      return [
        'Наклонът от 23,5° води планетата през четири балансирани сезона.',
        'Равноденствията и слънцестоенията сменят ъгъла на слънчевите лъчи.',
        'Изпробвай какъв свят настава при 0° и 90° наклон на оста.',
      ];
    case 's8_5':
      return [
        'Атмосферата е невидим щит от азот, кислород и защитен озонов слой.',
        'Тя изгаря метеоритите, спира UV лъчите и пази топлинния баланс.',
        'Виж ефекта на парниковия газ, озоновата дупка и тънкия въздух.',
      ];
    case 's8_6':
      return [
        'Разликата в атмосферното налягане задвижва ветрове над целия глобус.',
        'Силата на Кориолис завърта циклоните обратно на часовниковата стрелка.',
        'Анализирай пасати, мусони, циклони и антициклони в 10 стъпки.',
      ];
    case 's8_7':
      return [
        'Слънцето изпарява вода от океаните и я вдига високо като пара.',
        'Охлаждането ражда мощни купесто-дъждовни облаци, дъжд, град и сняг.',
        'Проследи всяка фаза на водния кръговрат и валежите над планините.',
      ];
    case 's8_8':
      return [
        'Географската ширина подрежда поясите от горещия екватор до полюсите.',
        'Океани, течения и релеф рисуват растителността и температурите.',
        'Подреди климатичните пояси и провери последиците от обърнат климат.',
      ];
    case 'grand_finale':
      return [
        'Знанията от 8., 9. и 10. клас се обединяват в едно финално изпитание.',
        'Всяко твое решение активира глобална симулация на планетата и България.',
        'Премини 10-те финални въпроса и отключи официалната си диплома.',
      ];
    default:
      break;
  }

  if (m.grade === 8) {
    return [
      `Природна симулация: ${titleClean}.`,
      briefClean,
      'Избери отговор, за да активираш пълноекранната реакция на природата.',
    ];
  }
  if (m.grade === 9) {
    return [
      `Световен фокус: ${titleClean}.`,
      briefClean,
      'Всеки отговор задейства визуална сцена на картата на света.',
    ];
  }
  return [
    `Експедиция в България: ${titleClean}.`,
    briefClean,
    'Провери фактите за родината и виж живата реакция на картата.',
  ];
}

/**
 * Generates EXACTLY 10 sharp, non-repetitive, zero-spoiler interactive tasks
 * for every lesson across Seasons 1, 2, 3, and Grand Finale.
 * Every option has a mandatory 1-to-1 `effectId` and `reactionText`.
 */
export function buildTenStepLessonFlow(m: MissionData): LessonFlowData {
  const stages = m.animationStages;
  const correctStageIdx = Math.max(
    0,
    stages.findIndex((s) => s.isCorrect) !== -1
      ? stages.findIndex((s) => s.isCorrect)
      : stages.length - 1
  );
  const mistakeIndices = stages
    .map((s, idx) => (s.isMistake ? idx : -1))
    .filter((idx) => idx !== -1);
  const fallbackDisaster = mistakeIndices.length > 0 ? mistakeIndices[0] : 0;

  const pickDisaster = (step: number) =>
    mistakeIndices.length > 0
      ? mistakeIndices[step % mistakeIndices.length]
      : fallbackDisaster;

  const rawTasks: Omit<InteractiveTask, 'progressValue'>[] = [];
  const usedPrompts = new Set<string>();

  const pushTask = (
    id: string,
    prompt: string,
    options: TaskOption[],
    correctIndex: number,
    correctFeedback: string,
    wrongHint: string,
    targetStageIdx = correctStageIdx,
    disasterStageIdx?: number
  ) => {
    const cleanPrompt = stripEmojis(prompt);
    if (usedPrompts.has(cleanPrompt) || options.length < 2) return;
    usedPrompts.add(cleanPrompt);
    const correctOptionRaw = options[correctIndex]?.text ?? '';
    const safeHint = ensureNonSpoilerHint(
      wrongHint,
      correctOptionRaw,
      pickGenericHint(`${m.id}_${id}`)
    );
    const shuffled = shuffleOptions(options, correctIndex, `${m.id}_${id}_${rawTasks.length}`);
    rawTasks.push({
      id,
      prompt: cleanPrompt,
      options: shuffled.options,
      correctIndex: shuffled.correctIndex,
      correctFeedback: stripEmojis(correctFeedback),
      wrongFeedback: safeHint,
      targetStageIndex: Math.min(Math.max(0, targetStageIdx), stages.length - 1),
      disasterStageIndex:
        disasterStageIdx !== undefined
          ? Math.min(Math.max(0, disasterStageIdx), stages.length - 1)
          : pickDisaster(rawTasks.length),
    });
  };

  // 0) Priority: handcrafted per-lesson customTasks with true 1-to-1 effectId per option
  if (m.customTasks && m.customTasks.length > 0) {
    m.customTasks.forEach((ct, idx) => {
      pushTask(
        ct.id || `${m.id}_ct_${idx}`,
        ct.prompt,
        ct.options,
        ct.correctIndex,
        ct.correctFeedback,
        ct.wrongFeedback,
        ct.targetStageIndex,
        ct.disasterStageIndex
      );
    });
  } else {
    // 1) All 5 real textbook quiz questions (direct, short, non-spoiler hints!)
    m.quiz.forEach((q, qi) => {
      const cleanWrongHints = [
        'Не съвсем — помисли коя причина движи това явление!',
        'Погледни анимацията — този вариант нарушава реалния баланс.',
        'Опитай пак — потърси точния факт или рекорд от учебника.',
        'Близо си — провери мащаба или географското разположение.',
        'Внимавай — този избор е често срещана географска заблуда.',
      ];
      const okMsg = 'Точен отговор! Виж как сцената оживява.';
      const wrongHint = cleanWrongHints[qi % cleanWrongHints.length];
      const disIdx = pickDisaster(qi);
      pushTask(
        `${m.id}_q_${qi}`,
        q.q,
        wrapLegacyOptions(q.options, q.correct, correctStageIdx, disIdx, okMsg, wrongHint),
        q.correct,
        okMsg,
        wrongHint,
        correctStageIdx,
        disIdx
      );
    });

    // 2) Turn mini-game elements into crisp, natural single-sentence questions
    const mg = m.miniGame;
    if (mg.kind === 'match') {
      const catLabels = mg.categories.map((c) => stripEmojis(c.label));
      mg.items.forEach((it, ii) => {
        const ci = mg.categories.findIndex((c) => c.id === it.correctCategory);
        if (ci === -1) return;
        const promptVariants = [
          `Защо явлението „${stripEmojis(it.label)}“ се обяснява точно чрез следното?`,
          `Кой механизъм стои зад „${stripEmojis(it.label)}“ — ${stripEmojis(it.clue)}?`,
          `Кой процес поражда „${stripEmojis(it.label)}“ в природата или обществото?`,
        ];
        const okMsg = 'Браво! Причинно-следствената връзка е напълно точна.';
        const wrongHint = `Помисли за причината: ${stripEmojis(it.clue)}.`;
        const disIdx = pickDisaster(ii + 1);
        pushTask(
          `${m.id}_match_${ii}`,
          promptVariants[ii % promptVariants.length],
          wrapLegacyOptions(catLabels, ci, correctStageIdx, disIdx, okMsg, wrongHint),
          ci,
          okMsg,
          wrongHint,
          correctStageIdx,
          disIdx
        );
      });
    } else if (mg.kind === 'order') {
      const itemById = new Map(mg.items.map((it) => [it.id, stripEmojis(it.label)]));
      const allLabels = mg.items.map((it) => stripEmojis(it.label));
      mg.correctOrder.forEach((expectedId, pos) => {
        const expectedLabel = itemById.get(expectedId);
        if (!expectedLabel) return;
        const ci = allLabels.indexOf(expectedLabel);
        if (ci === -1) return;
        const promptText =
          pos === 0
            ? `Какво отключва началото на процеса „${stripEmojis(mg.title)}“?`
            : pos === mg.correctOrder.length - 1
            ? `До какъв краен резултат води веригата „${stripEmojis(mg.title)}“?`
            : `Кой етап настъпва непосредствено като стъпка ${pos + 1} в „${stripEmojis(mg.title)}“?`;
        const okMsg = `Отлично! Причина и следствие на етап ${pos + 1} съвпадат.`;
        const wrongHint = 'Проследи кое се случва първо и какво го поражда!';
        const disIdx = pickDisaster(pos);
        pushTask(
          `${m.id}_ord_${pos}`,
          promptText,
          wrapLegacyOptions(allLabels, ci, correctStageIdx, disIdx, okMsg, wrongHint),
          ci,
          okMsg,
          wrongHint,
          correctStageIdx,
          disIdx
        );
      });
    } else if (mg.kind === 'weather') {
      const symLabels = mg.symbols.map((s) => stripEmojis(s.label));
      mg.cities.forEach((c, ciIdx) => {
        const correctSym = mg.symbols.findIndex((s) => s.id === c.correctSymbol);
        if (correctSym === -1) return;
        const okMsg = `Точна прогноза за ${stripEmojis(c.name)}!`;
        const wrongHint = `Подсказка за ${stripEmojis(c.name)}: ${stripEmojis(c.clue)}.`;
        const disIdx = pickDisaster(ciIdx);
        pushTask(
          `${m.id}_wx_${ciIdx}`,
          `Какво време би настъпило в ${stripEmojis(c.name)}, ако термометърът показва ${stripEmojis(c.temp)}?`,
          wrapLegacyOptions(symLabels, correctSym, correctStageIdx, disIdx, okMsg, wrongHint),
          correctSym,
          okMsg,
          wrongHint,
          correctStageIdx,
          disIdx
        );
      });
    } else if (mg.kind === 'escape') {
      mg.stages.forEach((st, si) => {
        const okMsg = `Ключ ${si + 1} отключен! Цифра от кода: ${st.digit}.`;
        const wrongHint = `Ключът остава заключен — провери условието на „${stripEmojis(st.title)}“!`;
        pushTask(
          `${m.id}_esc_${si}`,
          stripEmojis(st.question),
          wrapLegacyOptions(st.options, st.correct, correctStageIdx, 0, okMsg, wrongHint),
          st.correct,
          okMsg,
          wrongHint,
          correctStageIdx,
          0
        );
      });
    }

    // 3) Cause-and-effect scenario questions from animationStages
    const correctSt = stages[correctStageIdx];
    const mistakeSts = stages.filter((s) => s.isMistake);

    if (rawTasks.length < 10 && mistakeSts.length > 0 && correctSt) {
      const okMsg = 'Блестящо! Системата остава в устойчив природен баланс.';
      const wrongHint = 'Този сценарий нарушава равновесието — наблюдавай сглобяването!';
      pushTask(
        `${m.id}_sim_best`,
        `Какво би осигурило стабилно равновесие в „${stripEmojis(m.shortTitle)}“?`,
        stages.map((s, idx) => ({
          text: stripEmojis(s.label),
          effectId: `stage:${idx}`,
          reactionText: stripEmojis(s.shortNote || (idx === correctStageIdx ? okMsg : wrongHint)),
        })),
        correctStageIdx,
        okMsg,
        wrongHint,
        correctStageIdx,
        fallbackDisaster
      );
    }

    mistakeSts.forEach((ms, mIdx) => {
      if (rawTasks.length >= 10) return;
      const otherMistakes = mistakeSts.filter((_, idx) => idx !== mIdx);
      const distractors = [
        'Нищо не се променя и системата остава стабилна',
        otherMistakes[0]
          ? `Случва се само „${stripEmojis(otherMistakes[0].label)}“`
          : 'Всички океани изчезват мигновено',
      ];
      const okMsg = 'Точно! Предвиди реалната последица от този сценарий.';
      const wrongHint = 'Опитай пак — представи си физически какво се променя в анимацията!';
      const disIdx = stages.indexOf(ms);
      pushTask(
        `${m.id}_conseq_${mIdx}`,
        `Какво би станало, ако в природата настъпи „${stripEmojis(ms.label)}“?`,
        wrapLegacyOptions(
          [stripEmojis(ms.shortNote).replace(/^грешка!\s*/i, ''), ...distractors],
          0,
          correctStageIdx,
          disIdx,
          okMsg,
          wrongHint
        ),
        0,
        okMsg,
        wrongHint,
        correctStageIdx,
        disIdx
      );
    });

    const reverseBank: { prompt: string; options: string[]; correct: number; hint: string }[] = [
      {
        prompt: `Кое твърдение описва най-точно темата „${stripEmojis(m.title)}“?`,
        options: [
          stripEmojis(m.briefing),
          'Изучава само състава на далечните галактики',
          'Описва древна митология без научни данни',
        ],
        correct: 0,
        hint: 'Потърси описанието, свързано с процесите на нашата планета.',
      },
      {
        prompt: `Какво доказва експериментът, когато преминеш от грешен към верен модел в ${stripEmojis(m.code)}?`,
        options: [
          'Природните закони работят само при реален баланс',
          'Формата и климатът зависят от случайността',
          'Човекът не влияе върху околната среда',
        ],
        correct: 0,
        hint: 'Спомни си как изглеждаше анимацията в двете крайности.',
      },
      {
        prompt: `Защо географите измерват данните в урока „${stripEmojis(m.shortTitle)}“?`,
        options: [
          'За да предсказват и опазват процесите на Земята',
          'За да заменят всички карти с чертежи на кубове',
          'За да спрат движението на ветровете и реките',
        ],
        correct: 0,
        hint: 'Помисли за практическата полза от научните наблюдения.',
      },
      {
        prompt: `Кой елемент от урока „${stripEmojis(m.shortTitle)}“ липсва при най-лошия сценарий?`,
        options: [
          'Устойчивото равновесие на системата',
          'Непрекъснатият хаос и разрушения',
          'Липсата на всякаква гравитация',
        ],
        correct: 0,
        hint: 'Сравни двата полюса — спокойствие срещу природна криза.',
      },
    ];

    let rIdx = 0;
    while (rawTasks.length < 10 && rIdx < reverseBank.length) {
      const r = reverseBank[rIdx++];
      const okMsg = 'Отличен извод! Преминаваш напред.';
      const disIdx = pickDisaster(rIdx);
      pushTask(
        `${m.id}_rev_${rIdx}`,
        r.prompt,
        wrapLegacyOptions(r.options, r.correct, correctStageIdx, disIdx, okMsg, r.hint),
        r.correct,
        okMsg,
        r.hint,
        correctStageIdx,
        disIdx
      );
    }

    let pad = 0;
    while (rawTasks.length < 10) {
      const src = m.quiz[pad % m.quiz.length];
      const okMsg = 'Отлично потвърждение!';
      const wrongHint = pickGenericHint(`${m.id}_deep_${pad}`);
      const disIdx = pickDisaster(pad);
      pushTask(
        `${m.id}_deep_${pad}`,
        `Финален щрих (${pad + 1}): ${stripEmojis(src.q)}`,
        wrapLegacyOptions(src.options, src.correct, correctStageIdx, disIdx, okMsg, wrongHint),
        src.correct,
        okMsg,
        wrongHint,
        correctStageIdx,
        disIdx
      );
      pad++;
    }
  }

  const finalTasks: InteractiveTask[] = rawTasks.slice(0, 10).map((t, idx) => ({
    ...t,
    progressValue: Number(((idx + 1) / 10).toFixed(2)),
  }));

  return {
    introSubtitles: buildIntroSubtitles(m),
    tasks: finalTasks,
  };
}
