import { ArrowLeft, Mic, MicOff, Volume2, VolumeX, Bell, HelpCircle, BarChart3, Sun, Moon } from "lucide-react";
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
    <header className="panel rounded-2xl px-3.5 py-2.5 sm:px-5 sm:py-3 flex flex-wrap items-center justify-between gap-3">
      {/* Brand Lockup */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-active text-active-ink grid place-items-center shrink-0">
          <Mic className="w-5 h-5 stroke-[2.5]" />
        </div>
        <div className="leading-none">
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl sm:text-[26px] font-extrabold tracking-[0.04em] text-ink leading-none">
              VOXREP
            </h1>
            <a
              href="https://my-website-profiles.vercel.app"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-line text-[10px] font-mono font-bold uppercase tracking-wider text-muted hover:text-ink hover:bg-surface-2 transition"
              title="Return to Studio Hub"
            >
              <ArrowLeft className="w-2.5 h-2.5" />
              Hub
            </a>
          </div>
          <span className="text-[11px] font-mono font-semibold tracking-[0.18em] text-muted uppercase mt-0.5 block">
            VOICE &amp; PACER STUDIO
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
        {/* Primary Mic Toggle */}
        <button
          type="button"
          onClick={onToggleMic}
          className={`min-h-[40px] inline-flex items-center gap-2 px-3.5 rounded-xl text-xs font-mono font-bold uppercase tracking-wider border transition active:scale-95 ${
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
              <MicOff className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Blocked</span>
            </>
          ) : isListening ? (
            <>
              <span className="w-2 h-2 rounded-full bg-active-ink animate-pulse" />
              <span>Live Mic</span>
            </>
          ) : (
            <>
              <Mic className="w-3.5 h-3.5 text-muted" />
              <span>Mic Off</span>
            </>
          )}
        </button>

        {/* Grouped Utility Bar */}
        <div className="flex items-center bg-surface-2 border border-line rounded-xl p-0.5 gap-0.5">
          <select
            value={voiceLang}
            onChange={(e) => onChangeVoiceLang(e.target.value)}
            aria-label="Voice Recognition Language"
            className="min-h-[36px] px-2 rounded-lg bg-transparent hover:bg-surface-3 text-xs font-bold font-mono text-ink outline-none cursor-pointer transition"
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
            className="min-h-[36px] inline-flex items-center gap-1.5 px-2.5 rounded-lg hover:bg-surface-3 text-xs font-bold text-ink transition active:scale-95"
            title={`Audio Mode: ${audioConfig.label} (click to cycle)`}
          >
            <AudioIcon
              className={`w-4 h-4 ${
                audioMode === "mute" ? "text-crimson" : audioMode === "beep_only" ? "text-amber" : "text-active"
              }`}
            />
            <span className="hidden md:inline font-mono">{audioConfig.label}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="min-h-[36px] w-[36px] grid place-items-center rounded-lg hover:bg-surface-3 text-ink transition active:scale-95"
            title={theme === "dark" ? "Switch to Daylight Chalk Mode" : "Switch to Graphite Studio Mode"}
            aria-label="Toggle color theme"
          >
            {theme === "dark" ? <Sun className="w-4 h-4 text-amber" /> : <Moon className="w-4 h-4 text-ink" />}
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenCheatSheet}
          className="min-h-[40px] inline-flex items-center gap-1.5 px-3 rounded-xl bg-surface-2 hover:bg-surface-3 border border-line text-xs font-bold text-ink transition active:scale-95"
          title="Voice Command Cheat-Sheet"
        >
          <HelpCircle className="w-4 h-4 text-muted" />
          <span className="hidden lg:inline font-mono uppercase">Commands</span>
        </button>

        <button
          type="button"
          onClick={onOpenHistory}
          className="min-h-[40px] inline-flex items-center gap-2 px-3 rounded-xl bg-surface-2 hover:bg-surface-3 border border-line-strong text-xs font-bold text-ink transition active:scale-95"
          title="Workout History & Analytics"
        >
          <BarChart3 className="w-4 h-4 text-amber" />
          <span className="hidden sm:inline font-mono uppercase">Log</span>
          <span className="tabular-nums bg-ink text-canvas text-[11px] font-mono font-extrabold px-1.5 py-0.5 rounded-md leading-none">
            {historyCount}
          </span>
        </button>
      </div>
    </header>
  );
}
