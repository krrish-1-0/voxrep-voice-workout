import { Flame, Zap, Clock, Trophy } from "lucide-react";

export function KpiStrip({ stats }) {
  const totalMins = Math.floor((stats.lifetimeSec || 0) / 60);
  const cards = [
    {
      label: "STREAK",
      value: stats.streak,
      unit: stats.streak === 1 ? "DAY" : "DAYS",
      icon: Flame,
      valueClass: stats.streak > 0 ? "text-amber" : "text-ink",
      iconClass: stats.streak > 0 ? "text-amber" : "text-dim",
    },
    {
      label: "TOTAL REPS",
      value: (stats.lifetimeReps || 0).toLocaleString(),
      unit: "",
      icon: Zap,
      valueClass: "text-active",
      iconClass: "text-active",
    },
    {
      label: "TIME TRAINED",
      value: totalMins >= 60 ? `${Math.floor(totalMins / 60)}h ${totalMins % 60}m` : `${totalMins}`,
      unit: totalMins >= 60 ? "" : "MIN",
      icon: Clock,
      valueClass: "text-ink",
      iconClass: "text-muted",
    },
    {
      label: "BEST SESSION",
      value: (stats.prReps || 0).toLocaleString(),
      unit: "REPS",
      icon: Trophy,
      valueClass: "text-ink",
      iconClass: "text-active",
    },
  ];

  return (
    <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3" aria-label="Workout Statistics">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <article key={c.label} className="panel rounded-2xl p-3.5 sm:p-4 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold tracking-[0.14em] text-muted">
                {c.label}
              </span>
              <Icon className={`w-4 h-4 shrink-0 ${c.iconClass}`} />
            </div>
            <div className={`tabular-nums text-3xl sm:text-4xl font-extrabold leading-none tracking-tight ${c.valueClass}`}>
              {c.value}
              {c.unit && (
                <span className="text-xs font-bold tracking-wider text-muted ml-1.5 align-baseline">
                  {c.unit}
                </span>
              )}
            </div>
          </article>
        );
      })}
    </section>
  );
}
