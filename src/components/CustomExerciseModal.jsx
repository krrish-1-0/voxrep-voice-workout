import { useEffect, useState } from "react";
import { X } from "lucide-react";

const REST_PRESETS = [15, 30, 45, 60, 90];

export function CustomExerciseModal({ open, editingExercise, onClose, onSave }) {
  const [name, setName] = useState("");
  const [mode, setMode] = useState("reps");
  const [target, setTarget] = useState(15);
  const [sets, setSets] = useState(3);
  const [rest, setRest] = useState(45);

  useEffect(() => {
    if (open && editingExercise) {
      setName(editingExercise.name || "");
      setMode(editingExercise.mode || "reps");
      setTarget(editingExercise.target || 15);
      setSets(editingExercise.sets || 3);
      setRest(editingExercise.rest || 45);
    } else if (open) {
      setName("");
      setMode("reps");
      setTarget(15);
      setSets(3);
      setRest(45);
    }
  }, [open, editingExercise]);

  if (!open) return null;

  function handleModeChange(nextMode) {
    setMode(nextMode);
    if (!editingExercise) {
      setTarget(nextMode === "reps" ? 15 : 45);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      id: editingExercise?.id || `custom-${Date.now().toString(36)}`,
      name: name.trim(),
      mode,
      target: Math.max(1, Number(target) || 15),
      sets: Math.max(1, Number(sets) || 3),
      rest: Math.max(5, Number(rest) || 45),
      kcalPerUnit: mode === "reps" ? 0.5 : 0.15,
      isCustom: true,
    });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={editingExercise ? "Edit Exercise" : "New Exercise"}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="panel border-line-strong rounded-2xl w-full max-w-md overflow-hidden flex flex-col animate-fade-in">
        <div className={`h-1 w-full ${mode === "reps" ? "bg-active" : "bg-amber"}`} />

        <div className="p-5 sm:p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-mono font-bold tracking-[0.18em] uppercase text-muted">
                {editingExercise ? "Update Routine" : "Custom Routine"}
              </span>
              <h3 className="font-display text-3xl font-extrabold uppercase tracking-tight text-ink leading-none mt-0.5">
                {editingExercise ? "Edit Exercise" : "New Exercise"}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 grid place-items-center rounded-xl bg-surface-2 hover:bg-surface-3 border border-line text-ink transition active:scale-95"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="customName" className="text-[11px] font-mono font-bold tracking-[0.16em] uppercase text-muted">
                Exercise Name
              </label>
              <input
                id="customName"
                type="text"
                autoFocus
                required
                maxLength={36}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Kettlebell Swings"
                className="min-h-[48px] bg-surface-2 border border-line-strong rounded-xl px-3.5 text-base font-semibold text-ink placeholder:text-dim focus:border-active outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-mono font-bold tracking-[0.16em] uppercase text-muted">
                Mode
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleModeChange("reps")}
                  className={`min-h-[46px] px-3 rounded-xl border text-xs font-mono font-bold uppercase tracking-wider transition ${
                    mode === "reps"
                      ? "bg-active text-active-ink border-active"
                      : "bg-surface-2 border-line text-muted hover:text-ink"
                  }`}
                >
                  Rep Counter
                </button>
                <button
                  type="button"
                  onClick={() => handleModeChange("timer")}
                  className={`min-h-[46px] px-3 rounded-xl border text-xs font-mono font-bold uppercase tracking-wider transition ${
                    mode === "timer"
                      ? "bg-amber text-amber-ink border-amber"
                      : "bg-surface-2 border-line text-muted hover:text-ink"
                  }`}
                >
                  Timer / Hold
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="customTarget" className="text-[11px] font-mono font-bold tracking-[0.14em] uppercase text-muted">
                  {mode === "reps" ? "Reps" : "Sec"}
                </label>
                <input
                  id="customTarget"
                  type="number"
                  min={1}
                  max={500}
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  required
                  className="min-h-[48px] font-display tabular-nums text-2xl font-extrabold text-center bg-surface-2 border border-line-strong rounded-xl px-2 text-ink focus:border-active outline-none"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="customSets" className="text-[11px] font-mono font-bold tracking-[0.14em] uppercase text-muted">
                  Sets
                </label>
                <input
                  id="customSets"
                  type="number"
                  min={1}
                  max={30}
                  value={sets}
                  onChange={(e) => setSets(e.target.value)}
                  required
                  className="min-h-[48px] font-display tabular-nums text-2xl font-extrabold text-center bg-surface-2 border border-line-strong rounded-xl px-2 text-ink focus:border-active outline-none"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="customRest" className="text-[11px] font-mono font-bold tracking-[0.14em] uppercase text-muted">
                  Rest (s)
                </label>
                <input
                  id="customRest"
                  type="number"
                  min={5}
                  max={300}
                  value={rest}
                  onChange={(e) => setRest(e.target.value)}
                  required
                  className="min-h-[48px] font-display tabular-nums text-2xl font-extrabold text-center bg-surface-2 border border-line-strong rounded-xl px-2 text-ink focus:border-active outline-none"
                />
              </div>
            </div>

            {/* Quick Rest Preset Chips */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-dim mr-1">
                Quick Rest:
              </span>
              {REST_PRESETS.map((sec) => {
                const selected = Number(rest) === sec;
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setRest(sec)}
                    className={`min-h-[30px] px-2.5 rounded-lg text-[11px] font-mono font-bold border transition ${
                      selected
                        ? "bg-ink text-canvas border-ink"
                        : "bg-surface-2 text-muted border-line hover:text-ink"
                    }`}
                  >
                    {sec}s
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 min-h-[48px] rounded-xl bg-surface-2 hover:bg-surface-3 border border-line text-xs font-mono font-bold uppercase tracking-wider text-ink transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`flex-1 min-h-[48px] rounded-xl text-xs font-mono font-extrabold uppercase tracking-wider hover:brightness-105 active:scale-95 transition ${
                  mode === "reps" ? "bg-active text-active-ink" : "bg-amber text-amber-ink"
                }`}
              >
                {editingExercise ? "Save Changes" : "Save & Start"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
