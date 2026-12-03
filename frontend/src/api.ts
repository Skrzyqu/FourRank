import type {
  LeaderboardResponse,
  NewScore,
  Period,
  PlayerOption,
} from "./types";

const rawUrl: string = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
export const API_URL = rawUrl.replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function formatDetail(detail: unknown): string | null {
  if (typeof detail === "string") return detail;
  if (!Array.isArray(detail)) return null;

  const parts = detail
    .map((item: unknown) => {
      if (!item || typeof item !== "object") return null;
      const { msg, loc } = item as { msg?: unknown; loc?: unknown };
      if (typeof msg !== "string") return null;
      const where = Array.isArray(loc)
        ? loc.filter((part) => part !== "body").join(".")
        : "";
      return where ? `${where}: ${msg}` : msg;
    })
    .filter((part): part is string => part !== null);

  return parts.length > 0 ? parts.join("; ") : null;
}

function defaultMessage(status: number): string {
  if (status === 401 || status === 403) return "Nieprawidłowy PIN.";
  if (status === 422) return "Dane nie przeszły walidacji.";
  if (status >= 500) {
    return `Serwer zwrócił błąd (kod ${status}). Spróbuj ponownie za chwilę.`;
  }
  return `Żądanie nie powiodło się (kod ${status}).`;
}

async function send(path: string, init?: RequestInit): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, init);
  } catch {
    throw new ApiError(
      0,
      `Brak połączenia z serwerem (${API_URL}). Sprawdź, czy backend działa.`,
    );
  }

  if (response.ok) return response;

  let detail: string | null = null;
  try {
    const body: unknown = await response.json();
    if (body && typeof body === "object" && "detail" in body) {
      detail = formatDetail((body as { detail: unknown }).detail);
    }
  } catch {
    // Ignore non-JSON error body
  }

  const isAuthError = response.status === 401 || response.status === 403;
  throw new ApiError(
    response.status,
    isAuthError
      ? "Nieprawidłowy PIN."
      : (detail ?? defaultMessage(response.status)),
  );
}

export async function fetchLeaderboard(
  period: Period,
  weekOffset: number,
): Promise<LeaderboardResponse> {
  const params = new URLSearchParams({
    period,
    week_offset: String(period === "week" ? weekOffset : 0),
  });
  const response = await send(`/leaderboard?${params.toString()}`);
  return (await response.json()) as LeaderboardResponse;
}

export async function postScore(score: NewScore, pin: string): Promise<void> {
  await send("/scores", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Pin": pin },
    body: JSON.stringify(score),
  });
}

export async function verifyPin(pin: string): Promise<PlayerOption> {
  const response = await send("/auth/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pin }),
  });
  return (await response.json()) as PlayerOption;
}
