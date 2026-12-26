import { X, Mic, Shield, Keyboard } from "lucide-react";

function TriggerChip({ children, tone = "active" }) {
  const cls =
    tone === "amber"
      ? "bg-amber/15 border-amber/35 text-amber"
      : tone === "neutral"
      ? "bg-surface-3 border-line-strong text-ink"
      : "bg-active/15 border-active/35 text-active";
  return (
    <code className={`inline-block font-mono text-xs font-bold px-2 py-0.5 rounded-md border ${cls}`}>
      {children}
    </code>
  );
}

const KEY_SHORTCUTS = [
  { key: "Space", desc: "Primary (+1 Rep / Start / +10s)" },
  { key: "P", desc: "Pause / Resume" },
  { key: "Z / ⌫", desc: "Undo last rep" },
  { key: "R", desc: "Reset current set / rest" },
  { key: "N", desc: "Done set / Skip rest" },
  { key: "M", desc: "Toggle microphone" },
  { key: "Esc", desc: "Close modal / drawer" },
];

export function CheatSheetModal({ open, onClose }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Voice Commands and Keyboard Shortcuts"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="panel border-line-strong rounded-2xl w-full max-w-2xl max-h-[90dvh] overflow-y-auto kinetic-scroll flex flex-col animate-fade-in">
        <div className="h-1 w-full bg-active shrink-0" />

        <div className="p-5 sm:p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-3xl font-extrabold uppercase tracking-tight inline-flex items-center gap-2.5 text-ink">
              <span className="w-9 h-9 rounded-xl bg-active text-active-ink grid place-items-center shrink-0">
                <Mic className="w-5 h-5 stroke-[2.5]" />
              </span>
              <span>Voice, Pacer &amp; Keys</span>
            </h3>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 grid place-items-center rounded-xl bg-surface-2 hover:bg-surface-3 border border-line text-ink transition active:scale-95"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="bg-surface-2 border border-line rounded-2xl p-4 flex flex-col gap-3">
              <div>
                <h4 className="font-mono text-xs font-bold tracking-[0.14em] uppercase text-active">
                  Rep Triggers (+1 Rep)
                </h4>
                <p className="text-xs text-muted mt-1">
                  420ms debounce + dynamic <strong className="text-ink">Echo Shield</strong> prevents double counts.
                </p>
              </div>
              <div className="flex flex-col gap-2.5 text-xs text-ink">
                <div className="flex flex-wrap gap-1.5">
                  <TriggerChip>Count</TriggerChip>
                  <TriggerChip>One</TriggerChip>
                  <TriggerChip>Plus one</TriggerChip>
                  <TriggerChip>Rep</TriggerChip>
                  <TriggerChip>Up</TriggerChip>
                  <TriggerChip>Next</TriggerChip>
                  <TriggerChip>Done</TriggerChip>
                  <TriggerChip>Yes</TriggerChip>
                </div>
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-muted block mb-1.5 font-semibold">
                    Hinglish &amp; Hindi (HI-IN)
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <TriggerChip>ek</TriggerChip>
                    <TriggerChip>do</TriggerChip>
                    <TriggerChip>teen</TriggerChip>
                    <TriggerChip>एक</TriggerChip>
                    <TriggerChip>दो</TriggerChip>
                    <TriggerChip>गिन</TriggerChip>
                    <TriggerChip>हाँ</TriggerChip>
                    <TriggerChip>एक और</TriggerChip>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-surface-2 border border-line rounded-2xl p-4 flex flex-col gap-3">
              <h4 className="font-mono text-xs font-bold tracking-[0.14em] uppercase text-amber">
                Workout Commands
              </h4>
              <ul className="flex flex-col gap-2 text-xs text-muted">
                <li className="flex items-center justify-between gap-2">
                  <span className="flex flex-wrap gap-1">
                    <TriggerChip tone="amber">Start</TriggerChip>
                    <TriggerChip tone="amber">शुरू</TriggerChip>
                  </span>
                  <span className="font-semibold text-ink">Go / Resume</span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span className="flex flex-wrap gap-1">
                    <TriggerChip tone="amber">Pause</TriggerChip>
                    <TriggerChip tone="amber">रुको</TriggerChip>
                  </span>
                  <span className="font-semibold text-ink">Pause</span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span className="flex flex-wrap gap-1">
                    <TriggerChip tone="amber">Rest</TriggerChip>
                    <TriggerChip tone="amber">आराम</TriggerChip>
                  </span>
                  <span className="font-semibold text-ink">Done / Skip</span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span className="flex flex-wrap gap-1">
                    <TriggerChip tone="amber">Add time</TriggerChip>
                    <TriggerChip tone="amber">दस सेकंड</TriggerChip>
                  </span>
                  <span className="font-semibold text-ink">+10 seconds</span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span className="flex flex-wrap gap-1">
                    <TriggerChip tone="amber">Reset</TriggerChip>
                    <TriggerChip tone="amber">रीसेट</TriggerChip>
                  </span>
                  <span className="font-semibold text-ink">Reset set</span>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span className="flex flex-wrap gap-1">
                    <TriggerChip tone="amber">Finish</TriggerChip>
                    <TriggerChip tone="amber">खत्म</TriggerChip>
                  </span>
                  <span className="font-semibold text-ink">End &amp; save</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Keyboard Shortcuts */}
          <div className="bg-surface-2 border border-line rounded-2xl p-4 flex flex-col gap-3">
            <h4 className="font-mono text-xs font-bold tracking-[0.14em] uppercase text-ink inline-flex items-center gap-2">
              <Keyboard className="w-4 h-4 text-muted" />
              <span>Keyboard Shortcuts (In Workout)</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {KEY_SHORTCUTS.map((s) => (
                <div key={s.key} className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-muted font-medium">{s.desc}</span>
                  <TriggerChip tone="neutral">{s.key}</TriggerChip>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-amber/10 border border-amber/35 px-4 py-3 text-xs sm:text-sm text-ink flex items-start gap-2.5">
            <Shield className="w-4 h-4 text-amber shrink-0 mt-0.5" />
            <span>
              <strong className="text-amber">Noisy gym or offline?</strong> Enable the built-in{" "}
              <strong className="font-mono">Auto-Pacer (1.5s–4s)</strong> inside any rep workout for
              100% hands-free pacing without a microphone.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
