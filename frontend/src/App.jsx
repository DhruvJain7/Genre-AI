import { useState, useEffect, useRef, useCallback } from "react";
import PipelineFlowchart from "./PipelineFlowchart";
import WaveformPlayer from "./WaveformPlayer";
import AcousticRadar from "./AcousticRadar";

// --- Configuration & Constants ---

const GENRE_COLORS = {
  blues: "#3b82f6",
  classical: "#a855f7",
  country: "#f59e0b",
  disco: "#ec4899",
  hiphop: "#f97316",
  jazz: "#06b6d4",
  metal: "#ef4444",
  pop: "#84cc16",
  reggae: "#22c55e",
  rock: "#8b5cf6",
};

const GENRE_EMOJI = {
  blues: "🎸",
  classical: "🎻",
  country: "🤠",
  disco: "🪩",
  hiphop: "🎤",
  jazz: "🎺",
  metal: "🤘",
  pop: "✨",
  reggae: "🌿",
  rock: "⚡",
};

const GENRES = Object.keys(GENRE_COLORS);

// --- Sub-Components ---

function WaveformIcon({ active }) {
  const bars = [3, 5, 8, 6, 10, 7, 9, 4, 6, 8, 5, 7, 9, 6, 4];
  return (
    <div className="flex items-end gap-0.5 h-8">
      {bars.map((h, i) => (
        <div
          key={i}
          className="w-1 rounded-sm transition-all duration-300"
          style={{
            height: `${active ? h * 3 : h * 1.5}px`,
            background: active ? `hsl(${180 + i * 10}, 80%, 60%)` : "#333",
            animation: active
              ? `pulse ${0.4 + i * 0.05}s ease-in-out infinite alternate`
              : "none",
          }}
        />
      ))}
    </div>
  );
}

function ConfidenceBar({ genre, score, isTop }) {
  const color = GENRE_COLORS[genre] || "#666";
  return (
    <div className="flex items-center gap-3 group">
      <div
        className="w-20 text-right text-xs font-mono tracking-wider uppercase"
        style={{ color: isTop ? color : "#888" }}
      >
        {genre}
      </div>
      <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{
            width: `${score}%`,
            background: isTop
              ? `linear-gradient(90deg, ${color}aa, ${color})`
              : "#333",
            boxShadow: isTop ? `0 0 8px ${color}66` : "none",
          }}
        />
      </div>
      <div
        className="w-12 text-xs font-mono"
        style={{ color: isTop ? color : "#555" }}
      >
        {score.toFixed(1)}%
      </div>
    </div>
  );
}

