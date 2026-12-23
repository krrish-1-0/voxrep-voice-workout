import { X, Mic } from "lucide-react";

export function CheatSheetModal({ open, onClose }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="glass-card rounded-2xl w-full max-w-2xl p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-bold inline-flex items-center gap-2">
            <Mic className="w-5 h-5 text-volt" />
            <span>Hands-Free Voice &amp; Pacer Guide</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-zinc-400 hover:text-zinc-100"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <h4 className="font-display text-sm font-bold text-volt mb-1">
              Rep Counting Triggers (+1 Rep)
            </h4>
            <p className="text-xs text-zinc-400 mb-3">
              Protected by 450ms debounce + <strong>Echo Shield</strong> so spoken feedback never double-counts.
            </p>
            <ul className="flex flex-col gap-2 text-xs sm:text-sm text-zinc-300">
              <li>
                <code className="bg-white/10 px-1.5 py-0.5 rounded font-mono">"Count"</code> /{" "}
                <code className="bg-white/10 px-1.5 py-0.5 rounded font-mono">"One"</code> /{" "}
                <code className="bg-white/10 px-1.5 py-0.5 rounded font-mono">"Plus one"</code>
              </li>
              <li>
                <code className="bg-white/10 px-1.5 py-0.5 rounded font-mono">"Rep"</code> /{" "}
                <code className="bg-white/10 px-1.5 py-0.5 rounded font-mono">"Up"</code> /{" "}
                <code className="bg-white/10 px-1.5 py-0.5 rounded font-mono">"Next"</code> /{" "}
                <code className="bg-white/10 px-1.5 py-0.5 rounded font-mono">"Done"</code>
              </li>
              <li>
                Any English or Hindi number:{" "}
                <code className="bg-white/10 px-1.5 py-0.5 rounded font-mono">"1"</code>,{" "}
                <code className="bg-white/10 px-1.5 py-0.5 rounded font-mono">"ek"</code>,{" "}
                <code className="bg-white/10 px-1.5 py-0.5 rounded font-mono">"do"</code>,{" "}
                <code className="bg-white/10 px-1.5 py-0.5 rounded font-mono">"teen"</code>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-display text-sm font-bold text-cyanpulse mb-2">
              Workout &amp; Timer Commands
            </h4>
            <ul className="flex flex-col gap-2 text-xs sm:text-sm text-zinc-300">
              <li>
                <code className="bg-white/10 px-1.5 py-0.5 rounded font-mono">"Start"</code> /{" "}
                <code className="bg-white/10 px-1.5 py-0.5 rounded font-mono">"Resume"</code> &rarr; Start/Resume
              </li>
              <li>
                <code className="bg-white/10 px-1.5 py-0.5 rounded font-mono">"Pause"</code> /{" "}
                <code className="bg-white/10 px-1.5 py-0.5 rounded font-mono">"Hold"</code> /{" "}
                <code className="bg-white/10 px-1.5 py-0.5 rounded font-mono">"Wait"</code> &rarr; Pause
              </li>
              <li>
                <code className="bg-white/10 px-1.5 py-0.5 rounded font-mono">"Rest"</code> /{" "}
                <code className="bg-white/10 px-1.5 py-0.5 rounded font-mono">"Next set"</code> &rarr; Done set / Skip rest
              </li>
              <li>
                <code className="bg-white/10 px-1.5 py-0.5 rounded font-mono">"Add time"</code> /{" "}
                <code className="bg-white/10 px-1.5 py-0.5 rounded font-mono">"Plus ten"</code> &rarr; +10s
              </li>
              <li>
                <code className="bg-white/10 px-1.5 py-0.5 rounded font-mono">"Reset"</code> &rarr; Reset current set
              </li>
              <li>
                <code className="bg-white/10 px-1.5 py-0.5 rounded font-mono">"Finish"</code> /{" "}
                <code className="bg-white/10 px-1.5 py-0.5 rounded font-mono">"Save"</code> &rarr; End &amp; save
              </li>
            </ul>
          </div>
        </div>

        <div className="rounded-xl bg-white/[0.04] border border-white/10 px-3.5 py-2.5 text-xs text-zinc-300">
          <strong className="text-volt">Noisy gym or mic unsupported?</strong> Turn on the built-in{" "}
          <strong>Auto-Pacer</strong> (<code className="font-mono">1.5s – 4s</code>) inside any rep workout for guaranteed hands-free counting offline!
        </div>
      </div>
    </div>
  );
}
