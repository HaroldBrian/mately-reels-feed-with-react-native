import type { GameName } from "../constants/games";
export type { GameName };

export interface Author {
  id: string;
  username: string;
  avatarUri?: string;
  score: number; // 0–100
}

export interface Video {
  id: string;
  playbackId: string;
  title: string;
  description?: string;
  game: GameName;
  author: Author;
  likes: number;
  comments: number;
  publishedAt: number; // timestamp ms
  alreadySeen: boolean;
  isNew: boolean;
}

export interface UserPrefs {
  favoriteGame: GameName;
  favoriteGameEnabled: boolean;
  prioritizeNew: boolean;
  hideSeen: boolean;
  engagementSensitivity: number; // 0–100
  autoScroll: boolean;
  globalMuted: boolean; // état mute persistant entre les vidéos
}

export interface Profile {
  id: string;
  username: string;
  avatar: string;
  bio: string;
  favoriteGame: GameName;
  level: number;
}

export interface ProfileStat {
  label: string;
  value: string;
}
