import WaveSurfer from "wavesurfer.js";
import { useEffect, useRef, useState } from "react"; // Ensure these are imported at the top

function WaveformPlayer({ file, color }) {
  const containerRef = useRef(null);
  const wavesurfer = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!file || !containerRef.current) return;

    // Destroy previous instance if it exists
    if (wavesurfer.current) {
      wavesurfer.current.destroy();
    }

    // Initialize WaveSurfer
    wavesurfer.current = WaveSurfer.create({
      container: containerRef.current,
      waveColor: "rgba(255, 255, 255, 0.1)", // Faded background bars
      progressColor: color || "rgba(255, 255, 255, 0.8)", // Colored active bars
      cursorColor: color || "#ffffff",
      barWidth: 2,
      barGap: 2,
      barRadius: 2,
      height: 48,
      normalize: true, // Maximizes the visual height of quiet tracks
      cursorWidth: 2,
    });

    wavesurfer.current.load(URL.createObjectURL(file));

    // Sync state with player events
    wavesurfer.current.on("play", () => setIsPlaying(true));
    wavesurfer.current.on("pause", () => setIsPlaying(false));
    wavesurfer.current.on("finish", () => setIsPlaying(false));

    // Cleanup on unmount
    return () => {
      if (wavesurfer.current) {
        wavesurfer.current.destroy();
      }
    };
  }, [file, color]);

  const togglePlay = () => {
    if (wavesurfer.current) {
      wavesurfer.current.playPause();
    }
  };

  return (
    <div
      className="w-full rounded-xl border border-white/5 bg-white/[0.02] p-4 flex items-center gap-4 transition-all duration-500"
      style={{ borderColor: color ? `${color}40` : "rgba(255,255,255,0.05)" }}
    >
      <button
        onClick={togglePlay}
        className="w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-full transition-colors"
        style={{
          background: color ? `${color}20` : "rgba(255,255,255,0.1)",
          color: color || "#fff",
        }}
      >
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 ml-0.5">
          {isPlaying ? (
            <path d="M6 4h4v16H6zm8 0h4v16h-4z" /> // Pause Icon
          ) : (
            <path d="M8 5v14l11-7z" /> // Play Icon
          )}
        </svg>
      </button>

      {/* The canvas injects itself into this div */}
      <div ref={containerRef} className="flex-1 overflow-hidden" />
    </div>
  );
}
export default WaveformPlayer;
