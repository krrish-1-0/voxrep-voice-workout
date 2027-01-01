import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import {
  DEFAULT_PRESETS,
  STORAGE_AUDIO_MODE_KEY,
  STORAGE_CUSTOM_KEY,
  STORAGE_HISTORY_KEY,
  STORAGE_VOICE_LANG_KEY,
  computeStats,
  loadJSON,
  saveJSON,
} from "./data/presets";
import { audioEngine } from "./utils/audioEngine";
import { useVoiceEngine } from "./hooks/useVoiceEngine";
import { useWakeLock } from "./hooks/useWakeLock";
import { Header } from "./components/Header";
import { KpiStrip } from "./components/KpiStrip";
import { PresetLauncher } from "./components/PresetLauncher";
import { WorkoutStage } from "./components/WorkoutStage";
import { CustomExerciseModal } from "./components/CustomExerciseModal";
import { CheatSheetModal } from "./components/CheatSheetModal";
import { SummaryModal } from "./components/SummaryModal";
import { HistoryDrawer } from "./components/HistoryDrawer";

const STORAGE_THEME_KEY = "voxrep_theme_v1";

export default function App() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_THEME_KEY) === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });
  const [audioMode, setAudioMode] = useState(
    () => localStorage.getItem(STORAGE_AUDIO_MODE_KEY) || "voice_beep"
  );
  const [voiceLang, setVoiceLang] = useState(
    () => localStorage.getItem(STORAGE_VOICE_LANG_KEY) || "en-US"
  );
  const [customExercises, setCustomExercises] = useState(() => loadJSON(STORAGE_CUSTOM_KEY, []));
  const [history, setHistory] = useState(() => loadJSON(STORAGE_HISTORY_KEY, []));

  // Active workout state
  const [exercise, setExercise] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | ready | active | paused | resting
  const [currentSet, setCurrentSet] = useState(1);
  const [currentReps, setCurrentReps] = useState(0);
  const [totalRepsCompleted, setTotalRepsCompleted] = useState(0);
  const [completedSetsData, setCompletedSetsData] = useState([]);
  const [timerRemaining, setTimerRemaining] = useState(0);
  const [restRemaining, setRestRemaining] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [bumpKey, setBumpKey] = useState(0);
  const [pacerSec, setPacerSec] = useState(0); // 0 = off, > 0 = auto rep every N seconds

  // Modals & Drawers
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [editingExercise, setEditingExercise] = useState(null);
  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [summaryData, setSummaryData] = useState(null);

  // Apply theme class & meta theme-color
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "light") {
      root.classList.remove("dark");
      root.classList.add("light");
    } else {
      root.classList.add("dark");
      root.classList.remove("light");
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "light" ? "#f6f5f1" : "#0d0e11");
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const stateRef = useRef({});
  stateRef.current = {
    audioMode,
    voiceLang,
    exercise,
    status,
    currentSet,
    currentReps,
    totalRepsCompleted,
    completedSetsData,
    timerRemaining,
    restRemaining,
    elapsedSeconds,
    history,
  };

  // Drift-free Date.now() tracking refs + phase memory for pausing during rest
  const lastTickMsRef = useRef(0);
  const phaseEndMsRef = useRef(0);
  const pausedFromRef = useRef("active"); // "active" | "resting"

  useWakeLock(Boolean(exercise) && status !== "idle");

  const finishWorkoutSession = useCallback((completedAllSets, overrides = {}) => {
    const s = stateRef.current;
    if (!s.exercise) return;
    const ex = s.exercise;

    const setsArr = [...(overrides.setsData ?? s.completedSetsData)];
    const finalTotalReps = overrides.totalReps ?? s.totalRepsCompleted;

    if (!completedAllSets && ex.mode === "reps" && s.currentReps > 0 && setsArr.length < s.currentSet) {
      setsArr.push(s.currentReps);
    }

    const totalUnits =
      ex.mode === "reps"
        ? finalTotalReps
        : setsArr.reduce((a, b) => a + b, 0) || s.elapsedSeconds;

    // Don't fabricate fake 1 kcal / empty history entries when nothing was actually performed
    if (!completedAllSets && totalUnits === 0 && s.elapsedSeconds === 0) {
      setPacerSec(0);
      setStatus("idle");
      setExercise(null);
      return;
    }

    const setsDone = Math.max(setsArr.length, completedAllSets ? ex.sets : 0);
    const estCalories = totalUnits > 0 ? Math.max(1, Math.round(totalUnits * (ex.kcalPerUnit || 0.4))) : 0;

    const record = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
      exercise: ex.name,
      mode: ex.mode,
      dateISO: new Date().toISOString(),
      setsCompleted: setsDone,
      targetSets: ex.sets,
      totalReps: ex.mode === "reps" ? finalTotalReps : 0,
      durationSeconds: s.elapsedSeconds,
      estimatedCalories: estCalories,
    };

    const prevPR = computeStats(s.history).prReps;
    const nextHistory = [record, ...s.history];
    setHistory(nextHistory);
    saveJSON(STORAGE_HISTORY_KEY, nextHistory);

    audioEngine.playCompleteChime(s.audioMode);
    audioEngine.speak(s.audioMode, "Workout complete! Great job.", true, s.voiceLang);

    setPacerSec(0);
    setStatus("idle");
    setSummaryData({
      record,
      isNewPR: record.totalReps > prevPR && record.totalReps > 0,
    });
  }, []);

  const completeCurrentSet = useCallback(
    (overrideCurrentReps, overrideTotalReps) => {
      const s = stateRef.current;
      if (!s.exercise) return;
      const ex = s.exercise;
      const repsVal = overrideCurrentReps ?? s.currentReps;
      const loggedValue = ex.mode === "reps" ? repsVal : Math.max(0, ex.target - s.timerRemaining);
      const nextSetsData = [...s.completedSetsData, Math.max(0, loggedValue)];

      setCompletedSetsData(nextSetsData);

      if (s.currentSet >= ex.sets) {
        finishWorkoutSession(true, {
          totalReps: overrideTotalReps ?? s.totalRepsCompleted,
          setsData: nextSetsData,
        });
        return;
      }

      pausedFromRef.current = "resting";
      setStatus("resting");
      setRestRemaining(ex.rest);
      phaseEndMsRef.current = Date.now() + ex.rest * 1000;
      audioEngine.playRestChime(s.audioMode);
      audioEngine.speak(s.audioMode, `Set complete, resting ${ex.rest} seconds`, true, s.voiceLang);
    },
    [finishWorkoutSession]
  );

  const advanceToNextSet = useCallback(() => {
    const s = stateRef.current;
    if (!s.exercise) return;
    const nextTimer = s.exercise.mode === "timer" ? s.exercise.target : 0;
    pausedFromRef.current = "active";
    setCurrentSet((prev) => prev + 1);
    setCurrentReps(0);
    setTimerRemaining(nextTimer);
    setRestRemaining(0);
    if (nextTimer > 0) phaseEndMsRef.current = Date.now() + nextTimer * 1000;
    setStatus("active");
    audioEngine.playGoChime(s.audioMode);
    audioEngine.speak(s.audioMode, "Go!", true, s.voiceLang);
  }, []);

  const handleStartResume = useCallback(() => {
    const s = stateRef.current;
    if (!s.exercise) return;
    audioEngine.ensureContext();
    if (s.status === "ready") {
      pausedFromRef.current = "active";
      if (s.exercise.mode === "timer") {
        phaseEndMsRef.current = Date.now() + Math.max(0, s.timerRemaining) * 1000;
      }
      lastTickMsRef.current = Date.now();
      setStatus("active");
      audioEngine.playGoChime(s.audioMode);
      audioEngine.speak(s.audioMode, "Go!", true, s.voiceLang);
    } else if (s.status === "paused") {
      lastTickMsRef.current = Date.now();
      if (pausedFromRef.current === "resting") {
        phaseEndMsRef.current = Date.now() + Math.max(0, s.restRemaining) * 1000;
        setStatus("resting");
        audioEngine.playTick(s.audioMode);
        audioEngine.speak(s.audioMode, "Rest resumed", true, s.voiceLang);
      } else {
        if (s.exercise.mode === "timer") {
          phaseEndMsRef.current = Date.now() + Math.max(0, s.timerRemaining) * 1000;
        }
        setStatus("active");
        audioEngine.playGoChime(s.audioMode);
        audioEngine.speak(s.audioMode, "Go!", true, s.voiceLang);
      }
    }
  }, []);

  const handlePause = useCallback(() => {
    const s = stateRef.current;
    if (!s.exercise) return;
    if (s.status === "active" || s.status === "resting") {
      pausedFromRef.current = s.status;
      setStatus("paused");
      audioEngine.playTick(s.audioMode);
      audioEngine.speak(s.audioMode, "Paused", true, s.voiceLang);
    }
  }, []);

  // Properly reset rest timer when resting, or subtract currentReps so Reset Set leaves NO ghost reps
  const handleResetSet = useCallback(() => {
    const s = stateRef.current;
    if (!s.exercise) return;
    const isRestPhase = s.status === "resting" || (s.status === "paused" && pausedFromRef.current === "resting");
    if (isRestPhase) {
      setRestRemaining(s.exercise.rest);
      phaseEndMsRef.current = Date.now() + s.exercise.rest * 1000;
    } else if (s.exercise.mode === "reps") {
      setTotalRepsCompleted((prev) => Math.max(0, prev - s.currentReps));
      setCurrentReps(0);
    } else {
      setTimerRemaining(s.exercise.target);
      phaseEndMsRef.current = Date.now() + s.exercise.target * 1000;
    }
    audioEngine.playTick(s.audioMode);
    audioEngine.speak(s.audioMode, "Reset", true, s.voiceLang);
  }, []);

  const handleUndoRep = useCallback(() => {
    const s = stateRef.current;
    if (!s.exercise || s.exercise.mode !== "reps" || s.currentReps <= 0) return;
    setCurrentReps((prev) => Math.max(0, prev - 1));
    setTotalRepsCompleted((prev) => Math.max(0, prev - 1));
    audioEngine.playUndoChime(s.audioMode);
  }, []);

  const handleAddTime = useCallback((seconds = 10) => {
    const s = stateRef.current;
    if (!s.exercise) return;
    if (s.status === "resting") {
      setRestRemaining((prev) => prev + seconds);
      phaseEndMsRef.current = Math.max(phaseEndMsRef.current, Date.now()) + seconds * 1000;
      audioEngine.playTick(s.audioMode);
      audioEngine.speak(s.audioMode, `Plus ${seconds} seconds`, true, s.voiceLang);
    } else if (s.exercise.mode === "timer") {
      setTimerRemaining((prev) => prev + seconds);
      phaseEndMsRef.current = Math.max(phaseEndMsRef.current, Date.now()) + seconds * 1000;
      audioEngine.playTick(s.audioMode);
      audioEngine.speak(s.audioMode, `Plus ${seconds} seconds`, true, s.voiceLang);
    }
  }, []);

  const handleRestOrNextSet = useCallback(() => {
    const s = stateRef.current;
    if (!s.exercise) return;
    if (s.status === "resting" || (s.status === "paused" && pausedFromRef.current === "resting")) {
      advanceToNextSet();
    } else if (s.status === "active" || s.status === "paused" || s.status === "ready") {
      completeCurrentSet();
    }
  }, [advanceToNextSet, completeCurrentSet]);

  const handleRepIncrement = useCallback(() => {
    const s = stateRef.current;
    if (!s.exercise || s.exercise.mode !== "reps") return;
    if (s.status === "resting" || s.status === "idle") return;
    if (s.status === "paused" && pausedFromRef.current === "resting") return;

    if (s.status === "ready" || s.status === "paused") {
      pausedFromRef.current = "active";
      lastTickMsRef.current = Date.now();
      setStatus("active");
    }

    const nextReps = s.currentReps + 1;
    const nextTotal = s.totalRepsCompleted + 1;
    setCurrentReps(nextReps);
    setTotalRepsCompleted(nextTotal);
    setBumpKey((k) => k + 1);
    audioEngine.playRepChime(s.audioMode);

    const target = s.exercise.target;
    if (nextReps >= target) {
      completeCurrentSet(nextReps, nextTotal);
      return;
    }

    if (target >= 6 && nextReps === Math.floor(target / 2)) {
      audioEngine.speak(s.audioMode, `${nextReps}, halfway`, true, s.voiceLang);
    } else if (target >= 6 && target - nextReps === 3) {
      audioEngine.speak(s.audioMode, `${nextReps}, 3 left`, true, s.voiceLang);
    } else {
      audioEngine.speak(s.audioMode, String(nextReps), true, s.voiceLang);
    }
  }, [completeCurrentSet]);

  const handlePrimaryTap = useCallback(() => {
    const s = stateRef.current;
    if (!s.exercise) return;
    audioEngine.ensureContext();
    if (s.status === "resting") {
      handleAddTime(10);
    } else if (s.exercise.mode === "timer") {
      if (s.status === "ready" || s.status === "paused") {
        handleStartResume();
      } else {
        handleAddTime(10);
      }
    } else if (s.status === "paused" && pausedFromRef.current === "resting") {
      handleStartResume();
    } else {
      handleRepIncrement();
    }
  }, [handleAddTime, handleRepIncrement, handleStartResume]);

  const handleFinishAndSave = useCallback(() => {
    finishWorkoutSession(false);
  }, [finishWorkoutSession]);

  const voice = useVoiceEngine({
    lang: voiceLang,
    workoutStatus: status,
    exerciseMode: exercise?.mode,
    onRep: handleRepIncrement,
    onStartResume: handleStartResume,
    onPause: handlePause,
    onRestOrNextSet: handleRestOrNextSet,
    onAddTime: handleAddTime,
    onResetSet: handleResetSet,
    onFinishAndSave: handleFinishAndSave,
  });

  const { stopListening } = voice;

  useEffect(() => {
    if (status === "idle") {
      stopListening();
      audioEngine.stopSpeaking();
    }
  }, [status, stopListening]);

  // Drift-free Date.now() workout & rest ticker (updates every 250ms accurately)
  useEffect(() => {
    if (status !== "active" && status !== "resting") return;

    lastTickMsRef.current = Date.now();
    if (status === "active" && stateRef.current.exercise?.mode === "timer" && phaseEndMsRef.current <= Date.now()) {
      phaseEndMsRef.current = Date.now() + stateRef.current.timerRemaining * 1000;
    }
    if (status === "resting" && phaseEndMsRef.current <= Date.now()) {
      phaseEndMsRef.current = Date.now() + stateRef.current.restRemaining * 1000;
    }

    let lastTimerSecShown = stateRef.current.timerRemaining;
    let lastRestSecShown = stateRef.current.restRemaining;

    const id = setInterval(() => {
      const s = stateRef.current;
      if (!s.exercise) return;
      const now = Date.now();

      const deltaSec = Math.floor((now - lastTickMsRef.current) / 1000);
      if (deltaSec >= 1) {
        lastTickMsRef.current += deltaSec * 1000;
        setElapsedSeconds((prev) => prev + deltaSec);
      }

      if (s.status === "active" && s.exercise.mode === "timer") {
        const nextT = Math.max(0, Math.ceil((phaseEndMsRef.current - now) / 1000));
        if (nextT !== lastTimerSecShown) {
          lastTimerSecShown = nextT;
          setTimerRemaining(nextT);
          if (s.exercise.target >= 12 && nextT === Math.floor(s.exercise.target / 2)) {
            audioEngine.speak(s.audioMode, "Halfway there", true, s.voiceLang);
          } else if (nextT > 0 && nextT <= 3) {
            audioEngine.playTick(s.audioMode);
            audioEngine.speak(s.audioMode, String(nextT), true, s.voiceLang);
          }
          if (nextT <= 0) completeCurrentSet();
        }
      } else if (s.status === "resting") {
        const nextR = Math.max(0, Math.ceil((phaseEndMsRef.current - now) / 1000));
        if (nextR !== lastRestSecShown) {
          lastRestSecShown = nextR;
          setRestRemaining(nextR);
          if (nextR > 0 && nextR <= 3) {
            audioEngine.playTick(s.audioMode);
            audioEngine.speak(s.audioMode, String(nextR), true, s.voiceLang);
          }
          if (nextR <= 0) advanceToNextSet();
        }
      }
    }, 250);

    return () => clearInterval(id);
  }, [status, advanceToNextSet, completeCurrentSet]);

  // Built-in Auto-Pacer Metronome (works 100% hands-free even without mic)
  useEffect(() => {
    if (pacerSec <= 0 || status !== "active" || exercise?.mode !== "reps") return;
    const id = setInterval(() => {
      handleRepIncrement();
    }, Math.round(pacerSec * 1000));
    return () => clearInterval(id);
  }, [pacerSec, status, exercise?.mode, handleRepIncrement]);

  function loadExercise(item) {
    setExercise({ ...item });
    setCurrentSet(1);
    setCurrentReps(0);
    setTotalRepsCompleted(0);
    setCompletedSetsData([]);
    setElapsedSeconds(0);
    setTimerRemaining(item.mode === "timer" ? item.target : 0);
    setRestRemaining(0);
    setPacerSec(0);
    pausedFromRef.current = "active";
    phaseEndMsRef.current = 0;
    setStatus("ready");

    audioEngine.ensureContext();
    voice.startListening();
  }

  function exitStage() {
    voice.stopListening();
    audioEngine.stopSpeaking();
    setPacerSec(0);
    pausedFromRef.current = "active";
    setExercise(null);
    setStatus("idle");
  }

  const toggleMic = useCallback(() => {
    audioEngine.ensureContext();
    if (voice.isListening) voice.stopListening();
    else voice.startListening();
  }, [voice]);

  // Keyboard shortcuts for hands-free / gym laptop control & Esc modal dismissal
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        if (customModalOpen) {
          setCustomModalOpen(false);
          setEditingExercise(null);
        } else if (cheatSheetOpen) {
          setCheatSheetOpen(false);
        } else if (historyOpen) {
          setHistoryOpen(false);
        } else if (summaryData) {
          setSummaryData(null);
          exitStage();
        }
        return;
      }

      if (customModalOpen || cheatSheetOpen || historyOpen || summaryData) return;
      if (!stateRef.current.exercise) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.target?.isContentEditable) {
        return;
      }

      if (e.code === "Space") {
        e.preventDefault();
        handlePrimaryTap();
      } else if (e.key === "p" || e.key === "P") {
        e.preventDefault();
        const st = stateRef.current.status;
        if (st === "active" || st === "resting") handlePause();
        else handleStartResume();
      } else if (e.key === "z" || e.key === "Z" || e.key === "Backspace") {
        if (stateRef.current.exercise.mode === "reps" && stateRef.current.status !== "resting") {
          e.preventDefault();
          handleUndoRep();
        }
      } else if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        handleResetSet();
      } else if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        handleRestOrNextSet();
      } else if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        toggleMic();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    customModalOpen,
    cheatSheetOpen,
    historyOpen,
    summaryData,
    handlePrimaryTap,
    handlePause,
    handleStartResume,
    handleUndoRep,
    handleResetSet,
    handleRestOrNextSet,
    toggleMic,
  ]);

  const allExercises = useMemo(() => [...DEFAULT_PRESETS, ...customExercises], [customExercises]);
  const lastExerciseMatch = useMemo(() => {
    if (!history.length) return null;
    return allExercises.find((ex) => ex.name === history[0].exercise) || null;
  }, [history, allExercises]);
  const stats = useMemo(() => computeStats(history), [history]);

  return (
    <div className="min-h-[100dvh] bg-canvas text-ink">
      <div className="max-w-6xl mx-auto px-3 sm:px-5 pt-3 sm:pt-5 safe-pb flex flex-col gap-3.5 sm:gap-5">
        <Header
          isListening={voice.isListening}
          micBlocked={voice.micBlocked}
          onToggleMic={toggleMic}
          voiceLang={voiceLang}
          onChangeVoiceLang={(code) => {
            setVoiceLang(code);
            localStorage.setItem(STORAGE_VOICE_LANG_KEY, code);
          }}
          audioMode={audioMode}
          onCycleAudioMode={() => {
            const order = ["voice_beep", "beep_only", "mute"];
            const next = order[(order.indexOf(audioMode) + 1) % order.length];
            setAudioMode(next);
            localStorage.setItem(STORAGE_AUDIO_MODE_KEY, next);
            if (next !== "mute") audioEngine.playTick(next);
          }}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
          onOpenCheatSheet={() => setCheatSheetOpen(true)}
          onOpenHistory={() => setHistoryOpen(true)}
          historyCount={history.length}
        />

        {voice.micAlert && (
          <div
            role="alert"
            className="rounded-2xl bg-crimson/10 border border-crimson/50 p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-crimson/20 text-crimson grid place-items-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <strong className="text-sm font-bold text-ink">{voice.micAlert.title}</strong>
                <p className="text-xs sm:text-sm text-muted mt-0.5">{voice.micAlert.message}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  audioEngine.ensureContext();
                  voice.startListening();
                }}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-crimson text-crimson-ink text-xs font-extrabold tracking-wide hover:opacity-90 active:scale-95 transition"
              >
                Retry Mic
              </button>
              <button
                type="button"
                onClick={voice.dismissMicAlert}
                className="min-h-[40px] px-3 py-2 rounded-xl border border-line text-xs font-semibold text-muted hover:text-ink hover:bg-surface-2 transition"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {!exercise && <KpiStrip stats={stats} />}

        {!exercise && lastExerciseMatch && (
          <div className="panel rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-mono text-muted">
              LAST SESSION:{" "}
              <strong className="text-ink uppercase">{lastExerciseMatch.name}</strong>
              {" "}({lastExerciseMatch.sets} sets &times; {lastExerciseMatch.target}
              {lastExerciseMatch.mode === "timer" ? "s" : " reps"})
            </div>
            <button
              type="button"
              onClick={() => loadExercise(lastExerciseMatch)}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-active text-active-ink text-xs font-mono font-extrabold uppercase tracking-wider hover:opacity-90 active:scale-95 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Repeat Workout
            </button>
          </div>
        )}

        <main>
          {!exercise ? (
            <PresetLauncher
              exercises={allExercises}
              onSelect={loadExercise}
              onOpenCustom={() => {
                setEditingExercise(null);
                setCustomModalOpen(true);
              }}
              onEditCustom={(ex) => {
                setEditingExercise(ex);
                setCustomModalOpen(true);
              }}
              onDeleteCustom={(id) => {
                const next = customExercises.filter((c) => c.id !== id);
                setCustomExercises(next);
                saveJSON(STORAGE_CUSTOM_KEY, next);
              }}
            />
          ) : (
            <WorkoutStage
              exercise={exercise}
              status={status}
              currentSet={currentSet}
              currentReps={currentReps}
              timerRemaining={timerRemaining}
              restRemaining={restRemaining}
              elapsedSeconds={elapsedSeconds}
              completedSetsData={completedSetsData}
              bumpKey={bumpKey}
              isListening={voice.isListening}
              micBlocked={voice.micBlocked}
              onToggleMic={toggleMic}
              echoShieldActive={voice.echoShieldActive}
              micBars={voice.micBars}
              micVolume={voice.micVolume}
              transcriptState={voice.transcriptState}
              pacerSec={pacerSec}
              onChangePacer={(sec) => {
                setPacerSec(sec);
                if (sec > 0 && status === "ready") {
                  audioEngine.ensureContext();
                  lastTickMsRef.current = Date.now();
                  setStatus("active");
                }
              }}
              onBack={exitStage}
              onPrimaryTap={handlePrimaryTap}
              onUndoRep={handleUndoRep}
              onStartPause={() => {
                if (status === "active" || status === "resting") handlePause();
                else handleStartResume();
              }}
              onRestOrNextSet={handleRestOrNextSet}
              onResetSet={handleResetSet}
              onFinishAndSave={handleFinishAndSave}
            />
          )}
        </main>
      </div>

      <CustomExerciseModal
        open={customModalOpen}
        editingExercise={editingExercise}
        onClose={() => {
          setCustomModalOpen(false);
          setEditingExercise(null);
        }}
        onSave={(savedEx) => {
          const exists = customExercises.some((c) => c.id === savedEx.id);
          const next = exists
            ? customExercises.map((c) => (c.id === savedEx.id ? savedEx : c))
            : [...customExercises, savedEx];
          setCustomExercises(next);
          saveJSON(STORAGE_CUSTOM_KEY, next);
          if (!exists) loadExercise(savedEx);
        }}
      />

      <CheatSheetModal open={cheatSheetOpen} onClose={() => setCheatSheetOpen(false)} />

      <SummaryModal
        summary={summaryData}
        onClose={() => {
          setSummaryData(null);
          exitStage();
        }}
      />

      <HistoryDrawer
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        history={history}
        onDeleteItem={(id) => {
          const next = history.filter((h) => h.id !== id);
          setHistory(next);
          saveJSON(STORAGE_HISTORY_KEY, next);
        }}
        onClearHistory={() => {
          setHistory([]);
          saveJSON(STORAGE_HISTORY_KEY, []);
        }}
        onImportHistory={(imported) => {
          setHistory(imported);
          saveJSON(STORAGE_HISTORY_KEY, imported);
        }}
      />
    </div>
  );
}
