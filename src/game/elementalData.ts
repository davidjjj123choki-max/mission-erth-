import type { ElementForm, EpisodeId, MissionId } from './types';

export interface CloudChoice {
  id: string;
  label: string;
  desc: string;
  isReal: boolean;
}

export const CLOUD_HOLOGRAM_CHOICES: CloudChoice[] = [
  { id: 'cumulus', label: 'Кълбести (Кумулус)', desc: 'Пухкави, бели, с плоска основа', isReal: true },
  { id: 'iron', label: 'Розов захарен памук', desc: 'Вкусно, но не е истински облак!', isReal: false },
  { id: 'stratus', label: 'Слоести (Стратус)', desc: 'Ниски сиви пластове над земята', isReal: true },
  { id: 'stone', label: 'Каменни облаци', desc: 'Тежки скални блокове в небето', isReal: false },
  { id: 'cirrus', label: 'Перести (Цирус)', desc: 'Високи, тънки, от ледени кристалчета', isReal: true },
  { id: 'velvet', label: 'Кадифени облаци', desc: 'Нямат научен произход', isReal: false },
];

export const WATER_CYCLE_EVAPORATION_QUESTION = {
  prompt: 'Слънцето нагрява океана. При какви условия изпарението се усилва най-много?',
  options: [
    'При висока температура, вятър и силна слънчева радиация',
    'При отрицателна температура и пълен покой на въздуха',
    'Само през нощта под дебел леден слой',
    'Когато влажността достигне 100% на морското дъно',
  ],
  correct: 0,
};

export const WATER_CYCLE_FREEZE_QUESTION = {
  prompt: 'При каква температура (°C) капката замръзва в снежинка?',
  options: ['0°C или по-ниска', '+15°C', '+28°C', '+100°C'],
  correct: 0,
};

export interface MissionRadioPack {
  initialForm: ElementForm;
  introLine: string;
  stagePrompt: string;
  accentColor: string;
}

export const RADIO_PACKS_BY_EPISODE: Record<EpisodeId, MissionRadioPack> = {
  s1: {
    initialForm: 'earth_orbit',
    introLine: 'СЕЗОН 1 (8. клас): Изследвай Земята с 16 интерактивни анимации и виж забавните грешки 😭!',
    stagePrompt: 'Натисни бутоните отдолу за да сравниш грешния и верния вариант.',
    accentColor: '#38bdf8',
  },
  s2: {
    initialForm: 'guardian_spirit',
    introLine: 'СЕЗОН 2 (9. клас): Политическа карта, население, стопанство и региони на света!',
    stagePrompt: 'Провери какво става при грешка и завърши теста за оценка.',
    accentColor: '#f59e0b',
  },
  s3: {
    initialForm: 'guardian_spirit',
    introLine: 'СЕЗОН 3 (10. клас): Пълният курс по География на България на живо пред класа!',
    stagePrompt: 'Взаимодействай с картата и профилите на България.',
    accentColor: '#10b981',
  },
  grand_finale: {
    initialForm: 'finale_avatar',
    introLine: 'ГОЛЕМИЯТ ФИНАЛ: Обедини Земята (8. кл.), Света (9. кл.) и България (10. кл.) за Дипломата 2.00–6.00!',
    stagePrompt: 'Завърши 3-те етапа и запали 4K заря!',
    accentColor: '#c084fc',
  },
};

export function getMissionRadioPack(_missionId: MissionId, episodeId: EpisodeId): MissionRadioPack {
  return RADIO_PACKS_BY_EPISODE[episodeId];
}

export const WATER_STAGE_NARRATION = {
  drop: 'Ти си капка в топлия океан! Слънцето загрява водата — реши задачата за изпарението.',
  vapor: 'БРАВО! Превърна се във водна пара! Разпознай 3-те истински вида облаци.',
  cloud: 'Вече си жив пухкав облак! Избери дъждовна зона (2500 м), за да завали.',
  rain: 'Дъждът вали! Сега температурата пада рязко към 0°C.',
  snowflake: 'Перфектно! Замръзна в снежинка — кръговратът е завършен!',
};
