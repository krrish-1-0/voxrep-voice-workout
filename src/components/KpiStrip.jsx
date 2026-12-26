import { Flame, Zap, Clock, Trophy } from "lucide-react";

export function KpiStrip({ stats }) {
  const totalMins = Math.floor((stats.lifetimeSec || 0) / 60);
  const timeValue = totalMins >= 60 ? `${Math.floor(totalMins / 60)}h ${totalMins % 60}m` : `${totalMins}`;
  const timeUnit = totalMins >= 60 ? "" : "MIN";

  const metrics = [
    {
      label: "TOTAL REPS",
      value: (stats.lifetimeReps || 0).toLocaleString(),
      unit: "REPS",
      icon: Zap,
      accent: "text-active",
    },
    {
      label: "TIME TRAINED",
      value: timeValue,
      unit: timeUnit,
      icon: Clock,
      accent: "text-ink",
    },
    {
      label: "BEST SESSION",
      value: (stats.prReps || 0).toLocaleString(),
      unit: "REPS",
      icon: Trophy,
      accent: "text-amber",
    },
  ];

  return (
    <section
      className="grid grid-cols-1 lg:grid-cols-12 gap-3"
      aria-label="Workout Statistics"
    >
      {/* Hero Streak Anchor */}
      <article className="lg:col-span-4 rounded-2xl bg-active text-active-ink p-5 flex flex-col justify-between gap-4 relative overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-mono font-extrabold tracking-[0.18em] uppercase opacity-80">
            Active Streak
          </span>
          <span className="w-8 h-8 rounded-lg bg-active-ink/10 grid place-items-center">
            <Flame className="w-4 h-4 stroke-[2.5]" />
          </span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="font-display tabular-nums text-6xl sm:text-7xl font-extrabold leading-none tracking-tight">
            {stats.streak}
          </span>
          <span className="font-mono text-xs font-extrabold tracking-[0.18em] uppercase opacity-80">
            {stats.streak === 1 ? "Day" : "Days"}
          </span>
        </div>
      </article>

      {/* Hairline-Divided Telemetry Trio */}
      <div className="lg:col-span-8 panel rounded-2xl grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-line">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <article key={m.label} className="p-5 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono font-bold tracking-[0.16em] text-muted uppercase">
                  {m.label}
                </span>
                <Icon className="w-4 h-4 text-dim shrink-0" />
              </div>
              <div className="flex items-baseline gap-2">
                <span
                  className={`font-display tabular-nums text-5xl sm:text-[54px] font-extrabold leading-none tracking-tight ${m.accent}`}
                >
                  {m.value}
                </span>
                {m.unit && (
                  <span className="text-[11px] font-mono font-bold tracking-[0.14em] text-muted uppercase">
                    {m.unit}
                  </span>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
