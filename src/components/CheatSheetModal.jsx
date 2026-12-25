import { X, Mic, Shield } from "lucide-react";

function TriggerChip({ children, tone = "active" }) {
  const cls =
    tone === "amber"
      ? "bg-amber/15 border-amber/35 text-amber"
      : "bg-active/15 border-active/35 text-active";
  return (
    <code className={`inline-block font-mono text-xs font-bold px-2 py-0.5 rounded-md border ${cls}`}>
      {children}
    </code>
  );
}

export function CheatSheetModal({ open, onClose }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="panel border-line-strong rounded-2xl w-full max-w-2xl p-5 sm:p-6 flex flex-col gap-5 animate-fade-in">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-2xl font-bold tracking-tight inline-flex items-center gap-2.5 text-ink">
            <span className="w-9 h-9 rounded-xl bg-active text-active-ink grid place-items-center shrink-0">
              <Mic className="w-5 h-5 stroke-[2.5]" />
            </span>
            <span>Voice &amp; Pacer Guide</span>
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-surface-2 border border-line rounded-2xl p-4 flex flex-col gap-3">
            <div>
              <h4 className="font-display text-sm font-bold tracking-wider uppercase text-active">
                Rep Triggers (+1 Rep)
              </h4>
              <p className="text-xs text-muted mt-1">
                450ms debounce + <strong className="text-ink">Echo Shield</strong> prevents double counts.
              </p>
            </div>
            <div className="flex flex-col gap-2.5 text-xs sm:text-sm text-ink">
              <div className="flex flex-wrap gap-1.5">
                <TriggerChip>Count</TriggerChip>
                <TriggerChip>One</TriggerChip>
                <TriggerChip>Plus one</TriggerChip>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <TriggerChip>Rep</TriggerChip>
                <TriggerChip>Up</TriggerChip>
                <TriggerChip>Next</TriggerChip>
                <TriggerChip>Done</TriggerChip>
              </div>
              <div>
                <span className="text-xs text-muted block mb-1.5 font-semibold">
                  English &amp; Hindi numbers:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <TriggerChip>1..10</TriggerChip>
                  <TriggerChip>ek</TriggerChip>
                  <TriggerChip>do</TriggerChip>
                  <TriggerChip>teen</TriggerChip>
                  <TriggerChip>char</TriggerChip>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-surface-2 border border-line rounded-2xl p-4 flex flex-col gap-3">
            <h4 className="font-display text-sm font-bold tracking-wider uppercase text-amber">
              Workout Commands
            </h4>
            <ul className="flex flex-col gap-2 text-xs sm:text-sm text-muted">
              <li className="flex items-center justify-between gap-2">
                <span className="flex gap-1.5">
                  <TriggerChip tone="amber">Start</TriggerChip>
                  <TriggerChip tone="amber">Resume</TriggerChip>
                </span>
                <span className="font-semibold text-ink">Go / Resume</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="flex gap-1.5">
                  <TriggerChip tone="amber">Pause</TriggerChip>
                  <TriggerChip tone="amber">Hold</TriggerChip>
                </span>
                <span className="font-semibold text-ink">Pause</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="flex gap-1.5">
                  <TriggerChip tone="amber">Rest</TriggerChip>
                  <TriggerChip tone="amber">Next set</TriggerChip>
                </span>
                <span className="font-semibold text-ink">Done / Skip</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <TriggerChip tone="amber">Add time</TriggerChip>
                <span className="font-semibold text-ink">+10 seconds</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <TriggerChip tone="amber">Reset</TriggerChip>
                <span className="font-semibold text-ink">Reset set</span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="flex gap-1.5">
                  <TriggerChip tone="amber">Finish</TriggerChip>
                  <TriggerChip tone="amber">Save</TriggerChip>
                </span>
                <span className="font-semibold text-ink">End &amp; save</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="rounded-xl bg-amber/10 border border-amber/35 px-4 py-3 text-xs sm:text-sm text-ink flex items-start gap-2.5">
          <Shield className="w-4 h-4 text-amber shrink-0 mt-0.5" />
          <span>
            <strong className="text-amber">Noisy gym or mic unavailable?</strong> Enable the built-in{" "}
            <strong className="font-mono">Auto-Pacer (1.5s–4s)</strong> inside any rep workout for
            100% offline hands-free pacing.
          </span>
        </div>
      </div>
    </div>
  );
}
