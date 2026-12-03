import { useEffect, useState } from "react";
import { fetchLeaderboard } from "./api";
import Leaderboard from "./components/Leaderboard";
import PeriodTabs from "./components/PeriodTabs";
import ScoreForm from "./components/ScoreForm";
import type {
  Directory,
  LeaderboardResponse,
  ViewId,
  ViewOption,
} from "./types";
import {
  EMPTY_DIRECTORY,
  errorMessage,
  formatRange,
  gameColor,
  mergeDirectory,
} from "./utils";

const TODAY: ViewOption = {
  id: "today",
  label: "Dzisiaj",
  period: "today",
  weekOffset: 0,
};
const THIS_WEEK: ViewOption = {
  id: "this-week",
  label: "Ten tydzień",
  period: "week",
  weekOffset: 0,
};
const ALL_TIME: ViewOption = {
  id: "all-time",
  label: "All-Time",
  period: "all_time",
  weekOffset: 0,
};
const VIEWS = [TODAY, THIS_WEEK, ALL_TIME];

interface FetchResult {
  viewId: ViewId;
  key: string;
  data: LeaderboardResponse | null;
  error: string | null;
}

function Wordmark() {
  return (
    <h1 className="flex items-center gap-2">
      <span className="sr-only">FourRank</span>
      <span aria-hidden="true" className="flex gap-1">
        {["F", "O", "U", "R"].map((letter, index) => {
          const color = gameColor(index);
          return (
            <span
              key={letter}
              className="grid size-9 place-items-center rounded-md text-lg font-extrabold"
              style={{ backgroundColor: color.bg, color: color.fg }}
            >
              {letter}
            </span>
          );
        })}
      </span>
      <span
        aria-hidden="true"
        className="text-3xl font-extrabold tracking-tight"
      >
        Rank
      </span>
    </h1>
  );
}

export default function App() {
  const [view, setView] = useState<ViewOption>(TODAY);
  const [reloadTick, setReloadTick] = useState(0);
  const [result, setResult] = useState<FetchResult | null>(null);
  const [directory, setDirectory] = useState<Directory>(EMPTY_DIRECTORY);

  const requestKey = `${view.id}:${reloadTick}`;

  useEffect(() => {
    let cancelled = false;

    fetchLeaderboard(view.period, view.weekOffset)
      .then((data) => {
        if (cancelled) return;
        setDirectory((previous) => mergeDirectory(previous, data));
        setResult({ viewId: view.id, key: requestKey, data, error: null });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setResult({
          viewId: view.id,
          key: requestKey,
          data: null,
          error: errorMessage(error),
        });
      });

    return () => {
      cancelled = true;
    };
  }, [view, requestKey]);

  const current = result && result.viewId === view.id ? result : null;
  const loading = result?.key !== requestKey;
  const data = current?.data ?? null;
  const error = loading ? null : (current?.error ?? null);

  const range = data ? formatRange(data.date_from, data.date_to) : null;
  const rangeText =
    range ??
    (view.period === "all_time" ? "Wszystkie wyniki od początku" : null);

  return (
    <div className="min-h-dvh">
      <div className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
        <header>
          <Wordmark />
        </header>

        <main className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
          <section aria-labelledby="ranking-heading" className="min-w-0">
            <h2 id="ranking-heading" className="sr-only">
              Ranking
            </h2>
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <PeriodTabs views={VIEWS} activeId={view.id} onChange={setView} />
              <p
                aria-live="polite"
                className="min-h-6 text-base font-medium tabular-nums text-muted"
              >
                {rangeText}
              </p>
            </div>
            <Leaderboard
              standings={data ? data.standings : null}
              games={directory.games}
              period={view.period}
              loading={loading}
              error={error}
              onRetry={() => setReloadTick((tick) => tick + 1)}
            />
          </section>

          <aside className="lg:sticky lg:top-6">
            <ScoreForm
              players={directory.players}
              games={directory.games}
              onSaved={() => setReloadTick((tick) => tick + 1)}
            />
          </aside>
        </main>
      </div>
    </div>
  );
}
