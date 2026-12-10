import { formatPoints, gameColor, gameLabel } from "../utils";

interface GameTileProps {
  slug: string;
  index: number;
  value: number | null;
  bonusPoints?: number;
  isRawScore?: boolean;
}

export default function GameTile({
  slug,
  index,
  value,
  bonusPoints = 0,
  isRawScore = false,
}: GameTileProps) {
  const color = gameColor(index);
  const hasPlayed = value !== null && (isRawScore || value > 0);
  const displayValue = value === null ? "–" : String(value);

  // Dopasowanie rozmiaru czcionki dla większych wyników raw_score (np. 12500)
  const textSize =
    displayValue.length >= 5
      ? "text-xs"
      : displayValue.length === 4
        ? "text-sm"
        : displayValue.length === 3
          ? "text-base"
          : "text-xl";

  return (
    <span
      role="img"
      aria-label={`${gameLabel(slug)}: ${value === null ? "brak gry" : `${value} ${isRawScore ? "wynik" : "pkt"}`}${bonusPoints > 0 ? ` (+${formatPoints(bonusPoints)} bonus)` : ""}`}
      title={
        bonusPoints > 0
          ? `${isRawScore ? `Wynik: ${displayValue}` : `Punkty za miejsce: ${displayValue}`} (+${formatPoints(bonusPoints)} pkt bonusowych)`
          : undefined
      }
      className={`relative inline-flex h-11 min-w-11 px-1.5 items-center justify-center rounded-lg ${textSize} font-extrabold tabular-nums ${
        hasPlayed ? "" : "border border-line text-muted"
      }`}
      style={
        hasPlayed ? { backgroundColor: color.bg, color: color.fg } : undefined
      }
    >
      {displayValue}
      {bonusPoints > 0 && (
        <span className="absolute -right-1.5 -top-1.5 rounded-full bg-ink px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-white ring-2 ring-white">
          +{formatPoints(bonusPoints)}
        </span>
      )}
    </span>
  );
}
