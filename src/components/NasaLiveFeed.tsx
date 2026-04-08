import { useEffect, useState } from "react";
import { Satellite, ExternalLink } from "lucide-react";

type NeoObject = {
  id: string;
  name: string;
  close_approach_date: string;
  estimated_diameter_min: number;
  estimated_diameter_max: number;
  velocity: string;
  miss_distance: string;
  is_potentially_hazardous: boolean;
};

type ApodData = {
  title: string;
  url: string;
  explanation: string;
  date: string;
  media_type: string;
};

const NASA_API_KEY = "DEMO_KEY";

const NasaLiveFeed = () => {
  const [neos, setNeos] = useState<NeoObject[]>([]);
  const [apod, setApod] = useState<ApodData | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const today = new Date().toISOString().split("T")[0];

        const [neoRes, apodRes] = await Promise.all([
          fetch(
            `https://api.nasa.gov/neo/rest/v1/feed?start_date=${today}&end_date=${today}&api_key=${NASA_API_KEY}`
          ),
          fetch(`https://api.nasa.gov/planetary/apod?api_key=${NASA_API_KEY}`),
        ]);

        if (neoRes.ok) {
          const neoData = await neoRes.json();
          const objects = neoData.near_earth_objects?.[today] || [];
          const parsed: NeoObject[] = objects.slice(0, 8).map((obj: any) => ({
            id: obj.id,
            name: obj.name,
            close_approach_date: obj.close_approach_data?.[0]?.close_approach_date_full || today,
            estimated_diameter_min: obj.estimated_diameter?.meters?.estimated_diameter_min?.toFixed(1),
            estimated_diameter_max: obj.estimated_diameter?.meters?.estimated_diameter_max?.toFixed(1),
            velocity: parseFloat(obj.close_approach_data?.[0]?.relative_velocity?.kilometers_per_hour || "0").toFixed(0),
            miss_distance: parseFloat(obj.close_approach_data?.[0]?.miss_distance?.lunar || "0").toFixed(2),
            is_potentially_hazardous: obj.is_potentially_hazardous_asteroid,
          }));
          setNeos(parsed);
        }

        if (apodRes.ok) {
          const apodData = await apodRes.json();
          setApod(apodData);
        }

        setLastUpdated(new Date().toLocaleTimeString("en-US", { hour12: false }));
      } catch (err) {
        console.error("NASA API error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 300000); // refresh every 5 min
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="py-20 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-2">
          <Satellite className="w-5 h-5 text-primary" />
          <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground">
            NASA Live — Near-Earth Objects
          </h2>
        </div>
        <p className="text-muted-foreground text-sm mb-6 font-mono flex items-center gap-2">
          Real-time data from NASA JPL · Today's detected objects approaching Earth
          {lastUpdated && (
            <span className="text-primary/60 ml-auto">UPDATED: {lastUpdated}</span>
          )}
        </p>

        {/* APOD Banner */}
        {apod && apod.media_type === "image" && (
          <div className="mb-8 rounded-lg overflow-hidden border border-border border-glow relative group">
            <img
              src={apod.url}
              alt={apod.title}
              className="w-full h-48 md:h-64 object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6">
              <span className="font-mono text-xs text-primary uppercase tracking-wider">
                NASA Astronomy Picture of the Day
              </span>
              <h3 className="font-display text-lg md:text-xl font-bold text-foreground mt-1">
                {apod.title}
              </h3>
              <p className="text-muted-foreground text-sm mt-1 line-clamp-2">
                {apod.explanation}
              </p>
            </div>
          </div>
        )}

        {/* NEO Table */}
        {loading ? (
          <div className="rounded-lg border border-border bg-card p-12 text-center">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <span className="font-mono text-sm text-muted-foreground">
              Fetching live data from NASA JPL...
            </span>
          </div>
        ) : neos.length > 0 ? (
          <div className="rounded-lg border border-border bg-card overflow-hidden border-glow">
            <div className="hidden md:grid grid-cols-[1.5fr_1fr_1fr_1fr_0.8fr] gap-2 px-4 py-3 bg-secondary/50 font-mono text-xs text-muted-foreground uppercase tracking-wider">
              <span>Object Name</span>
              <span>Diameter (m)</span>
              <span>Velocity (km/h)</span>
              <span>Miss Distance (LD)</span>
              <span>Hazardous</span>
            </div>

            {neos.map((neo, i) => (
              <div
                key={neo.id}
                className={`grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr_1fr_0.8fr] gap-1 md:gap-2 px-4 py-3 font-mono text-sm border-t border-border hover:bg-secondary/30 transition-colors ${
                  neo.is_potentially_hazardous ? "bg-destructive/5" : i === 0 ? "bg-primary/5" : ""
                }`}
              >
                <span className="text-primary font-semibold flex items-center gap-1">
                  <a
                    href={`https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${neo.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline flex items-center gap-1"
                  >
                    {neo.name}
                    <ExternalLink className="w-3 h-3 opacity-50" />
                  </a>
                </span>
                <span className="text-foreground/80">
                  <span className="md:hidden text-muted-foreground text-xs">Diameter: </span>
                  {neo.estimated_diameter_min}–{neo.estimated_diameter_max}
                </span>
                <span className="text-foreground">
                  <span className="md:hidden text-muted-foreground text-xs">Velocity: </span>
                  {parseInt(neo.velocity).toLocaleString()}
                </span>
                <span className="text-foreground/80">
                  <span className="md:hidden text-muted-foreground text-xs">Miss: </span>
                  {neo.miss_distance} LD
                </span>
                <span
                  className={
                    neo.is_potentially_hazardous
                      ? "text-destructive font-bold"
                      : "text-primary"
                  }
                >
                  {neo.is_potentially_hazardous ? "⚠ YES" : "NO"}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-border bg-card p-8 text-center font-mono text-sm text-muted-foreground">
            No near-earth objects detected for today. Check back later.
          </div>
        )}

        <p className="text-muted-foreground/50 text-xs font-mono mt-3 text-right">
          Source: NASA Center for Near Earth Object Studies (CNEOS) · LD = Lunar Distance
        </p>
      </div>
    </section>
  );
};

export default NasaLiveFeed;
