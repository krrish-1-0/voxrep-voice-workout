import { useMemo, useState } from "react";
import { Plus, Trash2, Pencil, ArrowUpRight, Repeat, Timer } from "lucide-react";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "reps", label: "Reps" },
  { id: "timer", label: "Timer / HIIT" },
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
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            Select Workout
          </h2>
          <p className="text-sm text-muted mt-0.5">
            Hands-free via <strong className="text-ink">Voice</strong>,{" "}
            <strong className="text-ink">Auto-Pacer</strong>, or <strong className="text-ink">Tap</strong>.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenCustom}
          className="min-h-[48px] inline-flex items-center gap-2 px-5 rounded-xl bg-active text-active-ink font-extrabold text-sm tracking-wide hover:brightness-105 active:scale-95 transition"
        >
          <Plus className="w-5 h-5 stroke-[2.75]" />
          <span>New Exercise</span>
        </button>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4" role="tablist" aria-label="Filter exercises">
        {FILTERS.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(f.id)}
              className={`shrink-0 min-h-[40px] inline-flex items-center gap-2 px-4 rounded-xl text-xs font-extrabold tracking-wide uppercase border transition active:scale-95 ${
                active
                  ? "bg-ink text-canvas border-ink"
                  : "bg-surface text-muted border-line hover:text-ink hover:bg-surface-2"
              }`}
            >
              <span>{f.label}</span>
              <span
                className={`tabular-nums text-[11px] px-1.5 py-0.5 rounded-md leading-none ${
                  active ? "bg-canvas/20 text-canvas" : "bg-surface-3 text-muted"
                }`}
              >
                {counts[f.id]}
              </span>
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <div className="panel rounded-2xl p-10 text-center">
          <p className="text-base font-semibold text-ink">No exercises in this category yet.</p>
          <p className="text-sm text-muted mt-1">
            Tap <strong className="text-active">New Exercise</strong> to create a custom rep or timer routine.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-3.5">
          {visible.map((item) => {
            const isReps = item.mode === "reps";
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
                className={`group panel rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 cursor-pointer hover:bg-surface-2 active:scale-[0.985] transition border-l-4 ${
                  isReps
                    ? "border-l-active hover:border-line-strong hover:border-l-active"
                    : "border-l-amber hover:border-line-strong hover:border-l-amber"
                }`}
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`text-[10px] font-extrabold tracking-[0.14em] uppercase px-2 py-1 rounded-md ${
                        isReps ? "bg-active/15 text-active" : "bg-amber/15 text-amber"
                      }`}
                    >
                      {isReps ? "Rep Counter" : "Timer"}
                    </span>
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
                    <h3 className="font-display text-xl font-bold text-ink leading-tight">
                      {item.name}
                    </h3>
                    <div className="flex items-baseline gap-1.5 mt-2">
                      <span
                        className={`tabular-nums text-3xl font-extrabold leading-none tracking-tight ${
                          isReps ? "text-active" : "text-amber"
                        }`}
                      >
                        {item.target}
                      </span>
                      <span className="text-xs font-bold tracking-wider uppercase text-muted">
                        {isReps ? "reps / set" : "sec work"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-4 text-xs font-semibold text-muted tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <Repeat className="w-3.5 h-3.5 text-dim" />
                      {item.sets} sets
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Timer className="w-3.5 h-3.5 text-dim" />
                      {item.rest}s rest
                    </span>
                  </div>

                  <div className="pt-3 border-t border-line flex items-center justify-between text-xs font-extrabold tracking-wide uppercase text-ink">
                    <span className={isReps ? "group-hover:text-active transition" : "group-hover:text-amber transition"}>
                      Start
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
