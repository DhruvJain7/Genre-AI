import { useState } from "react";

const STEPS = [
  {
    id: "dataset",
    phase: "DATA",
    title: "GTZAN Dataset",
    subtitle: "1,000 audio clips · 10 genres · 30s each",
    detail:
      "100 clips per genre: blues, classical, country, disco, hiphop, jazz, metal, pop, reggae, rock. All 22050 Hz .wav files. jazz.00054.wav skipped (corrupted).",
    color: "#38bdf8",
    icon: "🎵",
    stats: [
      { label: "Files", value: "999" },
      { label: "Genres", value: "10" },
      { label: "Duration", value: "30s" },
    ],
  },
  {
    id: "segment",
    phase: "PREP",
    title: "Audio Segmentation",
    subtitle: "4s chunks · 2s overlap · SR=22050",
    detail:
      "Each 30s clip is sliced into ~14 segments of 4 seconds with a 2-second sliding window (stride=2s). This multiplies the dataset ~14× for training.",
    color: "#a78bfa",
    icon: "✂️",
    stats: [
      { label: "Segments", value: "13,977" },
      { label: "Chunk", value: "4s" },
      { label: "Stride", value: "2s" },
    ],
  },
  {
    id: "mel",
    phase: "FEATURES",
    title: "Mel Spectrogram",
    subtitle: "n_fft=2048 · hop=512 · n_mels=128",
    detail:
      "Each segment is converted to a Mel spectrogram using librosa. The power is converted to dB scale with power_to_db(ref=np.max). Raw shape: (128, 173).",
    color: "#34d399",
    icon: "📊",
    stats: [
      { label: "Shape", value: "128×173" },
      { label: "FFT", value: "2048" },
      { label: "Scale", value: "dB" },
    ],
  },
  {
    id: "split",
    phase: "PREP",
    title: "Train / Test Split",
    subtitle: "80% train · 20% test · stratified",
    detail:
      "Stratified 80/20 split ensures each genre is proportionally represented in both sets. random_state=42 for reproducibility.",
    color: "#fb923c",
    icon: "⚖️",
    stats: [
      { label: "Train", value: "11,181" },
      { label: "Test", value: "2,796" },
      { label: "Seed", value: "42" },
    ],
  },
  {
    id: "branch",
    phase: "BRANCH",
    title: "Two Model Paths",
    subtitle: "CNN resizes · CRNN preserves shape",
    detail:
      "At this point the pipeline splits. CNN needs (150,150,1) — spectrograms are resized using tf.image.resize. CRNN needs the original (128,173,1) — no resize, shape preserved for the BiLSTM sequence.",
    color: "#f472b6",
    icon: "🔀",
    stats: [
      { label: "CNN in", value: "150×150" },
      { label: "CRNN in", value: "128×173" },
      { label: "Channels", value: "1" },
    ],
  },
  {
    id: "cnn",
    phase: "MODEL A",
    title: "CNN Architecture",
    subtitle: "5 conv blocks · 8.9M params · 50 epochs",
    detail:
      "5 blocks of 2× Conv2D (32→64→128→256→512) + MaxPool + Dropout. No BatchNorm in conv. Dense(512) + BatchNorm + Dropout(0.5) + Softmax(10). Adam lr=1e-4, batch=32.",
    color: "#60a5fa",
    icon: "🧱",
    stats: [
      { label: "Params", value: "8.9M" },
      { label: "Epochs", value: "50" },
      { label: "Best Val", value: "96.35%" },
    ],
  },
  {
    id: "crnn",
    phase: "MODEL B",
    title: "CRNN Architecture",
    subtitle: "4 CNN blocks + BiLSTM · 2.3M params · 30 epochs",
    detail:
      "4 CNN blocks (32→64→128→256) + Reshape(160,128) + BiLSTM(256, return_seq=True) + BiLSTM(64) + Dense(512) + BatchNorm + Softmax(10). Adam lr=1e-4, batch=32.",
    color: "#c084fc",
    icon: "🔁",
    stats: [
      { label: "Params", value: "2.3M" },
      { label: "Epochs", value: "30" },
      { label: "Best Val", value: "94.74%" },
    ],
  },
  {
    id: "checkpoint",
    phase: "SAVE",
    title: "ModelCheckpoint",
    subtitle: "Save best val_accuracy only",
    detail:
      "Keras ModelCheckpoint monitors val_accuracy after each epoch. Only saves when it improves. CNN best at epoch 46 (96.35%). CRNN best at epoch 27 (94.74%). Final epoch models are discarded.",
    color: "#fbbf24",
    icon: "💾",
    stats: [
      { label: "CNN epoch", value: "46" },
      { label: "CRNN epoch", value: "27" },
      { label: "Metric", value: "val_acc" },
    ],
  },
  {
    id: "eval",
    phase: "EVAL",
    title: "Evaluation",
    subtitle: "Confusion matrix · Classification report",
    detail:
      "Both saved models are loaded and evaluated on the held-out test set. Classification report gives per-genre precision, recall, F1. Confusion matrices visualize inter-genre errors.",
    color: "#4ade80",
    icon: "📈",
    stats: [
      { label: "CNN acc", value: "96%" },
      { label: "CRNN acc", value: "95%" },
      { label: "Test set", value: "2,796" },
    ],
  },
  {
    id: "export",
    phase: "DEPLOY",
    title: "Export & Deploy",
    subtitle: "model_music_cnn.keras · model_music_crnn.keras · classes.json",
    detail:
      "Three files saved to /kaggle/working/: the two .keras model files and classes.json with label ordering. Downloaded and placed in backend/models/ for FastAPI inference.",
    color: "#f87171",
    icon: "🚀",
    stats: [
      { label: "CNN size", value: "102 MB" },
      { label: "CRNN size", value: "26.8 MB" },
      { label: "API", value: "FastAPI" },
    ],
  },
];

