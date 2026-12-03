import type { ViewId, ViewOption } from "../types";

interface PeriodTabsProps {
  views: ViewOption[];
  activeId: ViewId;
  onChange: (view: ViewOption) => void;
}

export default function PeriodTabs({ views, activeId, onChange }: PeriodTabsProps) {
  return (
    <div
      role="group"
      aria-label="Okres rankingu"
      className="flex w-full gap-1 rounded-xl bg-white p-1 ring-1 ring-line sm:w-auto"
    >
      {views.map((view) => {
        const active = view.id === activeId;
        return (
          <button
            key={view.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(view)}
            className={`min-h-11 min-w-0 flex-1 rounded-lg px-3 text-center text-sm font-semibold leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus sm:flex-none sm:px-4 ${
              active ? "bg-ink text-white" : "text-muted hover:text-ink"
            }`}
          >
            {view.label}
          </button>
        );
      })}
    </div>
  );
}
