import { useEffect, useState } from "react";
import { fetchLeaderboard } from "./api";
import DatePicker from "./components/DatePicker";
import Leaderboard from "./components/Leaderboard";
import PeriodTabs from "./components/PeriodTabs";
import PinModal from "./components/PinModal";
import ScoreForm from "./components/ScoreForm";
import type {
  Directory,
  LeaderboardResponse,
  PlayerOption,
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
  label: "Dzień",
  period: "today",
};
const THIS_WEEK: ViewOption = {
  id: "this-week",
  label: "Tydzień",
  period: "week",
};
const ALL_TIME: ViewOption = {
  id: "all-time",
  label: "All-Time",
  period: "all_time",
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
  // Day and week remember their own choice; null follows the current date.
  const [dates, setDates] = useState<Record<ViewId, string | null>>({
    today: null,
    "this-week": null,
    "all-time": null,
  });
  const [reloadTick, setReloadTick] = useState(0);
  const [result, setResult] = useState<FetchResult | null>(null);
  const [directory, setDirectory] = useState<Directory>(EMPTY_DIRECTORY);

  const [currentUser, setCurrentUser] = useState<PlayerOption | null>(null);
  const [pin, setPin] = useState("");
  const [modalOpen, setModalOpen] = useState(true);

  const date = dates[view.id];
  const requestKey = `${view.id}:${date ?? "current"}:${reloadTick}`;

  useEffect(() => {
    let cancelled = false;

    fetchLeaderboard(view.period, date)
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
  }, [view, date, requestKey]);

  const current = result && result.viewId === view.id ? result : null;
  const loading = result?.key !== requestKey;
  const data = current?.data ?? null;
  const error = loading ? null : (current?.error ?? null);

  const range = data ? formatRange(data.date_from, data.date_to) : null;
  const rangeText =
    range ??
    (view.period === "all_time" ? "Wszystkie wyniki od początku" : null);

  function handleAuthenticated(player: PlayerOption, verifiedPin: string) {
    setCurrentUser(player);
    setPin(verifiedPin);
    setModalOpen(false);
  }

  function handleLogout() {
    setCurrentUser(null);
    setPin("");
    setModalOpen(true);
  }

  return (
    <div className="min-h-dvh">
      <PinModal
        open={modalOpen}
        onAuthenticated={handleAuthenticated}
        onBrowseOnly={() => setModalOpen(false)}
      />

      <div className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <Wordmark />
          {currentUser ? (
            <div className="flex items-center gap-3 rounded-xl bg-white px-3.5 py-2 text-sm ring-1 ring-line">
              <span>
                Zalogowano jako{" "}
                <strong className="font-bold">{currentUser.name}</strong>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="font-semibold text-muted underline-offset-2 hover:text-ink hover:underline"
              >
                Zmień
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="min-h-10 rounded-xl bg-white px-4 text-sm font-bold text-ink ring-1 ring-line hover:bg-sheet"
            >
              Zaloguj PIN-em
            </button>
          )}
        </header>

        <main className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
          <section aria-labelledby="ranking-heading" className="min-w-0">
            <h2 id="ranking-heading" className="sr-only">
              Ranking
            </h2>
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <PeriodTabs views={VIEWS} activeId={view.id} onChange={setView} />
              <div className="relative flex min-h-10 items-center gap-1 sm:justify-end">
                <p
                  aria-live="polite"
                  className="min-h-6 text-base font-medium tabular-nums text-muted"
                >
                  {rangeText}
                </p>
                {view.period !== "all_time" && (
                  <DatePicker
                    key={view.id}
                    mode={view.period === "week" ? "week" : "day"}
                    value={date}
                    onChange={(next) =>
                      setDates((previous) => ({
                        ...previous,
                        [view.id]: next,
                      }))
                    }
                  />
                )}
              </div>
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
              currentUser={currentUser}
              pin={pin}
              games={directory.games}
              onSaved={() => setReloadTick((tick) => tick + 1)}
              onOpenLogin={() => setModalOpen(true)}
              onLogout={handleLogout}
            />
          </aside>
        </main>
      </div>
    </div>
  );
}
