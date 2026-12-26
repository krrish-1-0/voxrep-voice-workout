import {
  ChevronLeft,
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  Square,
  Undo2,
  Shield,
  Timer,
  Mic,
  MicOff,
} from "lucide-react";
import { PACER_OPTIONS, formatTime } from "../data/presets";

const RING_RADIUS = 148;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const TICKS = Array.from({ length: 60 }, (_, i) => i);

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
  micBlocked,
  onToggleMic,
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
  const isReady = status === "ready";
  const isRepsMode = exercise.mode === "reps";

  const repsLeft = isRepsMode ? Math.max(0, exercise.target - currentReps) : 0;
  const nearCountdown =
    (isResting && restRemaining > 0 && restRemaining <= 5) ||
    (!isRepsMode && !isResting && status === "active" && timerRemaining > 0 && timerRemaining <= 5) ||
    (isRepsMode && status === "active" && repsLeft > 0 && repsLeft <= 3 && exercise.target >= 6);

  // Strict semantic accent state mapping
  // Green: Active Work / Rep / Ready to Go
  // Amber: Rest / Countdown / Paused / Pacer cue
  let phaseLabel = "ACTIVE WORK";
  let mainDisplay = currentReps;
  let targetDisplay = `OF ${exercise.target} REPS`;
  let hintBadge = null;
  let progressRatio = 0;
  let primaryTapLabel = "+1 REP";
  let primaryTapSub =
    isPaused
      ? "Tap or press Space to resume & count"
      : pacerSec > 0
      ? `Auto-Pacer: every ${pacerSec}s · or tap`
      : 'Tap, press Space, or say "Count" / "One" / "Ek"';
  let stateTone = "active"; // "active" | "amber"
  let primaryBtnIsAmber = false;

  if (isResting) {
    phaseLabel = "REST — BREATHE";
    mainDisplay = formatTime(restRemaining).replace(/^00:/, "");
    targetDisplay = `NEXT: SET ${Math.min(currentSet + 1, exercise.sets)} OF ${exercise.sets}`;
    progressRatio = exercise.rest > 0 ? Math.min(1, (exercise.rest - restRemaining) / exercise.rest) : 1;
    primaryTapLabel = "+10s REST";
    primaryTapSub = 'Tap, press Space, or say "Add time"';
    stateTone = "amber";
    primaryBtnIsAmber = true;
    if (restRemaining > 0 && restRemaining <= 3) hintBadge = "GET READY";
  } else if (isRepsMode) {
    phaseLabel = isReady ? "READY — GO OR COUNT" : isPaused ? "PAUSED" : "ACTIVE WORK";
    mainDisplay = currentReps;
    targetDisplay = `OF ${exercise.target} REPS`;
    progressRatio = exercise.target > 0 ? Math.min(1, currentReps / exercise.target) : 0;
    stateTone = isPaused || nearCountdown ? "amber" : "active";
    if (status === "active" && nearCountdown) {
      hintBadge = `${repsLeft} LEFT`;
    } else if (pacerSec > 0 && status === "active") {
      hintBadge = `PACER ${pacerSec}s`;
    }
  } else {
    phaseLabel = isReady ? "READY — TAP START" : isPaused ? "PAUSED" : "WORK / HOLD";
    mainDisplay = timerRemaining;
    targetDisplay = `SEC LEFT · TARGET ${exercise.target}s`;
    progressRatio =
      exercise.target > 0 ? Math.min(1, (exercise.target - timerRemaining) / exercise.target) : 0;
    if (isReady) {
      primaryTapLabel = "START TIMER";
      primaryTapSub = 'Tap, press Space, or say "Start"';
      primaryBtnIsAmber = false;
    } else if (isPaused) {
      primaryTapLabel = "RESUME TIMER";
      primaryTapSub = 'Tap, press Space, or say "Resume"';
      primaryBtnIsAmber = false;
    } else {
      primaryTapLabel = "+10 SECONDS";
      primaryTapSub = 'Tap, press Space, or say "Add time"';
      primaryBtnIsAmber = true;
    }
    stateTone = isPaused || nearCountdown ? "amber" : "active";
    if (status === "active" && nearCountdown) hintBadge = "FINISH STRONG";
  }

  const isAmber = stateTone === "amber";
  const ringStroke = isAmber ? "var(--hex-amber)" : "var(--hex-active)";
  const dashOffset = RING_CIRCUMFERENCE * (1 - progressRatio);
  const phasePillClass = isAmber
    ? "bg-amber/15 text-amber border-amber/40"
    : "bg-active/15 text-active border-active/40";
  const stageBorderClass =
    status === "active"
      ? isAmber
        ? "border-amber/60"
        : "border-active/55"
      : isResting || isPaused
      ? "border-amber/60"
      : "border-line-strong";
  const isRunning = status === "active" || status === "resting";

  return (
    <section
      className={`panel rounded-3xl p-4 sm:p-6 flex flex-col gap-4 sm:gap-5 animate-fade-in border-2 transition-colors duration-200 ${stageBorderClass}`}
      aria-live="polite"
    >
      {/* Top Bar: Back | Exercise & Phase | Set & Elapsed */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-surface-2 hover:bg-surface-3 border border-line text-sm font-bold text-ink transition active:scale-95"
        >
          <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
          <span>Workouts</span>
        </button>

        <div className="order-3 sm:order-2 basis-full sm:basis-auto sm:flex-1 flex sm:flex-col items-center justify-between sm:justify-center gap-1.5">
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-ink leading-none">
            {exercise.name}
          </h2>
          <span
            className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-[0.16em] uppercase px-2.5 py-1 rounded-md border ${phasePillClass}`}
          >
            <span
              className={`w-2 h-2 rounded-full ${isAmber ? "bg-amber" : "bg-active"} ${
                isRunning ? "animate-pulse" : ""
              }`}
            />
            {phaseLabel}
          </span>
        </div>

        <div className="order-2 sm:order-3 flex items-center gap-2">
          <div className="bg-surface-2 border border-line rounded-xl px-3.5 py-1.5 text-center min-w-[76px]">
            <div className="text-xs font-bold tracking-[0.14em] text-muted">SET</div>
            <div className="tabular-nums text-lg font-extrabold leading-tight text-ink">
              {currentSet}
              <span className="text-muted text-sm font-semibold">/{exercise.sets}</span>
            </div>
          </div>
          <div className="bg-surface-2 border border-line rounded-xl px-3.5 py-1.5 text-center min-w-[92px]">
            <div className="text-xs font-bold tracking-[0.14em] text-muted">TOTAL</div>
            <div className="tabular-nums text-lg font-extrabold leading-tight text-ink">
              {formatTime(elapsedSeconds)}
            </div>
          </div>
        </div>
      </div>

      {/* Massive "Squint-Test" Centerpiece Chronograph */}
      <div className="flex flex-col items-center gap-4 py-1 sm:py-2">
        <div className="relative w-[min(308px,80vw)] sm:w-[min(372px,72vw)] h-[min(308px,80vw)] sm:h-[min(372px,72vw)] grid place-items-center select-none">
          {/* Subtle mic-reactive outer pulse halo */}
          <div
            className="absolute inset-1 rounded-full border-2 pointer-events-none transition-transform duration-75"
            style={{
              borderColor: ringStroke,
              transform: `scale(${(1 + micVolume * 0.08).toFixed(3)})`,
              opacity: isListening ? (0.12 + micVolume * 0.55).toFixed(2) : "0",
            }}
          />

          <svg className="w-full h-full -rotate-90" viewBox="0 0 340 340" aria-hidden="true">
            {/* Precision 60-tick dial markings */}
            {TICKS.map((tick) => {
              const angle = tick * 6;
              const major = tick % 5 === 0;
              return (
                <line
                  key={tick}
                  x1={major ? 326 : 328}
                  y1="170"
                  x2="334"
                  y2="170"
                  stroke="var(--hex-tick)"
                  strokeWidth={major ? "2.4" : "1.2"}
                  strokeLinecap="round"
                  transform={`rotate(${angle} 170 170)`}
                />
              );
            })}

            {/* Matte background track */}
            <circle
              cx="170"
              cy="170"
              r={RING_RADIUS}
              fill="none"
              stroke="var(--hex-track)"
              strokeWidth="16"
            />

            {/* Crisp semantic progress arc */}
            <circle
              cx="170"
              cy="170"
              r={RING_RADIUS}
              fill="none"
              stroke={ringStroke}
              strokeWidth="16"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={dashOffset.toFixed(2)}
              style={{
                transition: "stroke-dashoffset 0.24s cubic-bezier(0.22,1,0.36,1), stroke 0.2s ease",
              }}
            />
          </svg>

          {/* Giant Tabular Readout — Readable from 6+ feet away */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
            <div
              className={`h-6 flex items-center justify-center mb-1 ${
                hintBadge ? "opacity-100" : "opacity-0"
              }`}
            >
              {hintBadge && (
                <span
                  className={`text-[11px] font-extrabold tracking-[0.16em] uppercase px-2.5 py-0.5 rounded-md ${
                    isAmber ? "bg-amber text-amber-ink" : "bg-active text-active-ink"
                  } ${pacerSec > 0 && !nearCountdown ? "animate-pacer-pulse" : ""}`}
                >
                  {hintBadge}
                </span>
              )}
            </div>

            <div
              key={isRepsMode && !isResting ? bumpKey : undefined}
              className={`tabular-nums font-extrabold leading-[0.88] tracking-[-0.04em] ${
                String(mainDisplay).length >= 4
                  ? "text-[clamp(3rem,13vw,5.2rem)]"
                  : String(mainDisplay).length === 3
                  ? "text-[clamp(4rem,17vw,6.8rem)]"
                  : "text-[clamp(5.2rem,22vw,8.8rem)]"
              } ${
                isAmber ? "text-amber" : "text-ink"
              } ${isRepsMode && !isResting && bumpKey > 0 ? "animate-rep-pop" : ""}`}
            >
              {mainDisplay}
            </div>

            <div className="tabular-nums mt-3 text-xs sm:text-sm font-bold tracking-[0.14em] uppercase text-muted">
              {targetDisplay}
            </div>
          </div>
        </div>

        {/* Set Progress Chips */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {Array.from({ length: exercise.sets }, (_, i) => i + 1).map((s) => {
            const done = s < currentSet;
            const current = s === currentSet;
            const val = completedSetsData[s - 1];
            return (
              <span
                key={s}
                className={`tabular-nums min-w-[54px] text-center px-3 py-1.5 rounded-lg text-xs font-extrabold tracking-wide border ${
                  done
                    ? "bg-active text-active-ink border-active"
                    : current
                    ? isResting
                      ? "bg-amber/15 text-amber border-amber"
                      : "bg-surface-3 text-ink border-ink"
                    : "bg-surface-2 text-dim border-line"
                }`}
              >
                {done ? `S${s}: ${val ?? exercise.target}${isRepsMode ? "" : "s"}` : `S${s}`}
              </span>
            );
          })}
        </div>

        {/* Auto-Pacer Selector (for Rep Mode) */}
        {isRepsMode && (
          <div className="w-full max-w-xl flex flex-wrap items-center justify-center gap-1.5 bg-surface-2 border border-line rounded-2xl p-2">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wide uppercase px-2 ${
                pacerSec > 0 ? "text-amber" : "text-muted"
              }`}
            >
              <Timer className="w-4 h-4" />
              <span>Pacer</span>
            </span>
            {PACER_OPTIONS.map((opt) => {
              const selected = pacerSec === opt.sec;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => onChangePacer(opt.sec)}
                  className={`min-h-[38px] min-w-[48px] px-3 rounded-xl text-xs font-extrabold font-mono border transition active:scale-95 ${
                    selected
                      ? opt.sec > 0
                        ? "bg-amber text-amber-ink border-amber"
                        : "bg-ink text-canvas border-ink"
                      : "bg-surface text-muted border-line hover:text-ink hover:bg-surface-3"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Giant Thumb-Friendly Controls */}
      <div className="flex flex-col gap-3">
        <div className="flex gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onPrimaryTap}
            className={`flex-1 min-h-[88px] sm:min-h-[100px] rounded-2xl font-display font-extrabold flex flex-col items-center justify-center gap-1 active:scale-[0.985] transition select-none px-4 ${
              primaryBtnIsAmber
                ? "bg-amber text-amber-ink hover:brightness-105"
                : "bg-active text-active-ink hover:brightness-105"
            }`}
          >
            <span className="text-2xl sm:text-4xl tracking-tight leading-none font-mono font-extrabold">
              {primaryTapLabel}
            </span>
            <span className="font-sans text-xs sm:text-sm font-bold opacity-85">
              {primaryTapSub}
            </span>
          </button>

          {isRepsMode && !isResting && (
            <button
              type="button"
              disabled={currentReps <= 0}
              onClick={onUndoRep}
              className="w-24 sm:w-28 min-h-[88px] sm:min-h-[100px] rounded-2xl bg-surface-2 hover:bg-surface-3 border border-line-strong font-extrabold flex flex-col items-center justify-center gap-1 text-ink active:scale-95 transition disabled:opacity-30 disabled:pointer-events-none"
              title="Undo last rep (-1)"
              aria-label="Undo last rep"
            >
              <Undo2 className="w-6 h-6 stroke-[2.5]" />
              <span className="tabular-nums text-base sm:text-lg leading-none">-1</span>
            </button>
          )}
        </div>

        {/* Secondary Control Row — Giant Sweat-Proof Targets */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onStartPause}
            className={`min-h-[60px] rounded-2xl font-display font-extrabold text-sm sm:text-base tracking-wide inline-flex items-center justify-center gap-2 border active:scale-95 transition ${
              isRunning
                ? "bg-amber/15 hover:bg-amber/25 border-amber/60 text-amber"
                : "bg-active/15 hover:bg-active/25 border-active/60 text-active"
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="w-5 h-5 fill-current" />
                <span>PAUSE</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current" />
                <span>{isPaused ? "RESUME" : "START"}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onRestOrNextSet}
            className="min-h-[60px] rounded-2xl bg-surface-2 hover:bg-surface-3 border border-line-strong text-ink font-display font-extrabold text-sm sm:text-base tracking-wide inline-flex items-center justify-center gap-2 active:scale-95 transition"
          >
            <SkipForward className="w-5 h-5 stroke-[2.5]" />
            <span>{isResting ? "SKIP REST" : "DONE SET"}</span>
          </button>

          <button
            type="button"
            onClick={onResetSet}
            className="min-h-[60px] rounded-2xl bg-surface-2 hover:bg-crimson/15 border border-line hover:border-crimson/55 text-muted hover:text-crimson font-display font-extrabold text-sm sm:text-base tracking-wide inline-flex items-center justify-center gap-2 active:scale-95 transition"
          >
            <RotateCcw className="w-5 h-5 stroke-[2.5]" />
            <span>RESET</span>
          </button>

          <button
            type="button"
            onClick={onFinishAndSave}
            className="min-h-[60px] rounded-2xl bg-crimson/15 hover:bg-crimson border border-crimson/60 text-crimson hover:text-crimson-ink font-display font-extrabold text-sm sm:text-base tracking-wide inline-flex items-center justify-center gap-2 active:scale-95 transition"
          >
            <Square className="w-4 h-4 fill-current" />
            <span>FINISH</span>
          </button>
        </div>
      </div>

      {/* Live Voice Strip: Mic Toggle + Audio LED Bars + Echo Shield / Transcript */}
      <div className="bg-surface-2 border border-line rounded-2xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onToggleMic}
          className={`min-h-[40px] inline-flex items-center gap-2 px-3 rounded-xl text-xs font-extrabold tracking-wide border transition active:scale-95 shrink-0 ${
            micBlocked
              ? "bg-crimson/15 border-crimson/55 text-crimson"
              : isListening
              ? "bg-active/15 border-active/55 text-active"
              : "bg-surface border-line-strong text-ink hover:bg-surface-3"
          }`}
        >
          {micBlocked ? (
            <>
              <MicOff className="w-4 h-4" />
              <span>MIC BLOCKED</span>
            </>
          ) : isListening ? (
            <>
              <Mic className="w-4 h-4" />
              <span>VOICE ON</span>
            </>
          ) : (
            <>
              <MicOff className="w-4 h-4 text-muted" />
              <span>VOICE OFF</span>
            </>
          )}
        </button>

        <div className="flex-1 min-w-[160px] flex items-center justify-center gap-2 text-xs sm:text-sm font-medium text-muted text-center">
          {echoShieldActive ? (
            <span className="inline-flex items-center gap-1.5 text-amber font-bold">
              <Shield className="w-4 h-4 shrink-0" />
              <span>Echo Shield active while speaking</span>
            </span>
          ) : (
            <span className="truncate max-w-full">
              <span className="text-ink">{transcriptState.heard}</span>
              {transcriptState.action && (
                <>
                  {" "}
                  &rarr;{" "}
                  <strong className="text-active font-extrabold">{transcriptState.action}</strong>
                </>
              )}
            </span>
          )}
        </div>

        {/* Crisp 16-bar LED Meter */}
        <div className="flex items-center gap-[3px] h-6 shrink-0" aria-hidden="true">
          {micBars.map((level, idx) => (
            <div
              key={idx}
              className="w-1 rounded-sm transition-all duration-75"
              style={{
                height: `${Math.max(4, Math.round((isListening ? level : 0.16) * 22))}px`,
                backgroundColor: echoShieldActive
                  ? "var(--hex-amber)"
                  : isListening
                  ? isAmber
                    ? "var(--hex-amber)"
                    : "var(--hex-active)"
                  : "var(--hex-tick)",
                opacity: isListening ? 0.45 + level * 0.55 : 0.7,
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
