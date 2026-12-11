import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { postScore } from "../api";
import type { PlayerOption } from "../types";
import { errorMessage, gameLabel, todayISO } from "../utils";

type Status =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "success"; message: string }
  | { kind: "error"; message: string };

const NO_BONUS_GAMES = ["perceptle"];
const EASTER_EGG_GAMES = ["wnisze"];

const fieldClass =
  "min-h-11 w-full rounded-lg border border-line bg-white px-3 py-2 text-base text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus disabled:bg-sheet disabled:text-muted";

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      {children}
    </div>
  );
}

interface ScoreFormProps {
  currentUser: PlayerOption | null;
  pin: string;
  games: string[];
  onSaved: () => void;
  onOpenLogin: () => void;
  onLogout: () => void;
}

export default function ScoreForm({
  currentUser,
  pin,
  games,
  onSaved,
  onOpenLogin,
  onLogout,
}: ScoreFormProps) {
  const [game, setGame] = useState("");
  const [score, setScore] = useState("");
  const [bonus, setBonus] = useState("0");
  const [easterEggs, setEasterEggs] = useState("0");
  const [date, setDate] = useState(todayISO);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  if (!currentUser || !pin) {
    return (
      <div className="space-y-3 rounded-2xl bg-white p-5 ring-1 ring-line sm:p-6">
        <h2 className="text-xl font-extrabold">Tryb przeglądania</h2>
        <p className="text-sm text-muted">
          Przeglądasz ranking bez logowania. Wpisz swój PIN, aby szybko wpisywać
          wyniki z gier.
        </p>
        <button
          type="button"
          onClick={onOpenLogin}
          className="min-h-12 w-full rounded-lg bg-ink px-4 text-base font-bold text-white hover:bg-[#2A3563] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          Wpisz PIN
        </button>
      </div>
    );
  }

  const selectedGame = games.includes(game) ? game : "";
  const hasBonus = !NO_BONUS_GAMES.includes(selectedGame);
  const hasEasterEggs = EASTER_EGG_GAMES.includes(selectedGame);
  const busy = status.kind === "saving";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!currentUser) return;

    const rawScore = Number(score);
    // Counts of answers; the backend converts them to points.
    const bonusCount = !hasBonus || bonus.trim() === "" ? 0 : Number(bonus);
    const easterEggCount =
      !hasEasterEggs || easterEggs.trim() === "" ? 0 : Number(easterEggs);

    if (
      !selectedGame ||
      score.trim() === "" ||
      !Number.isInteger(rawScore) ||
      rawScore < 0 ||
      !Number.isInteger(bonusCount) ||
      bonusCount < 0 ||
      !Number.isInteger(easterEggCount) ||
      easterEggCount < 0 ||
      !date
    ) {
      setStatus({
        kind: "error",
        message: "Uzupełnij poprawnie grę, wynik, bonusy (>= 0) i datę.",
      });
      return;
    }

    setStatus({ kind: "saving" });
    try {
      await postScore(
        {
          user_id: currentUser.id,
          game_slug: selectedGame,
          raw_score: rawScore,
          bonus_points: bonusCount,
          easter_eggs: easterEggCount,
          date,
        },
        pin,
      );
      setScore("");
      setBonus("0");
      setEasterEggs("0");
      const extras = [
        bonusCount > 0 ? `bonusy: ${bonusCount}` : null,
        easterEggCount > 0 ? `Easter Eggi: ${easterEggCount}` : null,
      ].filter((part) => part !== null);
      setStatus({
        kind: "success",
        message: `Zapisano wynik ${rawScore}${extras.length > 0 ? ` (${extras.join(", ")})` : ""} w grze ${gameLabel(selectedGame)}.`,
      });
      onSaved();
    } catch (error) {
      setStatus({ kind: "error", message: errorMessage(error) });
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl bg-white p-5 ring-1 ring-line sm:p-6"
    >
      <div className="flex items-start justify-between gap-2 border-b border-line pb-3">
        <div>
          <p className="text-lg font-extrabold text-ink">
            Cześć, {currentUser.name}!
          </p>
          <p className="text-xs text-muted">
            Dodaj swój wynik z dzisiejszych gier
          </p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="rounded-lg border border-line px-2.5 py-1.5 text-xs font-semibold text-muted hover:bg-sheet hover:text-ink focus-visible:outline-2 focus-visible:outline-focus"
        >
          Zmień gracza
        </button>
      </div>

      <Field label="Gra" htmlFor="score-game">
        <select
          id="score-game"
          required
          value={selectedGame}
          onChange={(e) => setGame(e.target.value)}
          disabled={games.length === 0}
          className={fieldClass}
        >
          <option value="" disabled>
            {games.length === 0 ? "Wczytuję gry…" : "Wybierz grę"}
          </option>
          {games.map((slug) => (
            <option key={slug} value={slug}>
              {gameLabel(slug)}
            </option>
          ))}
        </select>
      </Field>

      <div className={`grid gap-3 ${hasBonus ? "grid-cols-2" : ""}`}>
        <Field label="Wynik" htmlFor="score-value">
          <input
            id="score-value"
            type="number"
            inputMode="numeric"
            step="1"
            min="0"
            required
            value={score}
            onChange={(e) => setScore(e.target.value)}
            className={fieldClass}
          />
        </Field>
        {hasBonus && (
          <Field label="Liczba bonusów" htmlFor="score-bonus">
            <input
              id="score-bonus"
              type="number"
              inputMode="numeric"
              step="1"
              min="0"
              value={bonus}
              onChange={(e) => setBonus(e.target.value)}
              className={fieldClass}
            />
          </Field>
        )}
        {hasEasterEggs && (
          <div className="col-span-2">
            <Field label="Liczba Easter Eggów" htmlFor="score-easter-eggs">
              <input
                id="score-easter-eggs"
                type="number"
                inputMode="numeric"
                step="1"
                min="0"
                value={easterEggs}
                onChange={(e) => setEasterEggs(e.target.value)}
                className={fieldClass}
              />
            </Field>
          </div>
        )}
      </div>

      <Field label="Data" htmlFor="score-date">
        <input
          id="score-date"
          type="date"
          required
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className={fieldClass}
        />
      </Field>

      {status.kind === "success" && (
        <p
          role="status"
          className="rounded-lg bg-[#DDF5EA] px-3 py-2 text-sm font-medium text-[#0E5A40]"
        >
          {status.message}
        </p>
      )}
      {status.kind === "error" && (
        <p
          role="alert"
          className="rounded-lg bg-[#FDE3EA] px-3 py-2 text-sm font-medium text-[#8A1538]"
        >
          {status.message}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="min-h-12 w-full rounded-lg bg-ink px-4 text-base font-bold text-white hover:bg-[#2A3563] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        {status.kind === "saving" ? "Zapisuję…" : "Zapisz wynik"}
      </button>
    </form>
  );
}
