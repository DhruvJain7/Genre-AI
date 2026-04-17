import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
} from "recharts";

export default function AcousticRadar({ data, color }) {
  if (!data) return null;

  return (
    <div className="w-full h-48 mt-4 relative">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="65%" data={data}>
          {/* Web-like background grid */}
          <PolarGrid stroke="rgba(255,255,255,0.05)" />

          {/* Labels for the 4 corners */}
          <PolarAngleAxis
            dataKey="subject"
            tick={{
              fill: "rgba(255,255,255,0.4)",
              fontSize: 10,
              letterSpacing: 1,
            }}
          />

          {/* The colored polygon */}
          <Radar
            name="Track"
            dataKey="value"
            stroke={color || "#8884d8"}
            fill={color || "#8884d8"}
            fillOpacity={0.25}
            strokeWidth={2}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
