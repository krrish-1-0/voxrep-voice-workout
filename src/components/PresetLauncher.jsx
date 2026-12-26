import { useMemo, useState } from "react";
import { Plus, Trash2, Pencil, ArrowUpRight, Repeat, Timer } from "lucide-react";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "reps", label: "Reps" },
  { id: "timer", label: "Timed" },
  { id: "custom", label: "Custom" },
];

export function PresetLauncher({ exercises, onSelect, onOpenCustom, onEditCustom, onDeleteCustom }) {
  const [filter, setFilter] = useState("all");

  const counts = useMemo(
    () => ({
      all: exercises.length,
      reps: exercises.filter((e) => e.mode === "reps").length,
      timer: exercises.filter((e) => e.mode === "timer").length,
      custom: exercises.filter((e) => !!e.isCustom).length,
    }),
    [exercises]
  );

  const visible = useMemo(() => {
    return exercises.filter((item) => {
      if (filter === "reps") return item.mode === "reps";
      if (filter === "timer") return item.mode === "timer";
      if (filter === "custom") return !!item.isCustom;
      return true;
    });
  }, [exercises, filter]);

  return (
    <section className="animate-fade-in">
      {/* Header Row */}
      <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
        <div>
          <span className="text-[11px] font-mono font-bold tracking-[0.2em] uppercase text-active">
            Training Library
          </span>
          <h2 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-ink leading-[0.95] mt-1 uppercase">
            Select Session
          </h2>
          <p className="text-sm text-muted mt-1.5">
            Count hands-free via <strong className="text-ink">Voice</strong>,{" "}
            <strong className="text-ink">Auto-Pacer</strong>, or <strong className="text-ink">Tap</strong>.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenCustom}
          className="min-h-[46px] inline-flex items-center gap-2 px-5 rounded-xl bg-ink text-canvas font-mono font-bold text-xs uppercase tracking-wider hover:opacity-90 active:scale-95 transition"
        >
          <Plus className="w-4 h-4 stroke-[2.75]" />
          <span>New Exercise</span>
        </button>
      </div>

      {/* Category Filter Strip */}
      <div
        className="flex items-center gap-2 overflow-x-auto pb-4 mb-1 border-b border-line"
        role="tablist"
        aria-label="Filter exercises"
      >
        {FILTERS.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(f.id)}
              className={`shrink-0 min-h-[38px] inline-flex items-center gap-2 px-3.5 rounded-lg text-xs font-mono font-bold tracking-wider uppercase border transition active:scale-95 ${
                active
                  ? "bg-active text-active-ink border-active"
                  : "bg-surface text-muted border-line hover:text-ink hover:bg-surface-2"
              }`}
            >
              <span>{f.label}</span>
              <span
                className={`tabular-nums text-[11px] px-1.5 py-0.5 rounded leading-none ${
                  active ? "bg-active-ink/15 text-active-ink" : "bg-surface-3 text-muted"
                }`}
              >
                {counts[f.id]}
              </span>
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <div className="panel rounded-2xl p-12 text-center mt-5">
          <p className="font-display text-2xl font-bold uppercase tracking-wide text-ink">
            No routines in this filter
          </p>
          <p className="text-sm text-muted mt-1.5">
            Tap <strong className="text-ink">New Exercise</strong> to create a custom rep or timed set.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-3.5 mt-5">
          {visible.map((item, idx) => {
            const isReps = item.mode === "reps";
            const indexLabel = String(idx + 1).padStart(2, "0");
            return (
              <article
                key={item.id}
                onClick={() => onSelect(item)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(item);
                  }
                }}
                className={`group panel rounded-2xl p-5 flex flex-col justify-between gap-5 cursor-pointer hover:bg-surface-2 hover:-translate-y-0.5 active:scale-[0.985] transition-all duration-150 relative overflow-hidden ${
                  isReps ? "hover:border-active/70" : "hover:border-amber/70"
                }`}
              >
                {/* Thin top accent bar */}
                <span
                  className={`absolute top-0 left-0 right-0 h-[3px] ${
                    isReps ? "bg-active" : "bg-amber"
                  }`}
                />

                <div className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-dim tabular-nums">
                        {indexLabel}
                      </span>
                      <span
                        className={`text-[11px] font-mono font-bold tracking-[0.12em] uppercase px-2 py-0.5 rounded-md ${
                          isReps ? "bg-active/15 text-active" : "bg-amber/15 text-amber"
                        }`}
                      >
                        {isReps ? "Reps" : "Timed"}
                      </span>
                    </div>
                    {item.isCustom && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditCustom(item);
                          }}
                          className="w-8 h-8 grid place-items-center rounded-lg text-muted hover:text-active hover:bg-active/15 transition"
                          title="Edit exercise"
                          aria-label={`Edit ${item.name}`}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (window.confirm(`Delete "${item.name}"?`)) {
                              onDeleteCustom(item.id);
                            }
                          }}
                          className="w-8 h-8 grid place-items-center rounded-lg text-muted hover:text-crimson hover:bg-crimson/15 transition"
                          title="Delete custom exercise"
                          aria-label={`Delete ${item.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div>
                    <h3 className="font-display text-2xl sm:text-[26px] font-extrabold text-ink leading-[1.02] tracking-tight uppercase">
                      {item.name}
                    </h3>
                    <div className="flex items-baseline gap-2 mt-2.5">
                      <span
                        className={`font-display tabular-nums text-5xl font-extrabold leading-none tracking-tight ${
                          isReps ? "text-active" : "text-amber"
                        }`}
                      >
                        {item.target}
                      </span>
                      <span className="text-[11px] font-mono font-bold tracking-[0.12em] uppercase text-muted">
                        {isReps ? "reps / set" : "sec work"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-4 text-xs font-mono font-semibold text-muted tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <Repeat className="w-3.5 h-3.5 text-dim" />
                      {item.sets} sets
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Timer className="w-3.5 h-3.5 text-dim" />
                      {item.rest}s rest
                    </span>
                  </div>

                  <div className="pt-3 border-t border-line flex items-center justify-between text-xs font-mono font-bold tracking-wider uppercase text-ink">
                    <span className={isReps ? "group-hover:text-active transition" : "group-hover:text-amber transition"}>
                      Begin Session
                    </span>
                    <ArrowUpRight
                      className={`w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                        isReps ? "text-active" : "text-amber"
                      }`}
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
