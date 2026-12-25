import { Mic, MicOff, Volume2, VolumeX, Bell, HelpCircle, BarChart3, Sun, Moon } from "lucide-react";
import { VOICE_LANGS } from "../data/presets";

export function Header({
  isListening,
  micBlocked,
  onToggleMic,
  voiceLang,
  onChangeVoiceLang,
  audioMode,
  onCycleAudioMode,
  theme,
  onToggleTheme,
  onOpenCheatSheet,
  onOpenHistory,
  historyCount,
}) {
  const audioConfig = {
    voice_beep: { icon: Volume2, label: "Voice" },
    beep_only: { icon: Bell, label: "Beep" },
    mute: { icon: VolumeX, label: "Mute" },
  }[audioMode] || { icon: Volume2, label: "Voice" };

  const AudioIcon = audioConfig.icon;

  return (
    <header className="panel rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3 flex flex-wrap items-center justify-between gap-2.5">
      <div className="flex items-center gap-2.5 sm:gap-3">
        <div className="w-10 h-10 rounded-xl bg-active text-active-ink grid place-items-center shrink-0">
          <Mic className="w-5 h-5 stroke-[2.5]" />
        </div>
        <div className="leading-none">
          <h1 className="font-display text-lg sm:text-xl font-bold tracking-[0.06em] text-ink">
            VOXREP
          </h1>
          <span className="text-[10px] font-bold tracking-[0.16em] text-muted mt-1 block">
            VOICE &amp; PACER
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
        <button
          type="button"
          onClick={onToggleMic}
          className={`min-h-[42px] inline-flex items-center gap-2 px-3.5 rounded-xl text-xs sm:text-sm font-extrabold tracking-wide border transition active:scale-95 ${
            micBlocked
              ? "bg-crimson/15 border-crimson/60 text-crimson"
              : isListening
              ? "bg-active text-active-ink border-active"
              : "bg-surface-2 border-line-strong text-ink hover:bg-surface-3"
          }`}
          aria-pressed={isListening}
        >
          {micBlocked ? (
            <>
              <MicOff className="w-4 h-4 stroke-[2.5]" />
              <span>Blocked</span>
            </>
          ) : isListening ? (
            <>
              <span className="w-2 h-2 rounded-full bg-active-ink animate-pulse" />
              <span>Mic On</span>
            </>
          ) : (
            <>
              <Mic className="w-4 h-4 text-muted" />
              <span>Mic Off</span>
            </>
          )}
        </button>

        <select
          value={voiceLang}
          onChange={(e) => onChangeVoiceLang(e.target.value)}
          aria-label="Voice Recognition Language"
          className="min-h-[42px] px-2.5 rounded-xl bg-surface-2 hover:bg-surface-3 border border-line text-xs font-bold font-mono text-ink outline-none cursor-pointer transition"
          title="Voice Recognition Language"
        >
          {VOICE_LANGS.map((l) => (
            <option key={l.code} value={l.code} className="bg-surface text-ink">
              {l.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={onCycleAudioMode}
          className="min-h-[42px] inline-flex items-center gap-1.5 px-3 rounded-xl bg-surface-2 hover:bg-surface-3 border border-line text-xs font-bold text-ink transition active:scale-95"
          title={`Audio Mode: ${audioConfig.label} (click to cycle)`}
        >
          <AudioIcon
            className={`w-4 h-4 ${
              audioMode === "mute" ? "text-crimson" : audioMode === "beep_only" ? "text-amber" : "text-active"
            }`}
          />
          <span className="hidden md:inline">{audioConfig.label}</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          className="min-h-[42px] w-[42px] grid place-items-center rounded-xl bg-surface-2 hover:bg-surface-3 border border-line text-ink transition active:scale-95"
          title={theme === "dark" ? "Switch to High-Contrast Light Mode" : "Switch to Obsidian Dark Mode"}
          aria-label="Toggle color theme"
        >
          {theme === "dark" ? <Sun className="w-4 h-4 text-amber" /> : <Moon className="w-4 h-4 text-ink" />}
        </button>

        <button
          type="button"
          onClick={onOpenCheatSheet}
          className="min-h-[42px] inline-flex items-center gap-1.5 px-3 rounded-xl bg-surface-2 hover:bg-surface-3 border border-line text-xs font-bold text-ink transition active:scale-95"
          title="Voice Command Cheat-Sheet"
        >
          <HelpCircle className="w-4 h-4 text-muted" />
          <span className="hidden lg:inline">Commands</span>
        </button>

        <button
          type="button"
          onClick={onOpenHistory}
          className="min-h-[42px] inline-flex items-center gap-2 px-3 rounded-xl bg-surface-2 hover:bg-surface-3 border border-line-strong text-xs font-bold text-ink transition active:scale-95"
          title="Workout History & Analytics"
        >
          <BarChart3 className="w-4 h-4 text-amber" />
          <span className="hidden sm:inline">Log</span>
          <span className="tabular-nums bg-ink text-canvas text-[11px] font-extrabold px-1.5 py-0.5 rounded-md leading-none">
            {historyCount}
          </span>
        </button>
      </div>
    </header>
  );
}