const TechStack = () => {
  const categories = [
    {
      title: "MODEL TRAINING",
      items: [
        { label: "TensorFlow 2.15", desc: "CNN + CRNN training", icon: "🧠" },
        { label: "Keras", desc: "Architecture & callbacks", icon: "⚙️" },
        { label: "Librosa", desc: "Audio & spectrograms", icon: "🎵" },
        { label: "Scikit-learn", desc: "Split & metrics", icon: "📐" },
      ],
    },
    {
      title: "BACKEND",
      items: [
        { label: "FastAPI", desc: "REST inference API", icon: "🚀" },
        { label: "Python 3.11", desc: "Runtime environment", icon: "🐍" },
        { label: "Uvicorn", desc: "ASGI server", icon: "🌐" },
        { label: "NumPy", desc: "Array & tensor ops", icon: "🔢" },
      ],
    },
    {
      title: "FRONTEND",
      items: [
        { label: "React 18", desc: "UI framework", icon: "⚛️" },
        { label: "Vite", desc: "Dev server & bundler", icon: "⚡" },
        { label: "Tailwind CSS", desc: "Utility-first styling", icon: "🎨" },
        { label: "DM Mono + Bebas", desc: "Typography system", icon: "✍️" },
      ],
    },
    {
      title: "DATASET",
      items: [
        { label: "GTZAN", desc: "1,000 clips · 10 genres", icon: "📦" },
        { label: "13,977 segments", desc: "4s/2s chunking", icon: "✂️" },
        { label: "CNN: 96.35%", desc: "Best val accuracy", icon: "🎯" },
        { label: "CRNN: 94.74%", desc: "Best val accuracy", icon: "🎯" },
      ],
    },
  ];

  return (
    <section className="py-24 border-t border-white/5 bg-[#050505] font-mono mt-12">
      <div className="max-w-5xl mx-auto px-6 text-left">
        <span className="text-white/20 text-[10px] tracking-[0.4em] uppercase block mb-3">
          BUILT WITH
        </span>
        <h2 className="text-white/10 text-8xl font-bebas tracking-wider mb-20 uppercase italic leading-none select-none">
          TECH STACK
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {categories.map((cat, idx) => (
            <div key={idx} className="space-y-8">
              <h3 className="text-white/40 text-[11px] tracking-[0.2em] font-medium border-b border-white/5 pb-4 uppercase">
                {cat.title}
              </h3>
              <ul className="space-y-7">
                {cat.items.map((item, i) => (
                  <li key={i} className="group cursor-default">
                    <div className="flex items-start gap-3">
                      <span className="text-lg grayscale group-hover:grayscale-0 transition-all duration-300 opacity-40 group-hover:opacity-100">
                        {item.icon}
                      </span>
                      <div>
                        <h4 className="text-white/80 text-[13px] font-medium leading-none mb-1.5 italic group-hover:text-white transition-colors">
                          {item.label}
                        </h4>
                        <p className="text-white/20 text-[11px] leading-relaxed group-hover:text-white/40 transition-colors">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Footer = () => {
  return (
    <footer className="py-16 border-t border-white/5 bg-black font-mono">
      <div className="max-w-5xl mx-auto px-6">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-10">
          <div className="space-y-1">
            <h2 className="text-white font-bebas text-4xl tracking-[0.2em] italic leading-none">
              GENRE.AI
            </h2>
            <div className="flex gap-4 text-white/20 text-[10px] tracking-[0.1em] uppercase">
              <span>Deep Learning</span>
              <span>•</span>
              <span>Music Genre Classification</span>
              <span>•</span>
              <span>GTZAN</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-12">
            <div className="space-y-1 lg:text-right">
              <span className="text-white/10 text-[9px] tracking-widest uppercase block">
                DEVELOPER
              </span>
              <span className="text-white/40 text-[11px] tracking-widest uppercase block italic">
                Dhruv Jain
              </span>
            </div>
            <div className="space-y-1 lg:text-right">
              <span className="text-white/10 text-[9px] tracking-widest uppercase block">
                CONTRIBUTOR
              </span>
              <span className="text-white/40 text-[11px] tracking-widest uppercase block italic">
                Praneeth Kaniti
              </span>
              <span className="text-white/40 text-[11px] tracking-widest uppercase block italic">
                Pranjal Ambwani
              </span>
            </div>
          </div>

          <div className="text-white/20 text-[10px] tracking-[0.2em] uppercase text-right">
            CNN 96.35% · CRNN 94.74% · © 2026
          </div>
        </div>
      </div>
    </footer>
  );
};

// --- Main App Component ---

export default function App() {
  const [currentView, setCurrentView] = useState("app");
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [modelType, setModelType] = useState("cnn");
  const fileRef = useRef();

  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem("genre_ai_history");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("genre_ai_history", JSON.stringify(history));
  }, [history]);

  const clearHistory = () => {
    if (window.confirm("Clear all recent classifications?")) setHistory([]);
  };

  const [latency, setLatency] = useState(null);
  const [loadingText, setLoadingText] = useState("CLASSIFY GENRE");

  useEffect(() => {
    let interval;
    if (loading) {
      const steps = [
        "EXTRACTING MEL SPECTROGRAM...",
        "INITIALIZING TENSORS...",
        "AGGREGATING SEGMENTS...",
        "CALCULATING CONFIDENCE...",
      ];
      let i = 0;
      setLoadingText(steps[0]);
      interval = setInterval(() => {
        i = (i + 1) % steps.length;
        setLoadingText(steps[i]);
      }, 800);
    } else {
      setLoadingText("CLASSIFY GENRE");
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleFile = (f) => {
    if (!f) return;
    if (!f.type.startsWith("audio/")) {
      setError("Please upload a valid audio file.");
      return;
    }
    setFile(f);
    setResult(null);
    setError(null);
  };

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  }, []);

  const predict = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);
    const startTime = performance.now();

    try {
      const res = await fetch(
        `http://localhost:8000/predict_genre/?model_type=${modelType}`,
        {
          method: "POST",
          body: formData,
        },
      );
      if (!res.ok) throw new Error("Prediction failed");
      const data = await res.json();

      setLatency((performance.now() - startTime).toFixed(0));
      setResult(data);
      setHistory((prev) => [
        {
          filename: file.name,
          genre: data.predicted_genre,
          confidence: data.confidence,
          model: data.model_used,
          time: new Date().toLocaleTimeString(),
        },
        ...prev.slice(0, 4),
      ]);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const sortedScores = result
    ? Object.entries(result.scores).sort((a, b) => b[1] - a[1])
    : [];

  return (
    <div className="min-h-screen bg-[#070707] text-white selection:bg-white selection:text-black">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Bebas+Neue&display=swap');
        @keyframes pulse { from { transform: scaleY(0.8); } to { transform: scaleY(1.2); } }
        @keyframes spin-slow { to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        .fade-in { animation: fadeIn 0.5s ease-out forwards; }
        .glow-ring { box-shadow: 0 0 0 1px #ffffff0a, 0 0 30px #ffffff05; }
        .font-bebas { font-family: 'Bebas Neue', sans-serif; }
        .font-mono { font-family: 'DM Mono', monospace; }
      `}</style>

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-white/5 px-8 py-5 flex items-center justify-between bg-[#070707]/80 backdrop-blur-md font-mono">
        <div>
          <div className="text-2xl tracking-[0.4em] text-white/90 font-bebas italic leading-none">
            GENRE.AI
          </div>
          <div className="text-[10px] text-white/30 tracking-widest mt-0.5">
            MUSIC GENRE CLASSIFICATION
          </div>
        </div>
        <div className="flex items-center gap-6">
          <button
            onClick={() =>
              setCurrentView(currentView === "app" ? "pipeline" : "app")
            }
            className="text-[10px] tracking-[0.2em] text-white/40 hover:text-white transition-colors"
          >
            {currentView === "app" ? "VIEW PIPELINE" : "BACK TO APP"}
          </button>
          <div className="flex items-center gap-2 text-[10px] text-white/30 tracking-tighter">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            API CONNECTED
          </div>
        </div>
      </header>

      {currentView === "pipeline" ? (
        <PipelineFlowchart />
      ) : (
        <>
          <main className="max-w-5xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-2 gap-8 font-mono">
            {/* Left Column */}
            <div className="space-y-5">
              <div className="flex rounded-lg overflow-hidden border border-white/10 glow-ring">
                {["cnn", "crnn"].map((m) => (
                  <button
                    key={m}
                    onClick={() => setModelType(m)}
                    className={`flex-1 py-3 text-[10px] tracking-widest transition-all duration-200 ${modelType === m ? "bg-white/5 text-white" : "text-white/20 hover:text-white/40"}`}
                    style={{
                      borderRight:
                        m === "cnn"
                          ? "1px solid rgba(255,255,255,0.05)"
                          : "none",
                    }}
                  >
                    {m.toUpperCase()} {m === "cnn" ? "— SPATIAL" : "— TEMPORAL"}
                  </button>
                ))}
              </div>

              <div
                onClick={() => fileRef.current.click()}
                onDrop={onDrop}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                className={`relative rounded-xl border p-10 flex flex-col items-center justify-center gap-4 transition-all duration-300 min-h-[220px] ${dragging ? "border-white/20 bg-white/5" : "border-white/5 bg-white/[0.01]"}`}
              >
                <input
                  ref={fileRef}
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={(e) => handleFile(e.target.files[0])}
                />
                <WaveformIcon active={dragging} />
                {file ? (
                  <div className="text-center">
                    <div className="text-white/80 text-sm italic">
                      {file.name}
                    </div>
                    <div className="text-white/20 text-[10px] mt-1 tracking-widest uppercase">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </div>
                  </div>
                ) : (
                  <div className="text-center space-y-1">
                    <div className="text-white/30 text-xs tracking-widest">
                      DROP AUDIO FILE
                    </div>
                    <div className="text-white/10 text-[10px] tracking-widest uppercase">
                      WAV · MP3 · FLAC
                    </div>
                  </div>
                )}
              </div>

              {file && (
                <WaveformPlayer
                  file={file}
                  color={result ? GENRE_COLORS[result.predicted_genre] : null}
                />
              )}

              <button
                onClick={predict}
                disabled={!file || loading}
                className="w-full py-4 rounded-xl text-xs tracking-[0.4em] transition-all border border-white/5 bg-white/5 text-white/40 hover:text-white hover:bg-white/10 disabled:opacity-50"
              >
                {loading ? (
                  <span className="animate-pulse">{loadingText}</span>
                ) : (
                  "CLASSIFY GENRE"
                )}
              </button>

              {error && (
                <div className="rounded-lg border border-red-500/20 bg-red-500/5 px-4 py-3 text-[10px] text-red-400 tracking-wider uppercase">
                  {error}
                </div>
              )}

              {history.length > 0 && (
                <div className="space-y-3 pt-4">
                  <div className="flex items-center justify-between">
                    <div className="text-[9px] tracking-[0.3em] text-white/20 uppercase">
                      HISTORY
                    </div>
                    <button
                      onClick={clearHistory}
                      className="text-[9px] tracking-widest text-white/20 hover:text-red-500 transition-colors uppercase"
                    >
                      CLEAR
                    </button>
                  </div>
                  {history.map((h, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 px-3 py-2 rounded-lg bg-white/[0.01] border border-white/5 opacity-60 hover:opacity-100 transition-opacity"
                    >
                      <span className="text-sm grayscale">
                        {GENRE_EMOJI[h.genre]}
                      </span>
                      <div className="flex-1 truncate text-[10px] text-white/40 uppercase tracking-tighter italic">
                        {h.filename}
                      </div>
                      <div
                        className="text-[10px] font-bold tracking-widest uppercase italic"
                        style={{ color: GENRE_COLORS[h.genre] }}
                      >
                        {h.genre}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right Column */}
            <div className="space-y-5">
              {result ? (
                <div className="fade-in space-y-5">
                  <div
                    className="rounded-xl p-8 flex flex-col items-center text-center relative overflow-hidden bg-white/[0.02] border border-white/5"
                    style={{
                      background: `radial-gradient(ellipse at 50% 0%, ${GENRE_COLORS[result.predicted_genre]}15, transparent 70%)`,
                    }}
                  >
                    <div className="text-5xl mb-4">
                      {GENRE_EMOJI[result.predicted_genre]}
                    </div>
                    <div
                      className="text-6xl font-bebas tracking-widest italic leading-none mb-2"
                      style={{ color: GENRE_COLORS[result.predicted_genre] }}
                    >
                      {result.predicted_genre.toUpperCase()}
                    </div>
                    <div className="text-4xl font-mono font-bold text-white/90 leading-none">
                      {result.confidence.toFixed(1)}%
                    </div>
                    <div className="text-[9px] text-white/20 tracking-[0.4em] mt-3 uppercase">
                      AI CONFIDENCE SCORE
                    </div>
                    <div className="mt-8 text-[9px] text-white/15 tracking-widest flex flex-wrap justify-center gap-x-4 gap-y-2 uppercase">
                      <span>{result.segments_analyzed} SEGMENTS</span>
                      <span>{result.model_used.toUpperCase()} MODEL</span>
                      {latency && (
                        <span className="text-emerald-500/60">
                          {latency}ms INFERENCE
                        </span>
                      )}
                    </div>
                    {result.acoustic_features && (
                      <div className="w-full border-t border-white/5 mt-8 pt-6">
                        <div className="text-[9px] tracking-[0.3em] text-white/20 mb-4 text-left uppercase">
                          ACOUSTIC PROFILE ({result.acoustic_features.bpm} BPM)
                        </div>
                        <AcousticRadar
                          data={result.acoustic_features.radar_data}
                          color={GENRE_COLORS[result.predicted_genre]}
                        />
                      </div>
                    )}
                  </div>

                  {result.spectrogram && (
                    <div className="rounded-xl overflow-hidden border border-white/5 bg-black">
                      <div className="px-4 py-2 bg-white/[0.02] border-b border-white/5 text-[9px] tracking-[0.3em] text-white/20 uppercase font-mono">
                        MEL SPECTROGRAM ANALYSIS
                      </div>
                      <img
                        src={`data:image/png;base64,${result.spectrogram}`}
                        alt="Spectrogram"
                        className="w-full opacity-80 hover:opacity-100 transition-opacity"
                      />
                    </div>
                  )}

                  <div className="rounded-xl border border-white/5 bg-white/[0.01] p-6 space-y-4">
                    <div className="text-[9px] tracking-[0.3em] text-white/20 uppercase">
                      GENRE DISTRIBUTION
                    </div>
                    <div className="space-y-3">
                      {sortedScores.map(([genre, score]) => (
                        <ConfidenceBar
                          key={genre}
                          genre={genre}
                          score={score}
                          isTop={genre === result.predicted_genre}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center py-20 opacity-20 border border-dashed border-white/5 rounded-2xl">
                  <div className="text-6xl mb-4">♬</div>
                  <div className="text-[10px] tracking-[0.5em] uppercase">
                    WAITING FOR INPUT
                  </div>
                </div>
              )}
            </div>
          </main>
          <TechStack />
          <Footer />
        </>
      )}
    </div>
  );
}
