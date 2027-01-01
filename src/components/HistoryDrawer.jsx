import { useRef, useState } from "react";
import { X, Download, Upload, Trash2 } from "lucide-react";
import { exportHistoryCSV, exportHistoryJSON, formatTime, toLocalDateKey } from "../data/presets";

export function HistoryDrawer({ open, onClose, history, onDeleteItem, onClearHistory, onImportHistory }) {
  const [chartMetric, setChartMetric] = useState("reps"); // 'reps' | 'minutes'
  const [confirmClear, setConfirmClear] = useState(false);
  const [pendingImport, setPendingImport] = useState(null);
  const [importError, setImportError] = useState("");
  const fileInputRef = useRef(null);

  if (!open) return null;

  const days = [];
  const today = new Date();
  const todayKey = toLocalDateKey(today);
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    days.push({
      key: toLocalDateKey(d),
      label: d.toLocaleDateString(undefined, { weekday: "short" }),
      isToday: toLocalDateKey(d) === todayKey,
      reps: 0,
      seconds: 0,
    });
  }

  let weeklyTotal = 0;
  let weeklySessions = 0;
  history.forEach((h) => {
    const key = toLocalDateKey(new Date(h.dateISO));
    const match = days.find((d) => d.key === key);
    if (match) {
      match.reps += Number(h.totalReps) || 0;
      match.seconds += Number(h.durationSeconds) || 0;
      weeklySessions += 1;
      weeklyTotal +=
        chartMetric === "reps" ? Number(h.totalReps) || 0 : Number(h.durationSeconds) || 0;
    }
  });

  const maxVal = Math.max(
    chartMetric === "reps" ? 10 : 60,
    ...days.map((d) => (chartMetric === "reps" ? d.reps : d.seconds))
  );

  const isRepsChart = chartMetric === "reps";

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Workout History and Analytics"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-canvas border-l border-line w-full sm:max-w-md h-full p-4 sm:p-5 flex flex-col gap-4 overflow-y-auto kinetic-scroll">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-mono font-bold tracking-[0.18em] uppercase text-active">
              Analytics
            </span>
            <h3 className="font-display text-3xl font-extrabold uppercase tracking-tight text-ink leading-none mt-0.5">
              Workout Log
            </h3>
            <p className="text-xs font-mono font-semibold text-muted mt-1 tabular-nums">
              {weeklySessions} {weeklySessions === 1 ? "session" : "sessions"} in last 7 days
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 grid place-items-center rounded-xl bg-surface-2 hover:bg-surface-3 border border-line text-ink transition active:scale-95"
            aria-label="Close history"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* High-Contrast 7-Day Analytics Chart */}
        <div className="panel rounded-2xl p-4 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1 bg-surface-2 rounded-xl p-1 border border-line">
              <button
                type="button"
                onClick={() => setChartMetric("reps")}
                className={`min-h-[32px] px-3 rounded-lg text-[11px] font-mono font-bold tracking-wider uppercase transition ${
                  isRepsChart ? "bg-active text-active-ink" : "text-muted hover:text-ink"
                }`}
              >
                Reps
              </button>
              <button
                type="button"
                onClick={() => setChartMetric("minutes")}
                className={`min-h-[32px] px-3 rounded-lg text-[11px] font-mono font-bold tracking-wider uppercase transition ${
                  !isRepsChart ? "bg-amber text-amber-ink" : "text-muted hover:text-ink"
                }`}
              >
                Time
              </button>
            </div>

            <div className="text-right">
              <div
                className={`font-display tabular-nums text-4xl font-extrabold leading-none ${
                  isRepsChart ? "text-active" : "text-amber"
                }`}
              >
                {isRepsChart
                  ? weeklyTotal.toLocaleString()
                  : `${Math.round(weeklyTotal / 60)}m`}
              </div>
              <div className="text-[11px] font-mono font-bold tracking-[0.14em] uppercase text-muted mt-0.5">
                {isRepsChart ? "7-DAY REPS" : "7-DAY TIME"}
              </div>
            </div>
          </div>

          <div className="pt-2 relative">
            <div className="absolute inset-x-0 top-2 h-28 flex flex-col justify-between pointer-events-none">
              <div className="border-t border-dashed border-line" />
              <div className="border-t border-dashed border-line" />
              <div className="border-b border-line-strong" />
            </div>

            <div className="relative z-10 grid grid-cols-7 gap-2 items-end">
              {days.map((d) => {
                const raw = isRepsChart ? d.reps : d.seconds;
                const pct = raw > 0 ? Math.max(10, Math.round((raw / maxVal) * 100)) : 4;
                const valLabel =
                  raw === 0
                    ? ""
                    : isRepsChart
                    ? String(d.reps)
                    : d.seconds >= 60
                    ? `${Math.round(d.seconds / 60)}m`
                    : `${d.seconds}s`;

                return (
                  <div key={d.key} className="flex flex-col items-center gap-2">
                    <div className="w-full h-28 flex flex-col justify-end items-center">
                      {valLabel && (
                        <span
                          className={`font-mono tabular-nums text-[11px] font-bold mb-1 leading-none ${
                            isRepsChart ? "text-active" : "text-amber"
                          }`}
                        >
                          {valLabel}
                        </span>
                      )}
                      <div
                        className={`w-full max-w-[30px] rounded-t-md rounded-b-none transition-all duration-300 ${
                          raw === 0
                            ? "bg-surface-3"
                            : isRepsChart
                            ? "bg-active"
                            : "bg-amber"
                        }`}
                        style={{ height: `${pct}%` }}
                        title={
                          isRepsChart
                            ? `${d.label}: ${d.reps} reps`
                            : `${d.label}: ${formatTime(d.seconds)}`
                        }
                      />
                    </div>
                    <span
                      className={`text-[11px] font-mono font-bold leading-none uppercase ${
                        d.isToday ? "text-ink" : "text-muted"
                      }`}
                    >
                      {d.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Export & Clear Actions */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!history.length}
            onClick={() => exportHistoryJSON(history)}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-surface-2 hover:bg-surface-3 border border-line text-xs font-mono font-bold uppercase text-ink transition disabled:opacity-35"
          >
            <Download className="w-3.5 h-3.5" />
            <span>JSON</span>
          </button>
          <button
            type="button"
            disabled={!history.length}
            onClick={() => exportHistoryCSV(history)}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-surface-2 hover:bg-surface-3 border border-line text-xs font-mono font-bold uppercase text-ink transition disabled:opacity-35"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
          {onImportHistory && (
            <>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-surface-2 hover:bg-surface-3 border border-line text-xs font-mono font-bold uppercase text-ink transition"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Restore</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  setImportError("");
                  const reader = new FileReader();
                  reader.onload = () => {
                    try {
                      const parsed = JSON.parse(String(reader.result || "[]"));
                      const arr = Array.isArray(parsed) ? parsed : Array.isArray(parsed.history) ? parsed.history : null;
                      if (!arr || !arr.every((item) => item && typeof item.exercise === "string")) {
                        setImportError("File does not look like a VOXREP JSON backup.");
                        return;
                      }
                      setPendingImport(arr);
                    } catch {
                      setImportError("Could not parse JSON backup file.");
                    }
                  };
                  reader.readAsText(file);
                }}
              />
            </>
          )}

          {!confirmClear ? (
            <button
              type="button"
              disabled={!history.length}
              onClick={() => setConfirmClear(true)}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-crimson/15 hover:bg-crimson border border-crimson/55 text-crimson hover:text-crimson-ink text-xs font-mono font-bold uppercase ml-auto transition disabled:opacity-35"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear All</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5 ml-auto">
              <button
                type="button"
                onClick={() => {
                  onClearHistory();
                  setConfirmClear(false);
                }}
                className="min-h-[38px] px-3 rounded-xl bg-crimson text-crimson-ink text-xs font-mono font-bold uppercase transition"
              >
                Confirm Clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="min-h-[38px] px-2.5 rounded-xl border border-line text-xs font-mono font-bold uppercase text-muted hover:text-ink transition"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        {importError && (
          <p className="text-xs font-mono text-crimson">{importError}</p>
        )}

        {pendingImport && onImportHistory && (
          <div className="panel rounded-xl p-3 flex items-center justify-between gap-2 border border-active/40">
            <span className="text-xs font-mono text-ink">
              Restore <strong>{pendingImport.length}</strong> workout sessions?
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onImportHistory(pendingImport);
                  setPendingImport(null);
                }}
                className="px-3 py-1.5 rounded-lg bg-active text-active-ink text-xs font-mono font-bold uppercase"
              >
                Apply
              </button>
              <button
                type="button"
                onClick={() => setPendingImport(null)}
                className="px-2.5 py-1.5 rounded-lg border border-line text-xs font-mono text-muted"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Session Log Cards */}
        <div className="flex flex-col gap-2.5 pb-4">
          {history.length === 0 ? (
            <div className="panel rounded-2xl p-8 text-center">
              <p className="font-display text-2xl font-bold uppercase text-ink">No sessions yet</p>
              <p className="text-xs text-muted mt-1">
                Complete a workout to track reps, streaks, and weekly volume.
              </p>
            </div>
          ) : (
            history.map((h) => {
              const isReps = h.mode === "reps";
              const dateStr = new Date(h.dateISO).toLocaleString(undefined, {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              });
              const metric = isReps ? `${h.totalReps}` : formatTime(h.durationSeconds);
              return (
                <article
                  key={h.id}
                  className="panel rounded-2xl overflow-hidden flex flex-col"
                >
                  <div className={`h-[2px] w-full ${isReps ? "bg-active" : "bg-amber"}`} />
                  <div className="px-4 py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-display font-extrabold text-xl uppercase tracking-tight text-ink truncate leading-tight">
                        {h.exercise}
                      </div>
                      <div className="font-mono tabular-nums text-[11px] font-medium text-muted mt-1 truncate">
                        {dateStr} &bull; {h.setsCompleted}/{h.targetSets} sets &bull;{" "}
                        {formatTime(h.durationSeconds)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-right">
                        <div
                          className={`font-display tabular-nums font-extrabold text-3xl leading-none ${
                            isReps ? "text-active" : "text-amber"
                          }`}
                        >
                          {metric}
                          {isReps && (
                            <span className="text-[11px] font-mono font-bold tracking-wider uppercase text-muted ml-1">
                              reps
                            </span>
                          )}
                        </div>
                        <div className="font-mono tabular-nums text-[11px] font-semibold text-muted mt-0.5">
                          ~{h.estimatedCalories} kcal
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteItem(h.id)}
                        className="w-9 h-9 grid place-items-center rounded-xl text-muted hover:text-crimson hover:bg-crimson/15 transition"
                        title="Delete session"
                        aria-label={`Delete ${h.exercise} session`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
