import type { InteractiveTask, LessonFlowData, MissionData } from './types';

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

/** Deterministically shuffles options and tracks the new correct index. */
export function shuffleOptions(
  options: string[],
  correctIndex: number,
  seed: string
): { options: string[]; correctIndex: number } {
  const clean = options.map((o) => stripEmojis(o));
  const tagged = clean.map((text, idx) => ({ text, isCorrect: idx === correctIndex }));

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
    options: tagged.map((t) => t.text),
    correctIndex: tagged.findIndex((t) => t.isCorrect),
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
  // Also guard against individual key words >= 5 chars from short single-word answers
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

interface CustomTaskSpec {
  prompt: string;
  options: string[];
  correct: number;
  ok: string;
  hint: string;
  targetStage?: number;
  disasterStage?: number;
}

/**
 * Handcrafted sharp, dynamic, non-repetitive 10-question sets for showcase lessons.
 * Every prompt is <= 1 sentence and every wrong hint guides WITHOUT leaking the answer.
 */
const CUSTOM_LESSON_TASKS: Record<string, CustomTaskSpec[]> = {
  s8_1: [
    {
      prompt: 'Коя форма на Земята запазва океаните в равновесие без да изтичат в космоса?',
      options: ['Плосък диск', 'Куб', 'Идеална сфера', 'Геоид'],
      correct: 3,
      ok: 'Точно! Земята е геоид — леко сплесната при полюсите и издута при екватора.',
      hint: 'Не съвсем — помисли за сплескването при полюсите заради въртенето!',
      targetStage: 3,
      disasterStage: 0,
    },
    {
      prompt: 'Какво би се случило с океаните, ако планетата беше плосък диск?',
      options: ['Водата се разлива през ръба', 'Океаните замръзват мигновено', 'Няма вятър над сушата', 'Гравитацията се удвоява'],
      correct: 0,
      ok: 'Вярно! Без сферична гравитация океаните щяха да образуват гигантски водопади към космоса.',
      hint: 'Погледни ръба на диска — какво тегли водата надолу?',
      targetStage: 3,
      disasterStage: 0,
    },
    {
      prompt: 'С колко километра екваториалният радиус превишава полярния?',
      options: ['21 км', '210 км', '2 км', '635 км'],
      correct: 0,
      ok: 'Прецизно! 6378 км при екватора срещу 6357 км при полюсите — разликата е 21 км.',
      hint: 'Сравни двата радиуса на холограмната мрежа — разликата е изненадващо малка!',
      targetStage: 3,
      disasterStage: 2,
    },
    {
      prompt: 'Каква е приблизителната обиколка на Земята по екватора?',
      options: ['40 075 км', '12 742 км', '6378 км', '100 000 км'],
      correct: 0,
      ok: 'Отлично! Обиколката по екватора е около 40 075 км — почти 100 пъти София–Варна.',
      hint: 'Не бъркай диаметъра или радиуса с цялата обиколка!',
      targetStage: 3,
      disasterStage: 2,
    },
    {
      prompt: 'Коя сила леко сплесква планетата при полюсите?',
      options: ['Въртенето около оста', 'Тежестта на айсбергите', 'Морските вълни', 'Слънчевият вятър'],
      correct: 0,
      ok: 'Браво! Центробежната сила от въртенето изтласква масата към екватора.',
      hint: 'Помисли как се разтяга въртящо се кълбо от тесто или глина!',
      targetStage: 3,
      disasterStage: 1,
    },
    {
      prompt: 'Ако Земята беше огромен куб, къде щеше да се събира водата?',
      options: ['В центъра на стените', 'Само по острите ръбове', 'Само по върховете', 'Равномерно навсякъде'],
      correct: 0,
      ok: 'Точно! Гравитацията тегли водата към най-близката точка до центъра — средата на всяка стена.',
      hint: 'Коя точка от една плоска стена е най-близо до центъра на планетата?',
      targetStage: 3,
      disasterStage: 1,
    },
    {
      prompt: 'Кой географски факт пръв доказал на моряците, че Земята е кръгла?',
      options: ['Корабът изчезва с корпуса надолу', 'Приливите спират по обяд', 'Луната свети само през зимата', 'Компасите сочат към екватора'],
      correct: 0,
      ok: 'Класика! На хоризонта първо потъва корпусът, а мачтата остава видима най-дълго.',
      hint: 'Представи си кораб, който се отдалечава от брега към открито море.',
      targetStage: 3,
      disasterStage: 0,
    },
    {
      prompt: 'Кой радиус на Земята е най-къс?',
      options: ['Полярният (6357 км)', 'Екваториалният (6378 км)', 'Тропичният (6400 км)', 'Всички са равни'],
      correct: 0,
      ok: 'Вярно! Поради сплескването разстоянието от центъра до полюса е най-малко.',
      hint: 'Спомни си къде земната повърхност е леко притисната навътре.',
      targetStage: 3,
      disasterStage: 2,
    },
    {
      prompt: 'Кой е първият мореплавател, доказал с експедиция, че Земята може да се обиколи?',
      options: ['Фернандо Магелан', 'Васко да Гама', 'Джеймс Кук', 'Марко Поло'],
      correct: 0,
      ok: 'Точно! Експедицията на Магелан (1519–1522) доказва практически кълбовидността на Земята.',
      hint: 'Потърси експедицията от началото на XVI век, тръгнала на запад от Испания.',
      targetStage: 3,
      disasterStage: 0,
    },
    {
      prompt: 'Каква е приблизителната площ на цялата земна повърхност?',
      options: ['510 млн. км²', '51 млн. км²', '149 млн. км²', '361 млн. км²'],
      correct: 0,
      ok: 'Отлично! Около 510 млн. км², от които 71% са океани и морета.',
      hint: 'Внимавай — 149 млн. е само сушата, а 361 млн. са само океаните!',
      targetStage: 3,
      disasterStage: 2,
    },
  ],
  s8_2: [
    {
      prompt: 'Под какъв ъгъл е наклонена земната ос спрямо вертикалата?',
      options: ['23,5°', '0°', '45°', '90°'],
      correct: 0,
      ok: 'Точно! Наклонът от 23,5° дарява Земята с четири балансирани сезона.',
      hint: 'Нито изправена, нито легнала — потърси реалния ъгъл на планетата!',
      targetStage: 2,
      disasterStage: 1,
    },
    {
      prompt: 'Какво причинява наклон от 90° на земната ос?',
      options: ['6 месеца ден и 6 месеца нощ', 'Пълна липса на сезони', 'Денят става 120 часа', 'Слънцето спира да свети'],
      correct: 0,
      ok: 'Вярно! Единият полюс прегаря под слънцето половин година, докато другият замръзва.',
      hint: 'Представи си планета, която се търкаля по орбитата си настрани.',
      targetStage: 2,
      disasterStage: 1,
    },
    {
      prompt: 'За колко време Земята прави едно пълно завъртане около оста си?',
      options: ['24 часа', '365 дни', '30 дни', '12 часа'],
      correct: 0,
      ok: 'Браво! Именно 24-часовото въртене създава ритъма на деня и нощта.',
      hint: 'Това е продължителността на едно пълно денонощие.',
      targetStage: 2,
      disasterStage: 0,
    },
    {
      prompt: 'Кога в България е най-дългият ден през годината?',
      options: ['21–22 юни', '21–22 декември', '21 март', '23 септември'],
      correct: 0,
      ok: 'Отлично! На лятното слънцестоене Слънцето е най-високо над Северното полукълбо.',
      hint: 'Помисли за началото на астрономическото лято!',
      targetStage: 2,
      disasterStage: 0,
    },
    {
      prompt: 'Какво щеше да стане със сезоните, ако наклонът беше 0°?',
      options: ['Няма да има сезони', 'Зимата ще трае 10 месеца', 'Лятото ще стане два пъти по-дълго', 'Денят ще изчезне'],
      correct: 0,
      ok: 'Точно! Всяко място щеше да получава еднакво количество слънчева светлина целогодишно.',
      hint: 'Без наклон лъчите удрят под един и същ ъгъл през цялата година.',
      targetStage: 2,
      disasterStage: 0,
    },
    {
      prompt: 'На колко часови пояса е разделена Земята?',
      options: ['24', '12', '36', '15'],
      correct: 0,
      ok: 'Вярно! 24 пояса по 15° географска дължина покриват целите 360°.',
      hint: 'Броят им съвпада с часовете в едно денонощие.',
      targetStage: 2,
      disasterStage: 0,
    },
    {
      prompt: 'В коя посока се върти Земята около оста си?',
      options: ['От запад на изток', 'От изток на запад', 'От север на юг', 'Постоянно я сменя'],
      correct: 0,
      ok: 'Прецизно! Затова Слънцето привидно изгрява на изток и залязва на запад.',
      hint: 'Помисли защо Япония посреща изгрева преди Европа!',
      targetStage: 2,
      disasterStage: 1,
    },
    {
      prompt: 'Кога денят и нощта са равни навсякъде по планетата?',
      options: ['21 март и 23 септември', '21 юни и 21 декември', '1 януари и 1 юли', 'Само на 22 юни'],
      correct: 0,
      ok: 'Браво! Това са пролетното и есенното равноденствие.',
      hint: 'Търси дните, в които започват пролетта и есента!',
      targetStage: 2,
      disasterStage: 0,
    },
    {
      prompt: 'За колко време Земята обикаля Слънцето?',
      options: ['365 дни и 6 часа', '24 часа', '180 дни', '400 дни'],
      correct: 0,
      ok: 'Точно! Натрупаните 6 часа образуват един високосен ден на всеки 4 години.',
      hint: 'Оттук идва и 29 февруари веднъж на четири години.',
      targetStage: 2,
      disasterStage: 0,
    },
    {
      prompt: 'С колко градуса се измества един часови пояс?',
      options: ['15°', '24°', '10°', '30°'],
      correct: 0,
      ok: 'Супер! 360° разделено на 24 часа дава точно 15° на час.',
      hint: 'Раздели пълната окръжност (360°) на часовете в денонощието.',
      targetStage: 2,
      disasterStage: 0,
    },
  ],
  s8_6: [
    {
      prompt: 'Кой процес превръща морската вода в невидима водна пара?',
      options: ['Изпарение', 'Кондензация', 'Валеж', 'Инфилтрация'],
      correct: 0,
      ok: 'Точно! Слънчевата топлина дава енергия на водните молекули да се издигнат нагоре.',
      hint: 'Помисли какво става с локвата след горещ слънчев ден.',
      targetStage: 2,
      disasterStage: 0,
    },
    {
      prompt: 'Какво се случва с водната пара, когато се издигне високо в студения въздух?',
      options: ['Кондензира в облаци', 'Превръща се в сол', 'Изчезва в космоса', 'Спуска се като лава'],
      correct: 0,
      ok: 'Вярно! Охладената пара се превръща в микроскопични капчици или ледени кристалчета.',
      hint: 'Спомни си капките по студено стъкло в топла стая.',
      targetStage: 2,
      disasterStage: 0,
    },
    {
      prompt: 'Какъв дял от водата на Земята е солена океанска вода?',
      options: ['Около 97%', 'Около 50%', 'Около 25%', 'Около 10%'],
      correct: 0,
      ok: 'Точно! Едва около 3% от водата на планетата е сладка, и голяма част е в ледници.',
      hint: 'Световният океан доминира водните запаси много повече, отколкото мислим.',
      targetStage: 2,
      disasterStage: 0,
    },
    {
      prompt: 'Кой е основният двигател, който задвижва кръговрата на водата?',
      options: ['Слънчевата енергия', 'Морските течения', 'Лунното привличане', 'Вулканичният дим'],
      correct: 0,
      ok: 'Браво! Без слънчева топлина водата не би могла да се изпари и издигне.',
      hint: 'Какво затопля океаните и задейства изпарението всеки ден?',
      targetStage: 2,
      disasterStage: 0,
    },
    {
      prompt: 'Как се нарича валеж, образуван от замръзване на капки във вертикални буреносни течения?',
      options: ['Градушка', 'Роса', 'Слана', 'Мъгла'],
      correct: 0,
      ok: 'Точно! Силните възходящи потоци в купесто-дъждовните облаци наслояват лед.',
      hint: 'Търси твърдия летен валеж, който удря посевите и покривите.',
      targetStage: 2,
      disasterStage: 1,
    },
    {
      prompt: 'Къде се съхранява най-голямата част от сладката вода на Земята?',
      options: ['В ледниците и полярните шапки', 'В реките', 'В облаците', 'В блатата'],
      correct: 0,
      ok: 'Вярно! Антарктида и Гренландия заключват близо 70% от сладката вода.',
      hint: 'Погледни белите полярни региони на картата!',
      targetStage: 2,
      disasterStage: 0,
    },
    {
      prompt: 'Коя сила връща дъждовните капки и снежинките обратно към сушата?',
      options: ['Гравитацията', 'Магнетизмът', 'Слънчевият вятър', 'Въртенето на Луната'],
      correct: 0,
      ok: 'Точно! Когато капките натежат достатъчно, те падат под действието на тежестта.',
      hint: 'Каква сила държи всичко на земната повърхност?',
      targetStage: 2,
      disasterStage: 0,
    },
    {
      prompt: 'Какво представлява мъглата?',
      options: ['Облак близо до земната повърхност', 'Замръзнал дъжд', 'Подземна пара', 'Прахова буря'],
      correct: 0,
      ok: 'Браво! Мъглата е кондензирана водна пара точно над земята или водата.',
      hint: 'Сравни видимостта при ходене из планински облак.',
      targetStage: 2,
      disasterStage: 0,
    },
    {
      prompt: 'Каква е ролята на горите за кръговрата на водата?',
      options: ['Задържат влагата и подхранват реките', 'Спират образуването на облаци', 'Пресушават почвата завинаги', 'Превръщат дъжда в сол'],
      correct: 0,
      ok: 'Отлично! Корените забавят оттока, а листата връщат влага чрез транспирация.',
      hint: 'Помисли защо наводненията са по-силни след изсичане на планините.',
      targetStage: 2,
      disasterStage: 1,
    },
    {
      prompt: 'Как се нарича преминаването на водата през почвата към подземните водоносни хоризонти?',
      options: ['Инфилтрация', 'Изпарение', 'Кондензация', 'Сублимация'],
      correct: 0,
      ok: 'Точно! Инфилтрацията пълни кладенците, изворите и карстовите реки.',
      hint: 'Търси думата за „попиване“ навътре в скалите и почвата.',
      targetStage: 2,
      disasterStage: 0,
    },
  ],
};

/** Builds crisp 10-second Bulgarian story intro subtitles for any lesson. */
function buildIntroSubtitles(m: MissionData): [string, string, string] {
  const titleClean = stripEmojis(m.title);
  const briefClean = stripEmojis(m.briefing);

  if (m.id === 's8_1') {
    return [
      'Преди 4,5 милиарда години космически скали се сблъскват в пространството.',
      'Гравитацията ги обединява, а въртенето оформя нашата планета Земя.',
      'Провери коя форма запазва океаните в 10 динамични стъпки.',
    ];
  }
  if (m.id === 's8_2') {
    return [
      'Земята се върти около наклонената си ос и обикаля около Слънцето.',
      'Ъгълът на лъчите се мени непрекъснато и ражда четирите сезона.',
      'Разгадай космическия часовник на планетата в 10 стъпки.',
    ];
  }
  if (m.id === 's8_6') {
    return [
      'Слънцето нагрява океана и невидима пара полита нагоре в небето.',
      'Високо горе тя се превръща в облаци, дъжд, сняг и буйни реки.',
      'Проследи целия кръговрат на водата в 10 интерактивни стъпки.',
    ];
  }
  if (m.id === 'grand_finale') {
    return [
      'Знанията от 8., 9. и 10. клас се обединяват в едно финално изпитание.',
      'Всяко твое решение активира глобална симулация на планетата и България.',
      'Премини 10-те финални въпроса и отключи официалната си диплома.',
    ];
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
    options: string[],
    correctIndex: number,
    correctFeedback: string,
    wrongHint: string,
    targetStageIdx = correctStageIdx,
    disasterStageIdx?: number
  ) => {
    const cleanPrompt = stripEmojis(prompt);
    if (usedPrompts.has(cleanPrompt) || options.length < 2) return;
    usedPrompts.add(cleanPrompt);
    const correctOptionRaw = options[correctIndex] ?? '';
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

  // 0) Handcrafted showcase lessons (10 razor-sharp unique questions each)
  const custom = CUSTOM_LESSON_TASKS[m.id];
  if (custom) {
    custom.forEach((spec, idx) => {
      pushTask(
        `${m.id}_c_${idx}`,
        spec.prompt,
        spec.options,
        spec.correct,
        spec.ok,
        spec.hint,
        spec.targetStage ?? correctStageIdx,
        spec.disasterStage ?? pickDisaster(idx)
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
      pushTask(
        `${m.id}_q_${qi}`,
        q.q,
        q.options,
        q.correct,
        'Точен отговор! Виж как сцената оживява.',
        cleanWrongHints[qi % cleanWrongHints.length],
        correctStageIdx,
        pickDisaster(qi)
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
          `Къде точно принадлежи „${stripEmojis(it.label)}“?`,
          `Как класифицираш „${stripEmojis(it.label)}“ — ${stripEmojis(it.clue)}?`,
          `С кое понятие свързваш „${stripEmojis(it.label)}“?`,
        ];
        pushTask(
          `${m.id}_match_${ii}`,
          promptVariants[ii % promptVariants.length],
          catLabels,
          ci,
          'Браво! Връзката е напълно точна.',
          `Не съвсем — подсказка: ${stripEmojis(it.clue)}.`,
          correctStageIdx,
          pickDisaster(ii + 1)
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
            ? `От какво започва редицата „${stripEmojis(mg.title)}“?`
            : pos === mg.correctOrder.length - 1
            ? `Кое завършва редицата „${stripEmojis(mg.title)}“?`
            : `Кой елемент идва под номер ${pos + 1} в „${stripEmojis(mg.title)}“?`;
        pushTask(
          `${m.id}_ord_${pos}`,
          promptText,
          allLabels,
          ci,
          `Отлично! Позиция ${pos + 1} е подредена точно.`,
          'Посоката или етапът не съвпадат — проследи последователността!',
          correctStageIdx,
          pickDisaster(pos)
        );
      });
    } else if (mg.kind === 'weather') {
      const symLabels = mg.symbols.map((s) => stripEmojis(s.label));
      mg.cities.forEach((c, ciIdx) => {
        const correctSym = mg.symbols.findIndex((s) => s.id === c.correctSymbol);
        if (correctSym === -1) return;
        pushTask(
          `${m.id}_wx_${ciIdx}`,
          `Каква прогноза отчиташ в ${stripEmojis(c.name)} при ${stripEmojis(c.temp)}?`,
          symLabels,
          correctSym,
          `Точна прогноза за ${stripEmojis(c.name)}!`,
          `Подсказка за ${stripEmojis(c.name)}: ${stripEmojis(c.clue)}.`,
          correctStageIdx,
          pickDisaster(ciIdx)
        );
      });
    } else if (mg.kind === 'escape') {
      mg.stages.forEach((st, si) => {
        pushTask(
          `${m.id}_esc_${si}`,
          stripEmojis(st.question),
          st.options,
          st.correct,
          `Ключ ${si + 1} отключен! Цифра от кода: ${st.digit}.`,
          `Ключът остава заключен — провери условието на „${stripEmojis(st.title)}“!`,
          correctStageIdx,
          0
        );
      });
    }

    // 3) Fill remaining slots up to 10 with distinct, punchy scenario checks
    //    drawn from animationStages (never leaking the answer, no canned templates!)
    const correctSt = stages[correctStageIdx];
    const mistakeSts = stages.filter((s) => s.isMistake);

    if (rawTasks.length < 10 && mistakeSts.length > 0 && correctSt) {
      pushTask(
        `${m.id}_sim_best`,
        `Кой сценарий поддържа баланса в „${stripEmojis(m.shortTitle)}“?`,
        stages.map((s) => s.label),
        correctStageIdx,
        'Блестящо! Системата работи в пълен природен баланс.',
        'Този сценарий разрушава равновесието — виж реакцията на екрана!',
        correctStageIdx,
        fallbackDisaster
      );
    }

    mistakeSts.forEach((ms, mIdx) => {
      if (rawTasks.length >= 10) return;
      const otherMistakes = mistakeSts.filter((_, idx) => idx !== mIdx);
      const distractors = [
        'Процесът протича напълно без промяна',
        otherMistakes[0] ? `Предизвиква само сценарий „${stripEmojis(otherMistakes[0].label)}“` : 'Превръща океаните в суша за секунди',
      ];
      pushTask(
        `${m.id}_conseq_${mIdx}`,
        `Каква грешка показва моделът „${stripEmojis(ms.label)}“?`,
        [stripEmojis(ms.shortNote).replace(/^грешка!\s*/i, ''), ...distractors],
        0,
        'Точно! Разпозна причината за природния срив.',
        'Опитай пак — представи си какво физически се обърква в този модел!',
        correctStageIdx,
        stages.indexOf(ms)
      );
    });

    // Final distinct reverse-clue question if still under 10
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
      pushTask(
        `${m.id}_rev_${rIdx}`,
        r.prompt,
        r.options,
        r.correct,
        'Отличен извод! Преминаваш напред.',
        r.hint,
        correctStageIdx,
        pickDisaster(rIdx)
      );
    }

    // Safety pad (guaranteed unique wording and non-spoiler hint)
    let pad = 0;
    while (rawTasks.length < 10) {
      const src = m.quiz[pad % m.quiz.length];
      pushTask(
        `${m.id}_deep_${pad}`,
        `Финален щрих (${pad + 1}): ${stripEmojis(src.q)}`,
        src.options,
        src.correct,
        'Отлично потвърждение!',
        pickGenericHint(`${m.id}_deep_${pad}`),
        correctStageIdx,
        pickDisaster(pad)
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
