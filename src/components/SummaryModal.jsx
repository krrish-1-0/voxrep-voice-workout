import { Trophy, CheckCircle2 } from "lucide-react";
import { formatTime } from "../data/presets";

export function SummaryModal({ summary, onClose }) {
  if (!summary) return null;

  const isReps = summary.record.mode === "reps";

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="panel border-line-strong rounded-2xl w-full max-w-md p-6 flex flex-col gap-5 text-center animate-fade-in">
        <div
          className={`mx-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-extrabold tracking-[0.14em] uppercase ${
            summary.isNewPR ? "bg-amber text-amber-ink" : "bg-active text-active-ink"
          }`}
        >
          {summary.isNewPR ? (
            <Trophy className="w-4 h-4 stroke-[2.5]" />
          ) : (
            <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
          )}
          <span>{summary.isNewPR ? "New Personal Record" : "Workout Saved"}</span>
        </div>

        <div>
          <h3 className="font-display text-3xl font-bold tracking-tight text-ink">
            Session Complete
          </h3>
          <p className="text-sm font-semibold text-muted mt-1">{summary.record.exercise}</p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-surface-2 border border-line rounded-2xl p-4">
            <div className="text-[10px] font-bold tracking-[0.14em] uppercase text-muted">
              {isReps ? "Total Reps" : "Work Time"}
            </div>
            <div
              className={`tabular-nums text-3xl font-extrabold mt-1 leading-none ${
                isReps ? "text-active" : "text-amber"
              }`}
            >
              {isReps ? summary.record.totalReps : formatTime(summary.record.durationSeconds)}
            </div>
          </div>

          <div className="bg-surface-2 border border-line rounded-2xl p-4">
            <div className="text-[10px] font-bold tracking-[0.14em] uppercase text-muted">
              Sets
            </div>
            <div className="tabular-nums text-3xl font-extrabold mt-1 leading-none text-ink">
              {summary.record.setsCompleted}
              <span className="text-lg text-muted font-bold">/{summary.record.targetSets}</span>
            </div>
          </div>

          <div className="bg-surface-2 border border-line rounded-2xl p-4">
            <div className="text-[10px] font-bold tracking-[0.14em] uppercase text-muted">
              Duration
            </div>
            <div className="tabular-nums text-3xl font-extrabold mt-1 leading-none text-amber">
              {formatTime(summary.record.durationSeconds)}
            </div>
          </div>

          <div className="bg-surface-2 border border-line rounded-2xl p-4">
            <div className="text-[10px] font-bold tracking-[0.14em] uppercase text-muted">
              Est. Energy
            </div>
            <div className="tabular-nums text-3xl font-extrabold mt-1 leading-none text-ink">
              {summary.record.estimatedCalories}
              <span className="text-xs font-bold text-muted ml-1">kcal</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[56px] rounded-2xl bg-active text-active-ink font-display font-extrabold text-base tracking-wide hover:brightness-105 active:scale-95 transition"
        >
          DONE
        </button>
      </div>
    </div>
  );
}
