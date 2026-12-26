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
      aria-label="Session Complete"
    >
      <div className="panel border-line-strong rounded-2xl w-full max-w-md overflow-hidden flex flex-col animate-fade-in">
        <div className={`h-1.5 w-full ${summary.isNewPR ? "bg-amber" : "bg-active"}`} />

        <div className="p-6 flex flex-col gap-5 text-center">
          <div
            className={`mx-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[11px] font-mono font-extrabold tracking-[0.16em] uppercase ${
              summary.isNewPR ? "bg-amber text-amber-ink" : "bg-active text-active-ink"
            }`}
          >
            {summary.isNewPR ? (
              <Trophy className="w-4 h-4 stroke-[2.5]" />
            ) : (
              <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
            )}
            <span>{summary.isNewPR ? "New Personal Record" : "Session Saved"}</span>
          </div>

          <div>
            <h3 className="font-display text-4xl font-extrabold uppercase tracking-tight text-ink leading-none">
              Session Complete
            </h3>
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-muted mt-1.5">
              {summary.record.exercise}
            </p>
          </div>

          <div className="grid grid-cols-2 border border-line rounded-2xl overflow-hidden bg-surface-2">
            <div className="p-4 border-b border-r border-line">
              <div className="text-[11px] font-mono font-bold tracking-[0.14em] uppercase text-muted">
                {isReps ? "Total Reps" : "Work Time"}
              </div>
              <div
                className={`font-display tabular-nums text-4xl font-extrabold mt-1 leading-none ${
                  isReps ? "text-active" : "text-amber"
                }`}
              >
                {isReps ? summary.record.totalReps : formatTime(summary.record.durationSeconds)}
              </div>
            </div>

            <div className="p-4 border-b border-line">
              <div className="text-[11px] font-mono font-bold tracking-[0.14em] uppercase text-muted">
                Sets
              </div>
              <div className="font-display tabular-nums text-4xl font-extrabold mt-1 leading-none text-ink">
                {summary.record.setsCompleted}
                <span className="text-xl text-muted font-bold">/{summary.record.targetSets}</span>
              </div>
            </div>

            <div className="p-4 border-r border-line">
              <div className="text-[11px] font-mono font-bold tracking-[0.14em] uppercase text-muted">
                Duration
              </div>
              <div className="font-display tabular-nums text-4xl font-extrabold mt-1 leading-none text-amber">
                {formatTime(summary.record.durationSeconds)}
              </div>
            </div>

            <div className="p-4">
              <div className="text-[11px] font-mono font-bold tracking-[0.14em] uppercase text-muted">
                Est. Energy
              </div>
              <div className="font-display tabular-nums text-4xl font-extrabold mt-1 leading-none text-ink">
                {summary.record.estimatedCalories}
                <span className="text-xs font-mono font-bold text-muted ml-1 uppercase">kcal</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[54px] rounded-2xl bg-active text-active-ink font-mono font-extrabold text-sm tracking-wider uppercase hover:brightness-105 active:scale-95 transition"
          >
            Done · Back to Library
          </button>
        </div>
      </div>
    </div>
  );
}
