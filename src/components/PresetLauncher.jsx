import { useMemo, useState } from "react";
import { Plus, Trash2, Pencil, ArrowRight, Target, Repeat, Timer } from "lucide-react";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "reps", label: "Rep Counter" },
  { id: "timer", label: "Timers / HIIT" },
  { id: "custom", label: "Custom" },
];

export function PresetLauncher({ exercises, onSelect, onOpenCustom, onEditCustom, onDeleteCustom }) {
  const [filter, setFilter] = useState("all");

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
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold">Choose Your Workout</h2>
          <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">
            Hands-free via <strong className="text-zinc-200">Voice</strong>, <strong className="text-zinc-200">Auto-Pacer</strong>, or <strong className="text-zinc-200">Tap</strong>.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenCustom}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-volt text-obsidian font-extrabold text-sm hover:shadow-[0_6px_22px_rgba(204,255,0,0.35)] active:scale-95 transition"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Custom Exercise</span>
        </button>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-3">
        {FILTERS.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                active
                  ? "bg-volt text-obsidian border-volt"
                  : "bg-white/[0.04] text-zinc-400 border-white/10 hover:text-zinc-100"
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <div className="glass-card rounded-2xl p-8 text-center text-sm text-zinc-400">
          No exercises in this filter yet. Tap <strong className="text-volt">Custom Exercise</strong> to create one.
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
                className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3.5 cursor-pointer hover:border-volt/50 hover:bg-zinc-900/90 hover:-translate-y-0.5 transition"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`text-[10px] font-bold tracking-widest uppercase px-2 py-1 rounded-md ${
                        isReps ? "bg-volt/15 text-volt" : "bg-cyanpulse/15 text-cyanpulse"
                      }`}
                    >
                      {isReps ? "Rep Counter" : "Timer"}
                    </span>
                    {item.isCustom && (
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditCustom(item);
                          }}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-volt hover:bg-volt/15 transition"
                          title="Edit exercise"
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
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-crimson hover:bg-crimson/15 transition"
                          title="Delete custom exercise"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                  <h3 className="font-display text-lg sm:text-xl font-bold mt-2.5">{item.name}</h3>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
                  <span className="inline-flex items-center gap-1">
                    <Target className="w-3.5 h-3.5 text-zinc-500" />
                    {isReps ? `${item.target} reps` : `${item.target}s`}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Repeat className="w-3.5 h-3.5 text-zinc-500" />
                    {item.sets} sets
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Timer className="w-3.5 h-3.5 text-zinc-500" />
                    {item.rest}s rest
                  </span>
                </div>

                <div className="pt-2.5 border-t border-white/10 flex items-center justify-between text-xs font-bold text-volt">
                  <span>Start Workout</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
