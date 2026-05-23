import os
import time
import base64
import tempfile
from datetime import datetime

import cv2
import numpy as np
import torch
from PIL import Image
from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
from ultralytics import YOLO
import uvicorn

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

PROJECT_ROOT = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH   = os.path.join(PROJECT_ROOT, "runs", "meteor_ultrafast", "weights", "best.pt")
OUTPUT_DIR   = os.path.join(PROJECT_ROOT, "output")
os.makedirs(OUTPUT_DIR, exist_ok=True)

DEVICE = 0 if torch.cuda.is_available() else "cpu"
print(f"Loading model: {MODEL_PATH}")
print(f"Device: {'cuda' if DEVICE == 0 else 'cpu'}")
model = YOLO(MODEL_PATH)
print("Model loaded.")

# Warm-up pass so first real request isn't slow
_dummy = np.zeros((320, 320, 3), dtype=np.uint8)
model.predict(_dummy, imgsz=320, device=DEVICE, verbose=False, half=(DEVICE != "cpu"))
print("Warm-up done.\n")


# ── Image prediction ──────────────────────────────────────────────────────────
@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    ext = os.path.splitext(file.filename or "img.png")[1] or ".png"
    with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as tmp:
        tmp.write(await file.read())
        tmp_path = tmp.name

    try:
        start   = time.time()
        results = model.predict(tmp_path, imgsz=320, device=DEVICE, verbose=False,
                                half=(DEVICE != "cpu"), conf=0.25)
        elapsed = round(time.time() - start, 3)

        result = results[0]
        detections = []
        for box in result.boxes:
            conf = round(float(box.conf[0]), 4)
            x1, y1, x2, y2 = [round(v) for v in box.xyxy[0].tolist()]
            detections.append({"confidence": conf, "bbox": [x1, y1, x2, y2]})

        # Save annotated image to output folder
        ts        = datetime.now().strftime("%Y%m%d_%H%M%S")
        out_name  = f"{ts}_{os.path.basename(tmp_path)}.png"
        out_saved = os.path.join(OUTPUT_DIR, out_name)
        annotated = result.plot()
        cv2.imwrite(out_saved, annotated)
        print(f"[Image] Saved output → output/{out_name}")

        _, buf   = cv2.imencode(".png", annotated)
        img_b64  = base64.b64encode(buf).decode("utf-8")

        return JSONResponse({
            "label": "Meteor",
            "count": len(detections),
            "detections": detections,
            "inference_time": elapsed,
            "output_image": img_b64,
        })
    finally:
        os.unlink(tmp_path)


# ── Video prediction ──────────────────────────────────────────────────────────
@app.post("/predict-video")
async def predict_video(file: UploadFile = File(...)):
    ext = os.path.splitext(file.filename or "video.mp4")[1] or ".mp4"
    with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as tmp:
        tmp.write(await file.read())
        in_path = tmp.name

    ts       = datetime.now().strftime("%Y%m%d_%H%M%S")
    gif_name = f"{ts}_output.gif"
    gif_path = os.path.join(OUTPUT_DIR, gif_name)

    SKIP        = 3          # run YOLO every Nth frame (duplicate annotation for skipped)
    BATCH_SIZE  = 8          # frames per YOLO batch call
    GIF_WIDTH   = 480        # resize GIF to this width to keep file small

    try:
        cap = cv2.VideoCapture(in_path)
        if not cap.isOpened():
            return JSONResponse({"error": "Cannot open video"}, status_code=400)

        fps       = cap.get(cv2.CAP_PROP_FPS) or 25
        orig_w    = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        orig_h    = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
        gif_h     = int(orig_h * GIF_WIDTH / orig_w) if orig_w else GIF_WIDTH
        frame_dur = max(20, int(1000 / fps * SKIP))   # adjust playback speed for skipped frames

        # Read frames to process (every SKIP-th frame)
        raw_frames = []
        frame_idx  = 0
        while True:
            ret, frame = cap.read()
            if not ret:
                break
            frame_idx += 1
            if frame_idx % SKIP == 0:
                raw_frames.append(cv2.resize(frame, (GIF_WIDTH, gif_h)))
        cap.release()

        if not raw_frames:
            return JSONResponse({"error": "No frames extracted"}, status_code=400)

        start          = time.time()
        pil_frames     = []
        all_detections = []

        # Batch inference
        for i in range(0, len(raw_frames), BATCH_SIZE):
            batch   = raw_frames[i:i + BATCH_SIZE]
            results = model.predict(batch, imgsz=320, device=DEVICE, verbose=False, half=True)

            for result in results:
                for box in result.boxes:
                    conf = round(float(box.conf[0]), 4)
                    x1, y1, x2, y2 = [round(v) for v in box.xyxy[0].tolist()]
                    all_detections.append({"confidence": conf, "bbox": [x1, y1, x2, y2]})

                annotated = result.plot()
                rgb       = cv2.cvtColor(annotated, cv2.COLOR_BGR2RGB)
                pil_frames.append(Image.fromarray(rgb))

        elapsed = round(time.time() - start, 3)

        # Save animated GIF
        pil_frames[0].save(
            gif_path,
            save_all=True,
            append_images=pil_frames[1:],
            optimize=False,
            duration=frame_dur,
            loop=0,
        )
        print(f"[Video] {frame_idx} frames → output/{gif_name}  ({elapsed}s)")

        best = (max(all_detections, key=lambda d: d["confidence"])
                if all_detections else None)

        bbox_str = (f"({best['bbox'][0]}, {best['bbox'][1]}, "
                    f"{best['bbox'][2]}, {best['bbox'][3]})"
                    if best else "None")

        return FileResponse(
            gif_path,
            media_type="image/gif",
            headers={
                "X-Label":          "Meteor",
                "X-Count":          str(len(all_detections)),
                "X-Confidence":     str(round(best["confidence"], 4)) if best else "0",
                "X-Inference-Time": str(elapsed),
                "X-Bbox":           bbox_str,
                "Access-Control-Expose-Headers":
                    "X-Label,X-Count,X-Confidence,X-Inference-Time,X-Bbox",
            },
        )
    except Exception as e:
        if os.path.exists(gif_path):
            os.unlink(gif_path)
        return JSONResponse({"error": str(e)}, status_code=500)
    finally:
        os.unlink(in_path)


@app.get("/health")
def health():
    return {"status": "ok"}


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=False)
