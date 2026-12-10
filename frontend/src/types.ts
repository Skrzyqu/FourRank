export type Period = "today" | "week" | "all_time";

export type ViewId = "today" | "this-week" | "all-time";

export interface ViewOption {
  id: ViewId;
  label: string;
  period: Period;
}

export interface Standing {
  user_id: number;
  user_name: string;
  total_points: number;
  games_played: number;
  per_game_points: Record<string, number>;
  per_game_bonus_points: Record<string, number>;
  per_game_raw_scores: Record<string, number | null>;
}

export interface LeaderboardResponse {
  date_from: string | null;
  date_to: string | null;
  standings: Standing[];
}

export interface NewScore {
  user_id: number;
  game_slug: string;
  raw_score: number;
  bonus_points: number;
  easter_eggs: number;
  date: string;
}

export interface PlayerOption {
  id: number;
  name: string;
}

/** Players and games learned from GET /leaderboard responses (there are no /users or /games endpoints). */
export interface Directory {
  players: PlayerOption[];
  games: string[];
}

export interface GameColor {
  bg: string;
  fg: string;
}
