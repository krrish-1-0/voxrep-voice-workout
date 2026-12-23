import { useState } from "react";
import { X, Download, Trash2 } from "lucide-react";
import { exportHistoryCSV, exportHistoryJSON, formatTime, toLocalDateKey } from "../data/presets";

export function HistoryDrawer({ open, onClose, history, onDeleteItem, onClearHistory }) {
  const [chartMetric, setChartMetric] = useState("reps"); // 'reps' | 'minutes'

  if (!open) return null;

  const days = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    days.push({
      key: toLocalDateKey(d),
      label: d.toLocaleDateString(undefined, { weekday: "short" }),
      reps: 0,
      seconds: 0,
    });
  }

  let weeklyTotal = 0;
  history.forEach((h) => {
    const key = toLocalDateKey(new Date(h.dateISO));
    const match = days.find((d) => d.key === key);
    if (match) {
      match.reps += Number(h.totalReps) || 0;
      match.seconds += Number(h.durationSeconds) || 0;
      weeklyTotal += chartMetric === "reps" ? Number(h.totalReps) || 0 : Number(h.durationSeconds) || 0;
    }
  });

  const maxVal = Math.max(
    chartMetric === "reps" ? 10 : 60,
    ...days.map((d) => (chartMetric === "reps" ? d.reps : d.seconds))
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex justify-end"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="glass-card w-full sm:max-w-md h-full sm:rounded-l-2xl p-5 flex flex-col gap-4 overflow-y-auto">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-bold">Workout History &amp; Analytics</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-zinc-400 hover:text-zinc-100"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Real 7-Day Activity Bar Chart (zero fake duration→rep conversions!) */}
        <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-bold mb-3 gap-2">
            <div className="flex items-center gap-1 bg-white/5 rounded-lg p-0.5 border border-white/10">
              <button
                type="button"
                onClick={() => setChartMetric("reps")}
                className={`px-2 py-0.5 rounded-md ${
                  chartMetric === "reps" ? "bg-volt text-obsidian" : "text-zinc-400"
                }`}
              >
                Reps
              </button>
              <button
                type="button"
                onClick={() => setChartMetric("minutes")}
                className={`px-2 py-0.5 rounded-md ${
                  chartMetric === "minutes" ? "bg-cyanpulse text-obsidian" : "text-zinc-400"
                }`}
              >
                Time
              </button>
            </div>
            <span className={chartMetric === "reps" ? "text-volt" : "text-cyanpulse"}>
              {chartMetric === "reps"
                ? `${weeklyTotal.toLocaleString()} reps`
                : `${Math.round(weeklyTotal / 60)} min`}
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2 h-28 items-end">
            {days.map((d) => {
              const raw = chartMetric === "reps" ? d.reps : d.seconds;
              const pct = raw > 0 ? Math.max(12, Math.round((raw / maxVal) * 100)) : 5;
              return (
                <div key={d.key} className="flex flex-col items-center justify-end gap-1.5 h-full">
                  <div
                    className={`w-full max-w-[28px] rounded-t-md rounded-b-sm transition-all ${
                      raw === 0
                        ? "bg-white/10"
                        : chartMetric === "reps"
                        ? "bg-gradient-to-b from-volt to-volt/35"
                        : "bg-gradient-to-b from-cyanpulse to-cyanpulse/35"
                    }`}
                    style={{ height: `${pct}%` }}
                    title={
                      chartMetric === "reps"
                        ? `${d.label}: ${d.reps} reps`
                        : `${d.label}: ${formatTime(d.seconds)}`
                    }
                  />
                  <span className="text-[11px] font-semibold text-zinc-500">{d.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Export & Clear Actions */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!history.length}
            onClick={() => exportHistoryJSON(history)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold disabled:opacity-35"
          >
            <Download className="w-3.5 h-3.5" />
            <span>JSON</span>
          </button>
          <button
            type="button"
            disabled={!history.length}
            onClick={() => exportHistoryCSV(history)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold disabled:opacity-35"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
          <button
            type="button"
            disabled={!history.length}
            onClick={() => {
              if (window.confirm("Clear ALL saved workout history?")) onClearHistory();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-crimson/15 hover:bg-crimson/25 border border-crimson/40 text-crimson text-xs font-semibold ml-auto disabled:opacity-35"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear All</span>
          </button>
        </div>

        {/* Session Logs */}
        <div className="flex flex-col gap-2.5">
          {history.length === 0 ? (
            <p className="text-sm text-zinc-500 text-center py-8">
              No workouts logged yet. Complete a real session to track your progress!
            </p>
          ) : (
            history.map((h) => {
              const dateStr = new Date(h.dateISO).toLocaleString(undefined, {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              });
              const metric = h.mode === "reps" ? `${h.totalReps} reps` : formatTime(h.durationSeconds);
              return (
                <div
                  key={h.id}
                  className="bg-white/[0.03] border border-white/10 rounded-xl px-3.5 py-3 flex items-center justify-between gap-2.5"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-sm truncate">{h.exercise}</div>
                    <div className="text-xs text-zinc-400 mt-0.5 truncate">
                      {dateStr} &bull; {h.setsCompleted}/{h.targetSets} sets &bull; {formatTime(h.durationSeconds)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <div className="text-right">
                      <div className={`font-extrabold text-sm ${h.mode === "reps" ? "text-volt" : "text-cyanpulse"}`}>
                        {metric}
                      </div>
                      <div className="text-[11px] text-zinc-400">~{h.estimatedCalories} kcal</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteItem(h.id)}
                      className="p-1.5 rounded-lg text-zinc-500 hover:text-crimson hover:bg-crimson/15 transition"
                      title="Delete session"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
