import type { Period, Standing } from "../types";
import { formatPoints, gameColor, gameLabel, gamesPlayedLabel, withRanks } from "../utils";
import GameTile from "./GameTile";

interface LeaderboardProps {
  /** null until the first response for this view has arrived */
  standings: Standing[] | null;
  games: string[];
  period: Period;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

function RankTile({ rank, leading }: { rank: number; leading: boolean }) {
  return (
    <span
      className={`grid size-9 shrink-0 place-items-center rounded-md text-base font-extrabold tabular-nums ${
        leading ? "bg-ink text-white" : "text-muted"
      }`}
    >
      {rank}
    </span>
  );
}

function Skeleton() {
  return (
    <div role="status" aria-label="Ładowanie rankingu" className="space-y-3">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="h-16 rounded-2xl bg-white/70 motion-safe:animate-pulse"
        />
      ))}
    </div>
  );
}

export default function Leaderboard({
  standings,
  games,
  period,
  loading,
  error,
  onRetry,
}: LeaderboardProps) {
  if (error) {
    return (
      <div role="alert" className="rounded-2xl bg-white p-6 ring-1 ring-line">
        <p className="text-lg font-bold">Nie udało się wczytać rankingu</p>
        <p className="mt-1 text-muted">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 min-h-11 rounded-lg bg-ink px-4 text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          Spróbuj ponownie
        </button>
      </div>
    );
  }

  if (!standings) return <Skeleton />;

  if (standings.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-6 ring-1 ring-line">
        <p className="text-lg font-bold">Brak wyników w tym okresie</p>
        <p className="mt-1 text-muted">Dodaj pierwszy wynik w formularzu.</p>
      </div>
    );
  }

  const rows = withRanks(standings);
  const isToday = period === "today";

  return (
    <div
      aria-busy={loading}
      className={`transition-opacity ${loading ? "opacity-60" : ""}`}
    >
      {/* Desktop and tablet: table */}
      <div className="hidden overflow-x-auto rounded-2xl bg-white ring-1 ring-line md:block">
        <table className="w-full border-collapse">
          <caption className="sr-only">Ranking graczy</caption>
          <thead>
            <tr className="text-sm text-muted">
              <th scope="col" className="px-4 py-3 text-left font-semibold">
                Miejsce
              </th>
              <th scope="col" className="py-3 pr-4 text-left font-semibold">
                Gracz
              </th>
              <th scope="col" className="py-3 pr-4 text-right font-semibold">
                Punkty
              </th>
              <th scope="col" className="py-3 pr-4 text-right font-semibold">
                Gry
              </th>
              {games.map((slug, index) => {
                const color = gameColor(index);
                return (
                  <th key={slug} scope="col" className="px-2 py-3 text-center">
                    <span
                      className="inline-block rounded-md px-2 py-1 text-sm font-bold"
                      style={{ backgroundColor: color.bg, color: color.fg }}
                    >
                      {gameLabel(slug)}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.user_id} className="border-t border-line">
                <td className="px-4 py-3">
                  <RankTile
                    rank={row.rank}
                    leading={row.rank === 1 && row.total_points > 0}
                  />
                </td>
                <th
                  scope="row"
                  className="py-3 pr-4 text-left text-lg font-semibold"
                >
                  {row.user_name}
                </th>
                <td className="py-3 pr-4 text-right text-2xl font-extrabold tabular-nums">
                  {formatPoints(row.total_points)}
                </td>
                <td className="py-3 pr-4 text-right tabular-nums text-muted">
                  {row.games_played}
                </td>
                {games.map((slug, index) => {
                  const tileValue = isToday
                    ? (row.per_game_raw_scores?.[slug] ?? null)
                    : (row.per_game_points[slug] ?? 0);
                  return (
                    <td key={slug} className="px-2 py-3 text-center">
                      <GameTile
                        slug={slug}
                        index={index}
                        value={tileValue}
                        bonusPoints={row.per_game_bonus_points?.[slug] ?? 0}
                        isRawScore={isToday}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: one card per player */}
      <ul className="space-y-3 md:hidden">
        {rows.map((row) => (
          <li
            key={row.user_id}
            className="rounded-2xl bg-white p-4 ring-1 ring-line"
          >
            <div className="flex items-center gap-3">
              <RankTile
                rank={row.rank}
                leading={row.rank === 1 && row.total_points > 0}
              />
              <span className="min-w-0 flex-1 truncate text-lg font-semibold">
                {row.user_name}
              </span>
              <span className="text-right">
                <span className="block text-2xl font-extrabold leading-none tabular-nums">
                  {formatPoints(row.total_points)}
                </span>
                <span className="mt-1 block text-xs text-muted">
                  {row.games_played} {gamesPlayedLabel(row.games_played)}
                </span>
              </span>
            </div>
            {games.length > 0 && (
              <ul
                className="mt-4 grid gap-2"
                style={{
                  gridTemplateColumns: "repeat(auto-fit, minmax(4.5rem, 1fr))",
                }}
              >
                {games.map((slug, index) => {
                  const tileValue = isToday
                    ? (row.per_game_raw_scores?.[slug] ?? null)
                    : (row.per_game_points[slug] ?? 0);
                  return (
                    <li key={slug} className="flex flex-col items-center gap-1">
                      <GameTile
                        slug={slug}
                        index={index}
                        value={tileValue}
                        bonusPoints={row.per_game_bonus_points?.[slug] ?? 0}
                        isRawScore={isToday}
                      />
                      <span className="max-w-full truncate text-xs text-muted">
                        {gameLabel(slug)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
