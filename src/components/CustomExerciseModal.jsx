import { useEffect, useState } from "react";
import { X } from "lucide-react";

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
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="panel border-line-strong rounded-2xl w-full max-w-md p-5 sm:p-6 flex flex-col gap-5 animate-fade-in">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl font-bold tracking-tight text-ink">
            {editingExercise ? "Edit Exercise" : "New Exercise"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 grid place-items-center rounded-xl bg-surface-2 hover:bg-surface-3 border border-line text-ink transition"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="customName" className="text-xs font-extrabold tracking-wider uppercase text-muted">
              Exercise Name
            </label>
            <input
              id="customName"
              type="text"
              required
              maxLength={36}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Kettlebell Swings"
              className="min-h-[48px] bg-surface-2 border border-line-strong rounded-xl px-3.5 text-base font-semibold text-ink placeholder:text-dim focus:border-active outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-extrabold tracking-wider uppercase text-muted">
              Mode
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleModeChange("reps")}
                className={`min-h-[48px] px-3 rounded-xl border text-sm font-extrabold tracking-wide transition ${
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
                className={`min-h-[48px] px-3 rounded-xl border text-sm font-extrabold tracking-wide transition ${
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
              <label htmlFor="customTarget" className="text-[11px] font-extrabold tracking-wider uppercase text-muted">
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
                className="min-h-[48px] tabular-nums text-lg font-extrabold text-center bg-surface-2 border border-line-strong rounded-xl px-2 text-ink focus:border-active outline-none"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="customSets" className="text-[11px] font-extrabold tracking-wider uppercase text-muted">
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
                className="min-h-[48px] tabular-nums text-lg font-extrabold text-center bg-surface-2 border border-line-strong rounded-xl px-2 text-ink focus:border-active outline-none"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="customRest" className="text-[11px] font-extrabold tracking-wider uppercase text-muted">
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
                className="min-h-[48px] tabular-nums text-lg font-extrabold text-center bg-surface-2 border border-line-strong rounded-xl px-2 text-ink focus:border-active outline-none"
              />
            </div>
          </div>

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[50px] rounded-xl bg-surface-2 hover:bg-surface-3 border border-line text-sm font-bold text-ink transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 min-h-[50px] rounded-xl bg-active text-active-ink text-sm font-extrabold tracking-wide hover:brightness-105 active:scale-95 transition"
            >
              {editingExercise ? "Save Changes" : "Save & Start"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
