import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useRef } from "react";

interface Detection {
  confidence: number;
  bbox: [number, number, number, number];
}

interface ImageData {
  label: string;
  count: number;
  detections: Detection[];
  inference_time: number;
  output_image: string;
}

interface VideoData {
  label: string;
  count: number;
  confidence: number;
  inferenceTime: number;
  bbox: string;
}

interface ResultState {
  model: "solar" | "galaxy";
  data?: ImageData | VideoData;
  videoUrl?: string;
}

const isVideoData = (d: ImageData | VideoData): d is VideoData =>
  "inferenceTime" in d;

const ResultPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as ResultState | null;
  const hasMounted = useRef(false);

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      if (!state) navigate("/");
    }
  }, [state, navigate]);

  if (!state) return null;

  const { model, data, videoUrl } = state;
  const isGalaxy = model === "galaxy";

  // Resolve display values from either image or video data
  let confidence: number | null = null;
  let count = 0;
  let inferenceTime: number | null = null;
  let bboxStr = "None";
  let label = isGalaxy ? "Meteor" : "Meteor";

  if (data) {
    if (isVideoData(data)) {
      confidence = data.confidence > 0 ? data.confidence : null;
      count = data.count;
      inferenceTime = data.inferenceTime;
      bboxStr = data.bbox;
      label = data.label;
    } else {
      const best = data.detections?.length
        ? data.detections.reduce((a, b) => (a.confidence > b.confidence ? a : b))
        : null;
      confidence = best?.confidence ?? null;
      count = data.count;
      inferenceTime = data.inference_time;
      bboxStr = best
        ? `(${best.bbox[0]}, ${best.bbox[1]}, ${best.bbox[2]}, ${best.bbox[3]})`
        : "None";
      label = data.label;
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground px-4 py-12 max-w-4xl mx-auto">
      <button
        onClick={() => navigate("/")}
        className="mb-8 flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        ← Back
      </button>

      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/5 mb-6">
        <span className="w-2 h-2 rounded-full bg-primary animate-pulse-slow" />
        <span className="font-mono text-xs text-primary">ANALYSIS COMPLETE</span>
      </div>

      <div className="flex items-center gap-3 mb-8">
        <h1 className="font-display text-3xl md:text-4xl font-bold">Detection Result</h1>
        <span className="text-xs font-mono px-2 py-1 rounded-full border border-border/50 text-muted-foreground">
          {isGalaxy ? "🌌 Galaxy View Model" : "🪐 Solar System Model"}
        </span>
      </div>

      {/* Media output */}
      <div className="rounded-2xl border border-border/60 bg-card overflow-hidden mb-8">
        <div className="px-4 py-3 border-b border-border/40">
          <span className="text-xs font-mono text-primary uppercase tracking-widest">
            {isGalaxy ? "Annotated Video Output" : "Processed Output"}
          </span>
        </div>
        {isGalaxy && videoUrl ? (
          // backend returns an annotated animated GIF — display with <img>
          <img src={videoUrl} alt="Annotated output" className="w-full object-contain max-h-[520px] bg-black" />
        ) : !isGalaxy && data && !isVideoData(data) && data.output_image ? (
          <img
            src={`data:image/png;base64,${data.output_image}`}
            alt="Detection output"
            className="w-full object-contain max-h-[520px] bg-black"
          />
        ) : (
          <div className="flex items-center justify-center h-48 text-muted-foreground text-sm">
            No output available
          </div>
        )}
      </div>

      {/* Accuracy banner */}
      <div className="rounded-2xl border border-primary/40 bg-primary/5 px-6 py-5 mb-8">
        <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-1">Model Accuracy</p>
        <p className="text-5xl font-display font-bold text-primary text-glow-primary">
          {confidence != null ? `${(confidence * 100).toFixed(2)}%` : "No Detection"}
        </p>
      </div>

      {/* Detection data grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-xl border border-border/50 bg-card px-4 py-4">
          <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">Label</p>
          <p className="text-xl font-display font-semibold text-foreground">{label}</p>
        </div>

        <div className="rounded-xl border border-border/50 bg-card px-4 py-4">
          <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">Confidence</p>
          <p className="text-xl font-display font-semibold text-foreground">
            {confidence != null ? `${(confidence * 100).toFixed(1)}` : "—"}
            {confidence != null && <span className="text-sm text-muted-foreground ml-1">%</span>}
          </p>
        </div>

        <div className="rounded-xl border border-border/50 bg-card px-4 py-4">
          <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">Count</p>
          <p className="text-xl font-display font-semibold text-foreground">{count}</p>
        </div>

        <div className="rounded-xl border border-border/50 bg-card px-4 py-4">
          <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">Inference Time</p>
          <p className="text-xl font-display font-semibold text-foreground">
            {inferenceTime != null ? inferenceTime : "—"}
            {inferenceTime != null && <span className="text-sm text-muted-foreground ml-1">s</span>}
          </p>
        </div>

        <div className="col-span-2 md:col-span-4 rounded-xl border border-border/50 bg-card px-4 py-4">
          <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">Bounding Box (x1, y1, x2, y2)</p>
          <p className="text-xl font-display font-semibold text-foreground font-mono">{bboxStr}</p>
        </div>
      </div>
    </div>
  );
};

export default ResultPage;
