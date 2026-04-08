const mockDetections = [
  { id: "STD-2026-04081", type: "Supernova Ia", ra: "14h 23m 12.4s", dec: "+32° 08' 44\"", mag: "18.2", confidence: 99.4, time: "00:12:34 UTC" },
  { id: "STD-2026-04080", type: "GRB Afterglow", ra: "21h 04m 55.1s", dec: "-14° 52' 11\"", mag: "20.7", confidence: 94.1, time: "00:11:58 UTC" },
  { id: "STD-2026-04079", type: "Cataclysmic Var", ra: "06h 41m 03.8s", dec: "+71° 19' 30\"", mag: "16.8", confidence: 97.8, time: "00:11:22 UTC" },
  { id: "STD-2026-04078", type: "Supernova II", ra: "10h 55m 48.2s", dec: "-02° 33' 07\"", mag: "19.5", confidence: 91.2, time: "00:10:47 UTC" },
  { id: "STD-2026-04077", type: "AGN Flare", ra: "03h 18m 22.6s", dec: "+45° 12' 55\"", mag: "21.1", confidence: 88.6, time: "00:10:03 UTC" },
];

const DetectionFeed = () => {
  return (
    <section className="py-20 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <span className="w-2 h-2 rounded-full bg-accent animate-blink" />
          <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground">
            Live Detection Feed
          </h2>
          <span className="font-mono text-xs text-muted-foreground ml-auto">
            AUTO-REFRESH: 5s
          </span>
        </div>

        <div className="rounded-lg border border-border bg-card overflow-hidden border-glow">
          <div className="grid grid-cols-[1fr_1fr_1fr_1fr_0.6fr_0.8fr_1fr] gap-2 px-4 py-3 bg-secondary/50 font-mono text-xs text-muted-foreground uppercase tracking-wider">
            <span>ID</span>
            <span>Classification</span>
            <span>RA</span>
            <span>Dec</span>
            <span>Mag</span>
            <span>Conf %</span>
            <span>Time</span>
          </div>

          {mockDetections.map((d, i) => (
            <div
              key={d.id}
              className={`grid grid-cols-[1fr_1fr_1fr_1fr_0.6fr_0.8fr_1fr] gap-2 px-4 py-3 font-mono text-sm border-t border-border hover:bg-secondary/30 transition-colors ${
                i === 0 ? "bg-primary/5" : ""
              }`}
            >
              <span className="text-primary">{d.id}</span>
              <span className="text-accent font-semibold">{d.type}</span>
              <span className="text-foreground/80">{d.ra}</span>
              <span className="text-foreground/80">{d.dec}</span>
              <span className="text-foreground">{d.mag}</span>
              <span className={d.confidence > 95 ? "text-primary" : "text-accent"}>
                {d.confidence}%
              </span>
              <span className="text-muted-foreground">{d.time}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default DetectionFeed;
