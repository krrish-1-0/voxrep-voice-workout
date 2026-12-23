import { Flame, Zap, Clock, Trophy } from "lucide-react";

export function KpiStrip({ stats }) {
  const totalMins = Math.floor((stats.lifetimeSec || 0) / 60);
  const cards = [
    {
      label: "STREAK",
      value: stats.streak,
      unit: stats.streak === 1 ? "day" : "days",
      icon: Flame,
      color: "text-zinc-100",
      iconColor: "text-amberpulse",
    },
    {
      label: "TOTAL REPS",
      value: (stats.lifetimeReps || 0).toLocaleString(),
      unit: "",
      icon: Zap,
      color: "text-volt",
      iconColor: "text-volt",
    },
    {
      label: "TIME TRAINED",
      value: totalMins >= 60 ? `${Math.floor(totalMins / 60)}h ${totalMins % 60}m` : `${totalMins}`,
      unit: totalMins >= 60 ? "" : "min",
      icon: Clock,
      color: "text-cyanpulse",
      iconColor: "text-cyanpulse",
    },
    {
      label: "BEST SESSION",
      value: (stats.prReps || 0).toLocaleString(),
      unit: "reps",
      icon: Trophy,
      color: "text-zinc-100",
      iconColor: "text-volt",
    },
  ];

  return (
    <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5" aria-label="Workout Statistics">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <article key={c.label} className="glass-card rounded-2xl p-3.5 sm:p-4 flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.12em] text-zinc-500">
                {c.label}
              </span>
              <Icon className={`w-4 h-4 ${c.iconColor}`} />
            </div>
            <div className={`font-display text-2xl sm:text-3xl font-bold leading-tight ${c.color}`}>
              {c.value}{" "}
              {c.unit && <span className="text-xs sm:text-sm font-medium text-zinc-400">{c.unit}</span>}
            </div>
          </article>
        );
      })}
    </section>
  );
}
