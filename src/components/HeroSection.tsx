import { useRef, useState, useEffect, type ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";
import heroSky from "@/assets/hero-sky.jpg";

const API = "http://localhost:8000";

type CameraMode = "photo" | "video";

const HeroSection = () => {
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraMode, setCameraMode] = useState<CameraMode>("photo");
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const imageInputRef   = useRef<HTMLInputElement>(null);
  const videoInputRef   = useRef<HTMLInputElement>(null);
  const videoRef        = useRef<HTMLVideoElement>(null);
  const canvasRef       = useRef<HTMLCanvasElement>(null);
  const streamRef       = useRef<MediaStream | null>(null);
  const recorderRef     = useRef<MediaRecorder | null>(null);
  const chunksRef       = useRef<Blob[]>([]);
  const timerRef        = useRef<ReturnType<typeof setInterval> | null>(null);
  const dropdownRef     = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node))
        setDropdownOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach(t => t.stop());
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // ── shared: send video blob to backend ──────────────────────────────────────
  const sendVideo = async (blob: Blob, filename: string) => {
    setLoading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("file", new File([blob], filename, { type: blob.type }));
      const res = await fetch(`${API}/predict-video`, { method: "POST", body: form });
      if (!res.ok) throw new Error(`Server error ${res.status}`);

      const label        = res.headers.get("X-Label") ?? "Meteor";
      const count        = parseInt(res.headers.get("X-Count") ?? "0");
      const confidence   = parseFloat(res.headers.get("X-Confidence") ?? "0");
      const inferenceTime = parseFloat(res.headers.get("X-Inference-Time") ?? "0");
      const bboxRaw      = res.headers.get("X-Bbox") ?? "None";

      const gifBlob  = new Blob([await res.arrayBuffer()], { type: "image/gif" });
      const videoUrl = URL.createObjectURL(gifBlob);

      navigate("/result", {
        state: { model: "galaxy", videoUrl, data: { label, count, confidence, inferenceTime, bbox: bboxRaw } },
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Video prediction failed.");
    } finally {
      setLoading(false);
    }
  };

  // ── predict image ────────────────────────────────────────────────────────────
  const runPredict = async (file: File) => {
    setLoading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch(`${API}/predict`, { method: "POST", body: form });
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      const data = await res.json();
      navigate("/result", { state: { model: "solar", data } });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Prediction failed. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await runPredict(file);
  };

  const handleVideoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await sendVideo(file, file.name);
  };

  // ── camera open / close ──────────────────────────────────────────────────────
  const openCamera = async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("Camera not supported");
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      streamRef.current = stream;
      setIsCameraOpen(true);
      setCameraReady(false);
      setTimeout(() => {
        if (videoRef.current) { videoRef.current.srcObject = stream; videoRef.current.play(); }
      }, 100);
    } catch (err: unknown) {
      alert(`Camera error: ${err instanceof Error ? err.message : "unknown"}`);
    }
  };

  const closeCamera = () => {
    if (isRecording) stopRecording(false);
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    setIsCameraOpen(false);
    setCameraReady(false);
    setIsRecording(false);
    setRecordSeconds(0);
  };

  // ── photo capture ────────────────────────────────────────────────────────────
  const capturePhoto = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      closeCamera();
      await runPredict(new File([blob], "camera_capture.png", { type: "image/png" }));
    }, "image/png");
  };

  // ── video recording ──────────────────────────────────────────────────────────
  const startRecording = () => {
    if (!streamRef.current) return;
    chunksRef.current = [];
    const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp8")
      ? "video/webm;codecs=vp8"
      : "video/webm";
    const recorder = new MediaRecorder(streamRef.current, { mimeType });
    recorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
    recorder.start(100);
    recorderRef.current = recorder;
    setIsRecording(true);
    setRecordSeconds(0);
    timerRef.current = setInterval(() => setRecordSeconds(s => s + 1), 1000);
  };

  const stopRecording = (sendToBackend = true) => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    const recorder = recorderRef.current;
    if (!recorder) return;
    recorder.onstop = async () => {
      if (!sendToBackend) return;
      const blob = new Blob(chunksRef.current, { type: "video/webm" });
      closeCamera();
      await sendVideo(blob, "camera_recording.webm");
    };
    recorder.stop();
    setIsRecording(false);
    setRecordSeconds(0);
  };

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-blue-900">
      <img
        src={heroSky}
        alt="Night sky with observatory"
        className="absolute inset-0 w-full h-full object-cover"
        width={1920}
        height={1080}
        onError={(e) => { e.currentTarget.style.display = "none"; }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/70 to-background" />

      {loading && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm">
          <div className="w-12 h-12 rounded-full border-4 border-primary/30 border-t-primary animate-spin mb-4" />
          <p className="font-mono text-primary text-sm">Running YOLO inference…</p>
        </div>
      )}

      <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/5 mb-8">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse-slow" />
          <span className="font-mono text-sm text-primary">SYSTEM ACTIVE — SCANNING</span>
        </div>

        <h1 className="font-display text-5xl md:text-7xl font-bold tracking-tight mb-6 text-glow-primary">
          <span className="text-foreground">Automated Space</span>
          <br />
          <span className="text-primary">Transient Detection</span>
        </h1>

        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
          Real-time identification and classification of astronomical transients
          from wide-field night sky surveys. Supernovae, gamma-ray bursts, and
          variable stars — detected in milliseconds.
        </p>

        {error && (
          <div className="mb-6 px-4 py-3 rounded-lg border border-red-500/40 bg-red-500/10 text-red-400 text-sm">
            {error}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          {/* Upload dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(o => !o)}
              disabled={loading}
              className="inline-flex items-center gap-2 px-8 py-3 rounded-md bg-primary text-primary-foreground font-display font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              Upload Meteor
              <svg className={`w-4 h-4 transition-transform ${dropdownOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {dropdownOpen && (
              <div className="absolute left-1/2 -translate-x-1/2 mt-2 w-64 rounded-xl border border-border/60 bg-background/95 backdrop-blur-md shadow-xl z-50 overflow-hidden">
                <button
                  onClick={() => { setDropdownOpen(false); imageInputRef.current?.click(); }}
                  className="w-full text-left px-4 py-3 hover:bg-secondary/60 transition-colors border-b border-border/40"
                >
                  <div className="flex items-center gap-2 mb-0.5">
                    <span>🪐</span>
                    <span className="font-semibold text-sm text-foreground">Solar System Model</span>
                  </div>
                  <p className="text-xs text-muted-foreground pl-6">Image · png, jpg, jpeg, webp</p>
                </button>
                <button
                  onClick={() => { setDropdownOpen(false); videoInputRef.current?.click(); }}
                  className="w-full text-left px-4 py-3 hover:bg-secondary/60 transition-colors"
                >
                  <div className="flex items-center gap-2 mb-0.5">
                    <span>🌌</span>
                    <span className="font-semibold text-sm text-foreground">Galaxy View Model</span>
                  </div>
                  <p className="text-xs text-muted-foreground pl-6">Video · mp4, mov, avi, mkv</p>
                </button>
              </div>
            )}
          </div>

          {/* Camera button */}
          <button
            onClick={isCameraOpen ? closeCamera : openCamera}
            disabled={loading}
            className="px-8 py-3 rounded-md border border-border text-foreground font-display font-semibold hover:bg-secondary transition-colors disabled:opacity-50"
          >
            {isCameraOpen ? "Close Camera" : "Camera"}
          </button>
        </div>

        {/* Hidden inputs */}
        <input ref={imageInputRef} type="file" accept="image/*" className="sr-only" onChange={handleImageChange} />
        <input ref={videoInputRef} type="file" accept="video/*" className="sr-only" onChange={handleVideoChange} />
        <canvas ref={canvasRef} className="sr-only" />

        {/* Camera panel */}
        {isCameraOpen && (
          <div className="mt-10 rounded-3xl border border-border/70 bg-background/80 p-4 shadow-xl backdrop-blur-xl">
            {/* Header */}
            <div className="flex justify-between items-center mb-3">
              <p className="text-sm text-muted-foreground">Live Camera Feed</p>
              <button onClick={closeCamera} className="text-xs text-muted-foreground hover:text-foreground transition-colors">✕ Close</button>
            </div>

            {/* Video feed */}
            <div className="relative mx-auto w-fit">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                onCanPlay={() => setCameraReady(true)}
                className="mx-auto w-full max-w-sm rounded-2xl object-cover bg-black"
              />
              {!cameraReady && (
                <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/60">
                  <span className="text-sm text-muted-foreground animate-pulse">Starting camera…</span>
                </div>
              )}
              {/* Recording indicator */}
              {isRecording && (
                <div className="absolute top-3 left-3 flex items-center gap-2 bg-black/60 px-2 py-1 rounded-full">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-xs font-mono text-white">{fmt(recordSeconds)}</span>
                </div>
              )}
            </div>

            {/* Mode toggle + action buttons */}
            {cameraReady && (
              <div className="mt-4 flex flex-col items-center gap-3">
                {/* Mode switcher */}
                <div className="inline-flex rounded-full border border-border/50 overflow-hidden text-xs font-mono">
                  <button
                    onClick={() => setCameraMode("photo")}
                    className={`px-4 py-1.5 transition-colors ${cameraMode === "photo" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    📷 Photo
                  </button>
                  <button
                    onClick={() => setCameraMode("video")}
                    className={`px-4 py-1.5 transition-colors ${cameraMode === "video" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    🎥 Video
                  </button>
                </div>

                {/* Action button */}
                {cameraMode === "photo" ? (
                  <button
                    onClick={capturePhoto}
                    disabled={loading}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
                  >
                    <span className="w-3 h-3 rounded-full bg-white/80" />
                    Capture & Analyse
                  </button>
                ) : isRecording ? (
                  <button
                    onClick={() => stopRecording(true)}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-red-500 text-white font-semibold hover:bg-red-600 transition-colors"
                  >
                    <span className="w-3 h-3 rounded-sm bg-white/80" />
                    Stop & Analyse
                  </button>
                ) : (
                  <button
                    onClick={startRecording}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors"
                  >
                    <span className="w-3 h-3 rounded-full bg-red-400" />
                    Start Recording
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 rounded-full border-2 border-muted-foreground/40 flex items-start justify-center p-1.5">
          <div className="w-1.5 h-3 rounded-full bg-primary animate-pulse-slow" />
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