export default function PipelineFlowchart() {
  const [active, setActive] = useState(null);

  const activeStep = STEPS.find((s) => s.id === active);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0a0a0f",
        color: "#e2e8f0",
        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
        padding: "40px 24px",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;600;700&family=Syne:wght@700;800&display=swap');
        * { box-sizing: border-box; }
        .step-node { transition: all 0.2s ease; cursor: pointer; }
        .step-node:hover { transform: translateY(-2px); }
        @keyframes pulse-ring { 0% { opacity: 0.6; transform: scale(1); } 100% { opacity: 0; transform: scale(1.4); } }
        @keyframes fadeSlide { from { opacity: 0; transform: translateX(16px); } to { opacity: 1; transform: translateX(0); } }
        .detail-panel { animation: fadeSlide 0.25s ease-out; }
        @keyframes flowLine { from { stroke-dashoffset: 20; } to { stroke-dashoffset: 0; } }
        .flow-arrow { animation: flowLine 1s linear infinite; stroke-dasharray: 6 4; }
      `}</style>

      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: "48px" }}>
        <div
          style={{
            fontFamily: "'Syne', sans-serif",
            fontSize: "clamp(22px, 4vw, 36px)",
            fontWeight: 800,
            letterSpacing: "0.05em",
            color: "#fff",
            marginBottom: "8px",
          }}
        >
          TRAINING PIPELINE
        </div>
        <div
          style={{ fontSize: "12px", color: "#64748b", letterSpacing: "0.2em" }}
        >
          CNN + CRNN · GTZAN DATASET · CLICK ANY NODE FOR DETAILS
        </div>
      </div>

      <div
        style={{
          display: "flex",
          gap: "24px",
          maxWidth: "1100px",
          margin: "0 auto",
        }}
      >
        {/* Flowchart */}
        <div style={{ flex: 1 }}>
          {STEPS.map((step, i) => {
            const isBranch = step.id === "branch";
            const isCNN = step.id === "cnn";
            const isCRNN = step.id === "crnn";
            const isCheckpoint = step.id === "checkpoint";
            const isActive = active === step.id;

            // After branch, CNN and CRNN are side by side
            if (isCRNN) return null; // rendered alongside CNN

            return (
              <div key={step.id}>
                {/* Connector arrow above (skip first) */}
                {i > 0 && !isCNN && (
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      height: "32px",
                      alignItems: "center",
                    }}
                  >
                    <svg width="24" height="32" viewBox="0 0 24 32">
                      <line
                        x1="12"
                        y1="0"
                        x2="12"
                        y2="24"
                        stroke="#334155"
                        strokeWidth="2"
                        className="flow-arrow"
                      />
                      <polygon points="12,32 7,22 17,22" fill="#334155" />
                    </svg>
                  </div>
                )}

                {/* Side-by-side CNN + CRNN */}
                {isCNN ? (
                  <div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        height: "32px",
                        alignItems: "center",
                      }}
                    >
                      <svg width="200" height="32" viewBox="0 0 200 32">
                        <line
                          x1="100"
                          y1="0"
                          x2="50"
                          y2="28"
                          stroke="#334155"
                          strokeWidth="2"
                          className="flow-arrow"
                        />
                        <line
                          x1="100"
                          y1="0"
                          x2="150"
                          y2="28"
                          stroke="#334155"
                          strokeWidth="2"
                          className="flow-arrow"
                        />
                        <polygon points="50,32 44,20 56,20" fill="#334155" />
                        <polygon points="150,32 144,20 156,20" fill="#334155" />
                      </svg>
                    </div>
                    <div style={{ display: "flex", gap: "16px" }}>
                      {[STEPS[i], STEPS[i + 1]].map((s) => (
                        <StepNode
                          key={s.id}
                          step={s}
                          isActive={active === s.id}
                          onClick={() =>
                            setActive(active === s.id ? null : s.id)
                          }
                        />
                      ))}
                    </div>
                    {/* Merge arrows back */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        height: "36px",
                        alignItems: "center",
                      }}
                    >
                      <svg width="200" height="36" viewBox="0 0 200 36">
                        <line
                          x1="50"
                          y1="0"
                          x2="100"
                          y2="32"
                          stroke="#334155"
                          strokeWidth="2"
                          className="flow-arrow"
                        />
                        <line
                          x1="150"
                          y1="0"
                          x2="100"
                          y2="32"
                          stroke="#334155"
                          strokeWidth="2"
                          className="flow-arrow"
                        />
                        <polygon points="100,36 94,24 106,24" fill="#334155" />
                      </svg>
                    </div>
                  </div>
                ) : (
                  <StepNode
                    step={step}
                    isActive={isActive}
                    onClick={() =>
                      setActive(active === step.id ? null : step.id)
                    }
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Detail Panel */}
        <div style={{ width: "280px", flexShrink: 0 }}>
          <div style={{ position: "sticky", top: "24px" }}>
            {activeStep ? (
              <div
                className="detail-panel"
                style={{
                  borderRadius: "16px",
                  border: `1px solid ${activeStep.color}40`,
                  background: `linear-gradient(135deg, ${activeStep.color}12, #0f172a)`,
                  padding: "24px",
                }}
              >
                <div style={{ fontSize: "32px", marginBottom: "12px" }}>
                  {activeStep.icon}
                </div>
                <div
                  style={{
                    fontSize: "10px",
                    letterSpacing: "0.2em",
                    color: activeStep.color,
                    marginBottom: "6px",
                  }}
                >
                  {activeStep.phase}
                </div>
                <div
                  style={{
                    fontFamily: "'Syne', sans-serif",
                    fontSize: "18px",
                    fontWeight: 700,
                    color: "#fff",
                    marginBottom: "8px",
                  }}
                >
                  {activeStep.title}
                </div>
                <div
                  style={{
                    fontSize: "11px",
                    color: "#94a3b8",
                    marginBottom: "16px",
                    lineHeight: "1.5",
                  }}
                >
                  {activeStep.subtitle}
                </div>
                <div
                  style={{
                    borderTop: "1px solid rgba(255,255,255,0.06)",
                    paddingTop: "14px",
                    marginBottom: "16px",
                  }}
                >
                  <div
                    style={{
                      fontSize: "12px",
                      color: "#cbd5e1",
                      lineHeight: "1.7",
                    }}
                  >
                    {activeStep.detail}
                  </div>
                </div>
                {/* Stats */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr 1fr",
                    gap: "8px",
                  }}
                >
                  {activeStep.stats.map((s) => (
                    <div
                      key={s.label}
                      style={{
                        background: "rgba(255,255,255,0.04)",
                        borderRadius: "8px",
                        padding: "8px 6px",
                        textAlign: "center",
                      }}
                    >
                      <div
                        style={{
                          fontSize: "13px",
                          fontWeight: 600,
                          color: activeStep.color,
                        }}
                      >
                        {s.value}
                      </div>
                      <div
                        style={{
                          fontSize: "9px",
                          color: "#64748b",
                          marginTop: "2px",
                          letterSpacing: "0.05em",
                        }}
                      >
                        {s.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div
                style={{
                  borderRadius: "16px",
                  border: "1px solid rgba(255,255,255,0.06)",
                  background: "rgba(255,255,255,0.02)",
                  padding: "24px",
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontSize: "32px",
                    marginBottom: "12px",
                    opacity: 0.3,
                  }}
                >
                  👆
                </div>
                <div
                  style={{
                    fontSize: "12px",
                    color: "#475569",
                    lineHeight: "1.6",
                  }}
                >
                  Click any step to see details, parameters, and explanations
                </div>
              </div>
            )}

            {/* Legend */}
            <div
              style={{
                marginTop: "16px",
                borderRadius: "12px",
                border: "1px solid rgba(255,255,255,0.06)",
                background: "rgba(255,255,255,0.02)",
                padding: "16px",
              }}
            >
              <div
                style={{
                  fontSize: "10px",
                  letterSpacing: "0.15em",
                  color: "#475569",
                  marginBottom: "12px",
                }}
              >
                PHASES
              </div>
              {[
                { label: "Data & Prep", color: "#38bdf8" },
                { label: "Feature Extraction", color: "#34d399" },
                { label: "Model Training", color: "#a78bfa" },
                { label: "Evaluation & Export", color: "#fbbf24" },
              ].map((l) => (
                <div
                  key={l.label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    marginBottom: "8px",
                  }}
                >
                  <div
                    style={{
                      width: "10px",
                      height: "10px",
                      borderRadius: "2px",
                      background: l.color,
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ fontSize: "11px", color: "#94a3b8" }}>
                    {l.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StepNode({ step, isActive, onClick }) {
  return (
    <div
      className="step-node"
      onClick={onClick}
      style={{
        flex: 1,
        borderRadius: "12px",
        border: `1px solid ${isActive ? step.color + "80" : step.color + "30"}`,
        background: isActive
          ? `linear-gradient(135deg, ${step.color}20, #0f172a)`
          : "rgba(255,255,255,0.02)",
        padding: "14px 16px",
        position: "relative",
        overflow: "hidden",
        boxShadow: isActive ? `0 0 20px ${step.color}20` : "none",
      }}
    >
      {/* Glow bar top */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "2px",
          background: isActive ? step.color : step.color + "40",
          borderRadius: "12px 12px 0 0",
        }}
      />

      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <div style={{ fontSize: "20px", flexShrink: 0 }}>{step.icon}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              marginBottom: "2px",
            }}
          >
            <span
              style={{
                fontSize: "8px",
                letterSpacing: "0.15em",
                color: step.color,
                background: step.color + "20",
                padding: "1px 6px",
                borderRadius: "4px",
              }}
            >
              {step.phase}
            </span>
          </div>
          <div
            style={{
              fontSize: "13px",
              fontWeight: 600,
              color: isActive ? "#fff" : "#cbd5e1",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {step.title}
          </div>
          <div
            style={{
              fontSize: "10px",
              color: "#64748b",
              marginTop: "2px",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {step.subtitle}
          </div>
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: "flex", gap: "6px", marginTop: "10px" }}>
        {step.stats.map((s) => (
          <div
            key={s.label}
            style={{
              flex: 1,
              background: "rgba(255,255,255,0.04)",
              borderRadius: "6px",
              padding: "4px 2px",
              textAlign: "center",
            }}
          >
            <div
              style={{ fontSize: "11px", fontWeight: 600, color: step.color }}
            >
              {s.value}
            </div>
            <div style={{ fontSize: "8px", color: "#475569" }}>{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
