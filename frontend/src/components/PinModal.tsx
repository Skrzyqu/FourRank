import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { verifyPin } from "../api";
import type { PlayerOption } from "../types";
import { errorMessage } from "../utils";

interface PinModalProps {
  open: boolean;
  onAuthenticated: (player: PlayerOption, pin: string) => void;
  onBrowseOnly: () => void;
}

export default function PinModal({
  open,
  onAuthenticated,
  onBrowseOnly,
}: PinModalProps) {
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setPin("");
    setError(null);

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onBrowseOnly();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onBrowseOnly]);

  if (!open) return null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanPin = pin.trim();
    if (!cleanPin) {
      setError("Wpisz swój 4-cyfrowy PIN.");
      return;
    }

    setVerifying(true);
    setError(null);
    try {
      const player = await verifyPin(cleanPin);
      onAuthenticated(player, cleanPin);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setVerifying(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl ring-1 ring-line">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="pin-modal-title" className="text-xl font-extrabold">
              Zaloguj się PIN-em
            </h2>
            <p className="mt-1 text-sm text-muted">
              Wpisz swój PIN, aby dodawać wyniki, albo przeglądaj ranking bez
              logowania.
            </p>
          </div>
          <button
            type="button"
            onClick={onBrowseOnly}
            aria-label="Zamknij okno logowania"
            className="grid size-9 shrink-0 place-items-center rounded-lg text-muted hover:bg-sheet hover:text-ink focus-visible:outline-2 focus-visible:outline-focus"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="modal-pin"
              className="mb-1.5 block text-sm font-semibold"
            >
              Twój PIN
            </label>
            <div className="relative">
              <input
                id="modal-pin"
                type={showPin ? "text" : "password"}
                inputMode="numeric"
                maxLength={4}
                autoComplete="off"
                autoFocus
                placeholder="••••"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                disabled={verifying}
                className="min-h-12 w-full rounded-lg border border-line bg-white px-3 pr-11 text-center text-xl font-bold tracking-widest text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus disabled:bg-sheet"
              />
              <button
                type="button"
                onClick={() => setShowPin((s) => !s)}
                aria-label={showPin ? "Ukryj PIN" : "Pokaż PIN"}
                className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-lg text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-focus"
              >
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
                  {showPin && <path d="M4 4l16 16" />}
                </svg>
              </button>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-[#FDE3EA] px-3 py-2 text-sm font-medium text-[#8A1538]"
            >
              {error}
            </p>
          )}

          <div className="space-y-2 pt-1">
            <button
              type="submit"
              disabled={verifying}
              className="min-h-12 w-full rounded-lg bg-ink px-4 text-base font-bold text-white hover:bg-[#2A3563] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              {verifying ? "Sprawdzam PIN…" : "Wejdź jako gracz"}
            </button>

            <button
              type="button"
              onClick={onBrowseOnly}
              disabled={verifying}
              className="min-h-11 w-full rounded-lg border border-line px-4 text-sm font-semibold text-muted hover:bg-sheet hover:text-ink disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus"
            >
              Tylko przeglądaj wyniki
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
