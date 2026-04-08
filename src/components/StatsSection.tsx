import { Activity, Zap, Eye, Database } from "lucide-react";

const stats = [
  { icon: Activity, label: "Transients Detected", value: "1,247,893", sub: "Last 30 days" },
  { icon: Zap, label: "Avg Detection Time", value: "< 42ms", sub: "End-to-end latency" },
  { icon: Eye, label: "Sky Coverage", value: "18,400", sub: "Square degrees / night" },
  { icon: Database, label: "Data Processed", value: "2.4 PB", sub: "Total archive size" },
];

const StatsSection = () => {
  return (
    <section className="py-20 px-6">
      <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="p-6 rounded-lg bg-card border border-border border-glow text-center"
          >
            <stat.icon className="w-6 h-6 text-primary mx-auto mb-3" />
            <div className="font-mono text-2xl md:text-3xl font-bold text-foreground mb-1">
              {stat.value}
            </div>
            <div className="font-display text-sm text-muted-foreground">{stat.label}</div>
            <div className="font-mono text-xs text-primary/60 mt-1">{stat.sub}</div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default StatsSection;
