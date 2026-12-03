import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { postScore, verifyPin } from "../api";
import type { PlayerOption } from "../types";
import { errorMessage, gameLabel, todayISO } from "../utils";

const PIN_KEY = "fourrank.pin";
const USER_KEY = "fourrank.user";

function readStored(key: string): string {
  try {
    return window.localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

function writeStored(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage unavailable (private mode)
  }
}

type Status =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "verifying" }
  | { kind: "success"; message: string }
  | { kind: "error"; message: string };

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

function EyeIcon({ crossed }: { crossed: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {crossed && <path d="M4 4l16 16" />}
    </svg>
  );
}

interface ScoreFormProps {
  players: PlayerOption[];
  games: string[];
  onSaved: () => void;
}

export default function ScoreForm({ players, games, onSaved }: ScoreFormProps) {
  const [userId, setUserId] = useState(() => readStored(USER_KEY));
  const [game, setGame] = useState("");
  const [score, setScore] = useState("");
  const [bonus, setBonus] = useState("0");
  const [date, setDate] = useState(todayISO);
  const [pin, setPin] = useState(() => readStored(PIN_KEY));
  const [showPin, setShowPin] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const player = players.find((p) => String(p.id) === userId);
  const selectedGame = games.includes(game) ? game : "";
  const busy = status.kind === "saving" || status.kind === "verifying";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const rawScore = Number(score);
    const bonusPoints = bonus.trim() === "" ? 0 : Number(bonus);
    const cleanPin = pin.trim();

    if (
      !player ||
      !selectedGame ||
      score.trim() === "" ||
      !Number.isInteger(rawScore) ||
      rawScore < 0 ||
      !Number.isInteger(bonusPoints) ||
      bonusPoints < 0 ||
      !date ||
      !cleanPin
    ) {
      setStatus({
        kind: "error",
        message:
          "Uzupełnij poprawnie gracza, grę, wynik, bonus (>= 0), datę i PIN.",
      });
      return;
    }

    setStatus({ kind: "saving" });
    try {
      await postScore(
        {
          user_id: player.id,
          game_slug: selectedGame,
          raw_score: rawScore,
          bonus_points: bonusPoints,
          date,
        },
        cleanPin,
      );
      writeStored(PIN_KEY, cleanPin);
      writeStored(USER_KEY, String(player.id));
      setScore("");
      setBonus("0");
      setStatus({
        kind: "success",
        message: `Zapisano wynik ${rawScore}${bonusPoints > 0 ? ` (+${bonusPoints} bonus)` : ""} w grze ${gameLabel(selectedGame)} dla gracza ${player.name}.`,
      });
      onSaved();
    } catch (error) {
      setStatus({ kind: "error", message: errorMessage(error) });
    }
  }

  async function handleVerify() {
    const cleanPin = pin.trim();
    if (!cleanPin) {
      setStatus({ kind: "error", message: "Wpisz PIN, żeby go sprawdzić." });
      return;
    }
    setStatus({ kind: "verifying" });
    try {
      await verifyPin(cleanPin);
      writeStored(PIN_KEY, cleanPin);
      setStatus({ kind: "success", message: "PIN jest poprawny." });
    } catch (error) {
      setStatus({ kind: "error", message: errorMessage(error) });
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl bg-white p-5 ring-1 ring-line sm:p-6"
    >
      <h2 className="text-xl font-extrabold">Dodaj wynik</h2>

      <Field label="Gracz" htmlFor="score-user">
        <select
          id="score-user"
          required
          value={player ? userId : ""}
          onChange={(e) => setUserId(e.target.value)}
          disabled={players.length === 0}
          className={fieldClass}
        >
          <option value="" disabled>
            {players.length === 0 ? "Wczytuję graczy…" : "Wybierz gracza"}
          </option>
          {players.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </Field>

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

      <div className="grid grid-cols-2 gap-3">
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
        <Field label="Bonus (+1 / odp.)" htmlFor="score-bonus">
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

      <Field label="PIN" htmlFor="score-pin">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input
              id="score-pin"
              type={showPin ? "text" : "password"}
              autoComplete="off"
              required
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              className={`${fieldClass} pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowPin((s) => !s)}
              aria-label={showPin ? "Ukryj PIN" : "Pokaż PIN"}
              className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-lg text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-focus"
            >
              <EyeIcon crossed={showPin} />
            </button>
          </div>
          <button
            type="button"
            onClick={handleVerify}
            disabled={busy}
            aria-label="Sprawdź PIN"
            className="min-h-11 rounded-lg border border-line px-3 text-sm font-semibold hover:bg-sheet disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus"
          >
            {status.kind === "verifying" ? "Sprawdzam…" : "Sprawdź"}
          </button>
        </div>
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
