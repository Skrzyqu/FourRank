import type {
  Directory,
  GameColor,
  LeaderboardResponse,
  Standing,
} from "./types";

const GAME_COLORS: GameColor[] = [
  { bg: "#3D5AFE", fg: "#FFFFFF" },
  { bg: "#FFB400", fg: "#17203D" },
  { bg: "#E8416F", fg: "#FFFFFF" },
  { bg: "#2BC49A", fg: "#17203D" },
];

export function gameColor(index: number): GameColor {
  return (
    GAME_COLORS[index % GAME_COLORS.length] ?? { bg: "#17203D", fg: "#FFFFFF" }
  );
}

export function gameLabel(slug: string): string {
  const text = slug.replace(/[-_]+/g, " ").trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const pointsFormat = new Intl.NumberFormat("pl-PL", { useGrouping: false });

/** Points with a Polish decimal comma, e.g. 1,5. */
export function formatPoints(points: number): string {
  return pointsFormat.format(points);
}

export function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Coś poszło nie tak. Spróbuj ponownie.";
}

/** Today as YYYY-MM-DD in the user's local time zone. */
export function todayISO(): string {
  return toISO(new Date());
}

/** Local calendar date as YYYY-MM-DD. */
export function toISO(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function addDays(iso: string, days: number): string {
  const date = parseISO(iso);
  date.setDate(date.getDate() + days);
  return toISO(date);
}

/** Monday of the week containing the given day. */
export function startOfWeek(iso: string): string {
  return addDays(iso, -((parseISO(iso).getDay() + 6) % 7));
}

function parseISO(iso: string): Date {
  return new Date(
    Number(iso.slice(0, 4)),
    Number(iso.slice(5, 7)) - 1,
    Number(iso.slice(8, 10)),
  );
}

const dayMonth = new Intl.DateTimeFormat("pl-PL", {
  day: "numeric",
  month: "short",
});
const dayMonthYear = new Intl.DateTimeFormat("pl-PL", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function formatRange(
  from: string | null,
  to: string | null,
): string | null {
  if (!from || !to) return null;
  if (from === to) {
    return dayMonthYear.format(parseISO(from));
  }
  const start = parseISO(from);
  const end = parseISO(to);
  const left =
    start.getFullYear() === end.getFullYear()
      ? dayMonth.format(start)
      : dayMonthYear.format(start);
  return `${left} – ${dayMonthYear.format(end)}`;
}

/** Polish plural for "gra / gry / gier". */
export function gamesPlayedLabel(count: number): string {
  if (count === 1) return "gra";
  const last = count % 10;
  const lastTwo = count % 100;
  return last >= 2 && last <= 4 && !(lastTwo >= 12 && lastTwo <= 14)
    ? "gry"
    : "gier";
}

export interface RankedStanding extends Standing {
  rank: number;
}

/** Competition ranking: equal totals share a position (1, 1, 3). */
export function withRanks(standings: Standing[]): RankedStanding[] {
  const sorted = [...standings].sort((a, b) => b.total_points - a.total_points);
  let rank = 0;
  let previous: number | null = null;
  return sorted.map((standing, index) => {
    if (previous === null || standing.total_points !== previous) {
      rank = index + 1;
      previous = standing.total_points;
    }
    return { ...standing, rank };
  });
}

export const EMPTY_DIRECTORY: Directory = { players: [], games: [] };

/** Collects players and game slugs from a response; game order follows the backend. */
export function mergeDirectory(
  previous: Directory,
  data: LeaderboardResponse,
): Directory {
  const players = new Map(previous.players.map((p) => [p.id, p] as const));
  const games = new Set(previous.games);

  for (const standing of data.standings) {
    players.set(standing.user_id, {
      id: standing.user_id,
      name: standing.user_name,
    });
    for (const slug of Object.keys(standing.per_game_points)) games.add(slug);
  }

  return {
    players: [...players.values()].sort((a, b) =>
      a.name.localeCompare(b.name, "pl"),
    ),
    games: [...games],
  };
}
