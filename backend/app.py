"""
Music Genre Classification API - CLEAN VERSION
FastAPI backend supporting CNN and CRNN models
Features: Mel Spectrograms, Acoustic Radar (BPM/Features)
"""

import base64
import io
import json
import os
import tempfile
from pathlib import Path

import librosa
import librosa.display
import matplotlib
import numpy as np

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

# ----------- TensorFlow Setup -----------
try:
    import tensorflow as tf

    TF_AVAILABLE = True
except ImportError:
    TF_AVAILABLE = False
    print("WARNING: TensorFlow not available. Running in mock mode.")

app = FastAPI(title="Music Genre Classifier API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ----------- Config -----------
SR = 22050
SEGMENT_LENGTH = 4
MODEL_DIR = Path(__file__).parent / "models"
CNN_MODEL_PATH = MODEL_DIR / "model_music_cnn.keras"
CRNN_MODEL_PATH = MODEL_DIR / "model_music_crnn.keras"
CLASSES_PATH = MODEL_DIR / "classes.json"

GENRES = [
    "blues",
    "classical",
    "country",
    "disco",
    "hiphop",
    "jazz",
    "metal",
    "pop",
    "reggae",
    "rock",
]

# ----------- Model Loading -----------
models = {}


def load_models():
    if not TF_AVAILABLE:
        return

    try:
        if CLASSES_PATH.exists():
            with open(CLASSES_PATH) as f:
                labels = json.load(f)
        else:
            labels = GENRES
    except Exception:
        labels = GENRES

    if CNN_MODEL_PATH.exists():
        models["cnn"] = tf.keras.models.load_model(str(CNN_MODEL_PATH))
        print("CNN model loaded.")

    if CRNN_MODEL_PATH.exists():
        models["crnn"] = tf.keras.models.load_model(str(CRNN_MODEL_PATH))
        print("CRNN model loaded.")

    models["labels"] = labels


@app.on_event("startup")
async def startup_event():
    load_models()


# ----------- Audio Processing -----------


def extract_acoustic_features(y, sr):
    """Extract and normalize acoustic features for the frontend Radar chart."""
    tempo, _ = librosa.beat.beat_track(y=y, sr=sr)
    tempo_val = float(tempo[0]) if isinstance(tempo, np.ndarray) else float(tempo)
    tempo_norm = min(max((tempo_val - 60) / (120) * 100, 0), 100)

    cent = librosa.feature.spectral_centroid(y=y, sr=sr)
    cent_mean = float(np.mean(cent))
    cent_norm = min(max((cent_mean - 500) / 3500 * 100, 0), 100)

    zcr = librosa.feature.zero_crossing_rate(y)
    zcr_mean = float(np.mean(zcr))
    zcr_norm = min(max(zcr_mean / 0.1 * 100, 0), 100)

    rms = librosa.feature.rms(y=y)
    rms_mean = float(np.mean(rms))
    rms_norm = min(max(rms_mean / 0.2 * 100, 0), 100)

    return {
        "bpm": round(tempo_val),
        "radar_data": [
            {"subject": "TEMPO", "value": round(tempo_norm)},
            {"subject": "BRIGHTNESS", "value": round(cent_norm)},
            {"subject": "PERCUSSION", "value": round(zcr_norm)},
            {"subject": "INTENSITY", "value": round(rms_norm)},
        ],
    }


def audio_to_cnn_spectrogram(y, sr):
    mel = librosa.feature.melspectrogram(
        y=y, sr=sr, n_mels=128, n_fft=2048, hop_length=512
    )
    mel_db = librosa.power_to_db(mel, ref=np.max)
    arr = np.expand_dims(mel_db, axis=-1).astype(np.float32)
    if TF_AVAILABLE:
        arr = tf.image.resize(arr, (150, 150)).numpy()
    return arr


def audio_to_crnn_spectrogram(y, sr):
    mel = librosa.feature.melspectrogram(
        y=y, sr=sr, n_mels=128, hop_length=512, n_fft=2048
    )
    mel_db = librosa.power_to_db(mel, ref=np.max)
    arr = np.array(mel_db, dtype=np.float32)
    if arr.shape[1] < 173:
        arr = np.pad(arr, ((0, 0), (0, 173 - arr.shape[1])))
    else:
        arr = arr[:, :173]
    return np.expand_dims(arr, axis=-1)


def get_mel_spectrogram_image(y, sr):
    """Generates standard Mel Spectrogram image."""
    fig, ax = plt.subplots(figsize=(6, 3), facecolor="#0a0a0a")
    mel = librosa.feature.melspectrogram(y=y, sr=sr, n_mels=128)
    mel_db = librosa.power_to_db(mel, ref=np.max)
    librosa.display.specshow(
        mel_db, sr=sr, x_axis="time", y_axis="mel", ax=ax, cmap="inferno"
    )
    ax.set_facecolor("#0a0a0a")
    ax.tick_params(colors="#888")
    for spine in ax.spines.values():
        spine.set_edgecolor("#333")
    plt.tight_layout(pad=0.5)
    buf = io.BytesIO()
    plt.savefig(buf, format="png", dpi=100, facecolor="#0a0a0a")
    plt.close(fig)
    buf.seek(0)
    return base64.b64encode(buf.read()).decode()


# ----------- Routes -----------


@app.get("/health")
def health():
    return {"status": "ok", "cnn": "cnn" in models, "crnn": "crnn" in models}


@app.post("/predict_genre/")
async def predict_genre(file: UploadFile = File(...), model_type: str = "cnn"):
    if model_type not in ("cnn", "crnn"):
        raise HTTPException(status_code=400, detail="Invalid model type")

    contents = await file.read()
    suffix = Path(file.filename).suffix.lower()
    with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
        tmp.write(contents)
        tmp_path = tmp.name

    try:
        y, sr = librosa.load(tmp_path, sr=SR, duration=30)
    except Exception as e:
        raise HTTPException(status_code=422, detail=str(e))
    finally:
        os.unlink(tmp_path)

    acoustic_features = extract_acoustic_features(y, sr)

    # Segmenting logic
    seg_len = int(SR * SEGMENT_LENGTH)
    step = int(SR * (SEGMENT_LENGTH - 2))
    segments = [y[i : i + seg_len] for i in range(0, len(y) - seg_len + 1, step)]
    if not segments:
        segments = [y]

    # Generate visual data (Mel Spectrogram only)
    spec_b64 = get_mel_spectrogram_image(segments[0], SR)
    labels = models.get("labels", GENRES)

    if model_type in models:
        model = models[model_type]
        if model_type == "cnn":
            specs = [audio_to_cnn_spectrogram(s, SR) for s in segments]
        else:
            specs = [audio_to_crnn_spectrogram(s, SR) for s in segments]

        preds = model.predict(np.array(specs), verbose=0)
        raw_scores = np.mean(preds, axis=0).tolist()
    else:
        # Mock mode
        raw_scores = np.random.dirichlet(np.ones(len(labels))).tolist()

    genre_scores = {
        labels[i]: round(float(raw_scores[i]) * 100, 2) for i in range(len(labels))
    }
    top_genre = max(genre_scores, key=genre_scores.get)

    return {
        "predicted_genre": top_genre,
        "confidence": genre_scores[top_genre],
        "model_used": model_type,
        "scores": genre_scores,
        "segments_analyzed": len(segments),
        "spectrogram": spec_b64,
        "acoustic_features": acoustic_features,
        "gradcam": None,  # Set to None so UI handles it gracefully
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
