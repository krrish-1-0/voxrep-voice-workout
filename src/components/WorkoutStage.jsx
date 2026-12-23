import { ChevronLeft, Play, Pause, SkipForward, RotateCcw, CheckCircle2, Undo2, Shield, Timer } from "lucide-react";
import { PACER_OPTIONS, formatTime } from "../data/presets";

const RING_CIRCUMFERENCE = 2 * Math.PI * 140;

export function WorkoutStage({
  exercise,
  status,
  currentSet,
  currentReps,
  timerRemaining,
  restRemaining,
  elapsedSeconds,
  completedSetsData,
  bumpKey,
  isListening,
  echoShieldActive,
  micBars,
  micVolume,
  transcriptState,
  pacerSec,
  onChangePacer,
  onBack,
  onPrimaryTap,
  onUndoRep,
  onStartPause,
  onRestOrNextSet,
  onResetSet,
  onFinishAndSave,
}) {
  const isResting = status === "resting";
  const isPaused = status === "paused";
  const isRepsMode = exercise.mode === "reps";

  let phaseLabel = "ACTIVE SET";
  let mainDisplay = currentReps;
  let targetDisplay = `OF ${exercise.target} REPS`;
  let progressRatio = 0;
  let primaryTapLabel = "+1 REP";
  let primaryTapSub = pacerSec > 0 ? `Auto-Pacer: every ${pacerSec}s · or tap` : 'Tap or say "Count" / "One"';

  if (isResting) {
    phaseLabel = "RESTING — BREATHE";
    mainDisplay = restRemaining;
    targetDisplay = `NEXT: SET ${currentSet + 1} OF ${exercise.sets}`;
    progressRatio = exercise.rest > 0 ? Math.min(1, (exercise.rest - restRemaining) / exercise.rest) : 1;
    primaryTapLabel = "+10s REST";
    primaryTapSub = 'Tap or say "Add time"';
  } else if (isRepsMode) {
    phaseLabel = status === "ready" ? "READY — TAP START OR COUNT" : isPaused ? "PAUSED" : "ACTIVE SET";
    mainDisplay = currentReps;
    targetDisplay = `OF ${exercise.target} REPS`;
    progressRatio = exercise.target > 0 ? Math.min(1, currentReps / exercise.target) : 0;
  } else {
    phaseLabel = status === "ready" ? "READY — TAP START" : isPaused ? "PAUSED" : "WORK / HOLD";
    mainDisplay = timerRemaining;
    targetDisplay = `SECONDS (TARGET ${exercise.target}s)`;
    progressRatio = exercise.target > 0 ? Math.min(1, (exercise.target - timerRemaining) / exercise.target) : 0;
    primaryTapLabel = "+10 SECONDS";
    primaryTapSub = 'Tap or say "Add time"';
  }

  const dashOffset = RING_CIRCUMFERENCE * (1 - progressRatio);
  const ringStroke = isResting ? "#00E5FF" : isPaused ? "#FFB800" : "#CCFF00";
  const phaseColor = isResting ? "text-cyanpulse" : isPaused ? "text-amberpulse" : "text-volt";

  return (
    <section className="glass-card rounded-3xl p-4 sm:p-6 flex flex-col gap-4 sm:gap-5 animate-fade-in" aria-live="polite">
      {/* Top Meta Row */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs sm:text-sm font-semibold transition"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Exercises</span>
        </button>

        <div className="order-3 sm:order-2 basis-full sm:basis-auto sm:flex-1 flex sm:flex-col items-center justify-between sm:justify-center gap-1.5 text-left sm:text-center">
          <span
            className={`text-[10px] font-extrabold tracking-[0.14em] px-2.5 py-0.5 rounded-full ${
              isRepsMode ? "bg-volt/15 text-volt" : "bg-cyanpulse/15 text-cyanpulse"
            }`}
          >
            {isRepsMode ? "VOICE & PACER REPS" : "COUNTDOWN TIMER"}
          </span>
          <h2 className="font-display text-xl sm:text-2xl font-bold">{exercise.name}</h2>
        </div>

        <div className="order-2 sm:order-3 flex items-center gap-2">
          <div className="bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-center">
            <div className="text-[9px] font-bold tracking-widest text-zinc-500">SET</div>
            <div className="tabular-nums text-sm sm:text-base font-bold">
              {currentSet} / {exercise.sets}
            </div>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-center">
            <div className="text-[9px] font-bold tracking-widest text-zinc-500">ELAPSED</div>
            <div className="tabular-nums text-sm sm:text-base font-bold">
              {formatTime(elapsedSeconds)}
            </div>
          </div>
        </div>
      </div>

      {/* Auto-Pacer Selector (for Rep Mode — guaranteed hands-free backup!) */}
      {isRepsMode && (
        <div className="flex flex-wrap items-center justify-center gap-1.5 bg-white/[0.03] border border-white/[0.08] rounded-2xl px-3 py-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-zinc-400 mr-1">
            <Timer className="w-3.5 h-3.5 text-volt" />
            Auto-Pacer:
          </span>
          {PACER_OPTIONS.map((opt) => {
            const active = pacerSec === opt.sec;
            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => onChangePacer(opt.sec)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition ${
                  active
                    ? "bg-volt text-obsidian border-volt"
                    : "bg-white/[0.04] text-zinc-400 border-white/10 hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Centerpiece Radial Ring + Audio Waveform */}
      <div className="flex flex-col items-center gap-3.5">
        <div className="relative w-[min(256px,68vw)] sm:w-[min(310px,76vw)] h-[min(256px,68vw)] sm:h-[min(310px,76vw)] grid place-items-center">
          <div
            className="absolute inset-2.5 rounded-full border-2 pointer-events-none transition-transform duration-75"
            style={{
              borderColor: ringStroke,
              transform: `scale(${(1 + micVolume * 0.14).toFixed(3)})`,
              opacity: isListening ? (0.14 + micVolume * 0.65).toFixed(2) : "0.12",
            }}
          />

          <svg className="w-full h-full -rotate-90" viewBox="0 0 320 320">
            <circle cx="160" cy="160" r="140" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="14" />
            <circle
              cx="160"
              cy="160"
              r="140"
              fill="none"
              stroke={ringStroke}
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={dashOffset.toFixed(2)}
              style={{
                transition: "stroke-dashoffset 0.28s cubic-bezier(0.22,1,0.36,1), stroke 0.3s ease",
                filter: `drop-shadow(0 0 12px ${ringStroke}66)`,
              }}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
            <span className={`text-[10px] sm:text-xs font-extrabold tracking-[0.14em] mb-1 ${phaseColor}`}>
              {phaseLabel}
            </span>
            <div
              key={bumpKey}
              className={`tabular-nums text-[clamp(3.8rem,15vw,6.8rem)] font-extrabold leading-[0.95] tracking-tight text-zinc-50 ${
                bumpKey > 0 ? "animate-rep-pop" : ""
              }`}
            >
              {mainDisplay}
            </div>
            <div className="tabular-nums mt-2 text-xs sm:text-sm font-bold tracking-wider text-zinc-400">
              {targetDisplay}
            </div>
          </div>
        </div>

        {/* Real-Time Audio Waveform */}
        <div className="flex items-center justify-center gap-1 h-7" aria-hidden="true">
          {micBars.map((level, idx) => (
            <div
              key={idx}
              className="w-1.5 rounded-full transition-all duration-75"
              style={{
                height: `${Math.max(4, Math.round((isListening ? level : 0.14) * 26))}px`,
                backgroundColor: isResting ? "#00E5FF" : isListening ? "#CCFF00" : "#52525b",
                opacity: isListening ? 0.35 + level * 0.65 : 0.35,
              }}
            />
          ))}
        </div>

        {/* Completed Sets Chips */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {Array.from({ length: exercise.sets }, (_, i) => i + 1).map((s) => {
            const done = s < currentSet;
            const current = s === currentSet;
            const val = completedSetsData[s - 1];
            return (
              <span
                key={s}
                className={`px-3 py-1 rounded-full text-xs font-bold border ${
                  done
                    ? "bg-volt/15 border-volt/40 text-volt"
                    : current
                    ? "border-zinc-200 text-zinc-100 bg-white/5"
                    : "border-white/10 text-zinc-500 bg-white/[0.02]"
                }`}
              >
                {done ? `Set ${s}: ${val ?? exercise.target}${isRepsMode ? "" : "s"}` : `Set ${s}`}
              </span>
            );
          })}
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-2.5 sm:gap-3">
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onPrimaryTap}
            className="flex-1 min-h-[72px] sm:min-h-[80px] rounded-2xl bg-volt text-obsidian font-display font-extrabold flex flex-col items-center justify-center active:scale-[0.98] transition select-none shadow-[0_10px_28px_-10px_rgba(204,255,0,0.5)]"
          >
            <span className="text-xl sm:text-2xl tracking-wide">{primaryTapLabel}</span>
            <span className="font-sans text-xs font-semibold opacity-75">{primaryTapSub}</span>
          </button>

          {isRepsMode && !isResting && (
            <button
              type="button"
              disabled={currentReps <= 0}
              onClick={onUndoRep}
              className="w-20 sm:w-24 rounded-2xl bg-white/[0.06] hover:bg-white/10 border border-white/15 font-display font-bold flex flex-col items-center justify-center gap-0.5 text-zinc-200 active:scale-95 transition disabled:opacity-30"
              title="Undo last rep (-1)"
            >
              <Undo2 className="w-5 h-5" />
              <span className="text-xs">-1</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <button
            type="button"
            onClick={onStartPause}
            className="min-h-[52px] rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 font-display font-bold text-sm inline-flex items-center justify-center gap-2 active:scale-95 transition"
          >
            {status === "active" || status === "resting" ? (
              <>
                <Pause className="w-4 h-4" />
                <span>PAUSE</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>{status === "paused" ? "RESUME" : "START"}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onRestOrNextSet}
            className="min-h-[52px] rounded-xl bg-cyanpulse/15 hover:bg-cyanpulse/25 border border-cyanpulse/35 text-cyanpulse font-display font-bold text-sm inline-flex items-center justify-center gap-2 active:scale-95 transition"
          >
            <SkipForward className="w-4 h-4" />
            <span>{isResting ? "SKIP REST" : "DONE SET"}</span>
          </button>

          <button
            type="button"
            onClick={onResetSet}
            className="min-h-[52px] rounded-xl bg-white/[0.04] hover:bg-white/10 border border-white/10 text-zinc-300 font-display font-bold text-sm inline-flex items-center justify-center gap-2 active:scale-95 transition"
          >
            <RotateCcw className="w-4 h-4" />
            <span>RESET SET</span>
          </button>

          <button
            type="button"
            onClick={onFinishAndSave}
            className="min-h-[52px] rounded-xl bg-crimson/15 hover:bg-crimson/25 border border-crimson/40 text-crimson font-display font-bold text-sm inline-flex items-center justify-center gap-2 active:scale-95 transition"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>FINISH</span>
          </button>
        </div>
      </div>

      {/* Honest Live Transcript + Echo Shield Status */}
      <div className="flex justify-center">
        <div className="bg-white/[0.04] border border-white/10 rounded-2xl sm:rounded-full px-4 py-2 flex flex-wrap items-center justify-center gap-2 max-w-full text-xs sm:text-sm text-zinc-400 text-center">
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              echoShieldActive
                ? "bg-amberpulse animate-pulse"
                : isListening
                ? "bg-volt shadow-[0_0_10px_#CCFF00] animate-pulse"
                : "bg-zinc-600"
            }`}
          />
          {echoShieldActive ? (
            <span className="inline-flex items-center gap-1 text-amberpulse font-medium">
              <Shield className="w-3.5 h-3.5" /> Echo Shield active while speaking
            </span>
          ) : (
            <span>
              {transcriptState.heard}
              {transcriptState.action && (
                <>
                  {" "}
                  &rarr; <strong className="text-volt">{transcriptState.action}</strong>
                </>
              )}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
