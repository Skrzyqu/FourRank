const API_URL = import.meta.env.VITE_API_URL;

export const fetchLeaderboard = async ({ period = "week", weekOffset = 0 }) => {
  const params = new URLSearchParams({
    period,
    week_offset: String(weekOffset),
  });
  const res = await fetch(`${API_URL}/leaderboard?${params}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Wystąpił błąd zapytania");
  }
  return res.json();
};

export const submitScore = async ({
  userId,
  gameSlug,
  rawScore,
  date,
  pin,
}) => {
  const res = await fetch(`${API_URL}/scores`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Pin": pin },
    body: JSON.stringify({
      user_id: Number(userId),
      game_slug: gameSlug,
      raw_score: Number(rawScore),
      date,
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Wystąpił błąd zapytania");
  }
  return res.json();
};
