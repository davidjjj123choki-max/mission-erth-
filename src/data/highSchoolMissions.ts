import type { EpisodeData, MissionData } from '../game/types';
import { SEASON_1_EPISODE, SEASON_1_MISSIONS } from './season1Grade8';
import { SEASON_2_EPISODE, SEASON_2_MISSIONS } from './season2Grade9';
import { GRAND_FINALE_EPISODE, SEASON_3_EPISODE, SEASON_3_MISSIONS } from './season3Grade10';

export const ALL_EPISODES: EpisodeData[] = [
  SEASON_1_EPISODE,
  SEASON_2_EPISODE,
  SEASON_3_EPISODE,
  GRAND_FINALE_EPISODE,
];

export const ALL_MISSIONS: MissionData[] = [
  ...SEASON_1_MISSIONS,
  ...SEASON_2_MISSIONS,
  ...SEASON_3_MISSIONS,
];

export {
  SEASON_1_EPISODE,
  SEASON_1_MISSIONS,
  SEASON_2_EPISODE,
  SEASON_2_MISSIONS,
  SEASON_3_EPISODE,
  SEASON_3_MISSIONS,
  GRAND_FINALE_EPISODE,
};
