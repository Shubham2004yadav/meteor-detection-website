from ultralytics import YOLO
import torch
import os
import time

def main():

    # Use project-relative paths so the script works on any machine
    project_root = os.path.dirname(os.path.abspath(__file__))
    DATA_PATH = os.path.join(project_root, "data.yaml")

    # Require CUDA: prefer GPU only (user requested no CPU usage)
    cuda_available = torch.cuda.is_available()
    print("CUDA Available:", cuda_available)
    if not cuda_available:
        raise RuntimeError(
            "CUDA is not available on this machine. Install CUDA-enabled PyTorch and drivers, or run on a machine with a GPU."
        )

    # Use the first GPU (device 0)
    DEVICE = 0
    try:
        gpu_name = torch.cuda.get_device_name(DEVICE)
    except Exception:
        gpu_name = "<unknown>"
    print("Using device:", f"cuda:{DEVICE} ({gpu_name})")

    # ------------------------------
    # LOAD MODEL (FASTEST)
    # ------------------------------
    model_path = os.path.join(project_root, "yolov8n.pt")
    model = YOLO(model_path)

    # ------------------------------
    # TRAIN (ULTRA FAST)
    # ------------------------------
    model.train(
        data=DATA_PATH,
        epochs=5,              # ⚡ super fast
        imgsz=416,             # ⚡ speed boost
        batch=16,              # adjust if GPU crashes
        device=DEVICE,

        workers=0,
        cache=True,
        amp=True,

        pretrained=True,
        freeze=10,             # ⚡ key speed trick

        val=False,             # ⚡ skip validation

        project="runs",
        name="meteor_ultrafast",
        exist_ok=True,
        verbose=True
    )

    print("\n✅ Training Completed")

    # ------------------------------
    # QUICK TEST (INFERENCE SPEED)
    # ------------------------------
    test_dir = os.path.join(project_root, "test", "images")
    if not os.path.isdir(test_dir):
        raise FileNotFoundError(f"Test images directory not found: {test_dir}")
    files = os.listdir(test_dir)
    if not files:
        raise FileNotFoundError(f"No files found in test directory: {test_dir}")
    sample = os.path.join(test_dir, files[0])

    start = time.time()
    model.predict(sample, imgsz=416, device=DEVICE, verbose=False)
    end = time.time()

    latency = end - start
    fps = 1 / latency if latency > 0 else 0

    print("\n⚡ PERFORMANCE")
    print(f"Latency: {latency:.4f} sec")
    print(f"FPS    : {fps:.2f}")


if __name__ == "__main__":
    main()