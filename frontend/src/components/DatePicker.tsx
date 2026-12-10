import { useEffect, useRef, useState } from "react";
import { addDays, formatRange, startOfWeek, toISO, todayISO } from "../utils";

type PickerMode = "day" | "week";

/** The calendar is positioned against the nearest `relative` ancestor. */
interface DatePickerProps {
  mode: PickerMode;
  /** Chosen day as YYYY-MM-DD; null means the current day or week. */
  value: string | null;
  onChange: (date: string | null) => void;
}

const WEEKDAYS = ["Pn", "Wt", "Śr", "Cz", "Pt", "So", "Nd"];
const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

const monthYear = new Intl.DateTimeFormat("pl-PL", {
  month: "long",
  year: "numeric",
});

interface CalendarProps extends DatePickerProps {
  today: string;
}

function Calendar({ mode, value, onChange, today }: CalendarProps) {
  const selected = value ?? today;
  const [month, setMonth] = useState(() => ({
    year: Number(selected.slice(0, 4)),
    index: Number(selected.slice(5, 7)) - 1,
  }));

  const first = new Date(month.year, month.index, 1);
  const monthStart = toISO(first);
  const nextMonthStart = toISO(new Date(month.year, month.index + 1, 1));

  const weeks: string[][] = [];
  for (
    let monday = startOfWeek(monthStart);
    monday < nextMonthStart;
    monday = addDays(monday, 7)
  ) {
    const start = monday;
    weeks.push(WEEKDAYS.map((_, offset) => addDays(start, offset)));
  }

  function shiftMonth(delta: number) {
    const target = new Date(month.year, month.index + delta, 1);
    setMonth({ year: target.getFullYear(), index: target.getMonth() });
  }

  function dayTone(day: string) {
    if (day > today) return "text-muted/50";
    return day.startsWith(monthStart.slice(0, 7)) ? "" : "text-muted";
  }

  const arrow = `grid size-9 place-items-center rounded-lg text-2xl hover:bg-sheet disabled:opacity-30 disabled:hover:bg-transparent ${FOCUS_RING}`;

  return (
    <>
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label="Poprzedni miesiąc"
          onClick={() => shiftMonth(-1)}
          className={arrow}
        >
          ‹
        </button>
        <span aria-live="polite" className="font-bold">
          {monthYear.format(first)}
        </span>
        <button
          type="button"
          aria-label="Następny miesiąc"
          disabled={nextMonthStart > today}
          onClick={() => shiftMonth(1)}
          className={arrow}
        >
          ›
        </button>
      </div>

      <div
        aria-hidden="true"
        className="mt-2 grid grid-cols-7 text-center text-xs font-semibold text-muted"
      >
        {WEEKDAYS.map((name) => (
          <span key={name} className="py-1">
            {name}
          </span>
        ))}
      </div>

      <div className="space-y-0.5 text-sm tabular-nums">
        {weeks.map((days) => {
          const monday = days[0];
          const sunday = days[6];

          if (mode === "week") {
            const active = monday === startOfWeek(selected);
            return (
              <button
                key={monday}
                type="button"
                aria-label={`Tydzień ${formatRange(monday, sunday)}`}
                aria-pressed={active}
                disabled={monday > today}
                onClick={() =>
                  onChange(monday === startOfWeek(today) ? null : monday)
                }
                className={`grid h-9 w-full grid-cols-7 items-center rounded-lg text-center ${FOCUS_RING} ${
                  active
                    ? "bg-ink font-bold text-white"
                    : "enabled:hover:bg-sheet"
                }`}
              >
                {days.map((day) => (
                  <span key={day} className={active ? "" : dayTone(day)}>
                    {Number(day.slice(8))}
                  </span>
                ))}
              </button>
            );
          }

          return (
            <div key={monday} className="grid grid-cols-7">
              {days.map((day) => {
                const active = day === selected;
                return (
                  <button
                    key={day}
                    type="button"
                    aria-label={formatRange(day, day) ?? day}
                    aria-pressed={active}
                    aria-current={day === today ? "date" : undefined}
                    disabled={day > today}
                    onClick={() => onChange(day === today ? null : day)}
                    className={`h-9 rounded-lg ${FOCUS_RING} ${
                      active
                        ? "bg-ink font-bold text-white"
                        : `enabled:hover:bg-sheet ${dayTone(day)}`
                    }`}
                  >
                    {Number(day.slice(8))}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => onChange(null)}
        className={`mt-2 min-h-9 w-full rounded-lg text-sm font-semibold hover:bg-sheet ${FOCUS_RING}`}
      >
        {mode === "day" ? "Dzisiaj" : "Bieżący tydzień"}
      </button>
    </>
  );
}

export default function DatePicker({ mode, value, onChange }: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const label = mode === "day" ? "Wybierz dzień" : "Wybierz tydzień";

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((previous) => !previous)}
        className={`grid size-10 place-items-center rounded-lg text-muted hover:bg-white hover:text-ink ${FOCUS_RING}`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M3 10h18M8 3v4M16 3v4" />
        </svg>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={label}
          className="absolute left-0 top-full z-20 mt-2 w-72 sm:left-auto sm:right-0 max-w-[calc(100vw-2rem)] rounded-2xl bg-white p-3 shadow-lg ring-1 ring-line"
        >
          <Calendar
            mode={mode}
            value={value}
            today={todayISO()}
            onChange={(date) => {
              onChange(date);
              setOpen(false);
              triggerRef.current?.focus();
            }}
          />
        </div>
      )}
    </div>
  );
}
