import { C } from "../theme";

export default function GrowthBadge({ leaves }) {
  const stage =
    leaves === 0
      ? "Seed"
      : leaves < 4
      ? "Sprout"
      : leaves < 10
      ? "Sapling"
      : leaves < 20
      ? "Budding"
      : "Full bloom";

  const positions = [
    [70, 118, -28],
    [130, 108, 30],
    [66, 92, -18],
    [134, 84, 22],
    [72, 66, -32],
    [128, 58, 26],
    [78, 40, -20],
    [122, 34, 16],
  ];
  const shown = positions.slice(0, Math.min(leaves, positions.length));

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <svg viewBox="0 0 200 170" width="120" height="102">
        <line x1="100" y1="150" x2="100" y2="50" stroke={C.mossDark} strokeWidth="4" strokeLinecap="round" />
        {shown.map(([x, y, rot], i) => (
          <ellipse
            key={i}
            cx={x}
            cy={y}
            rx="16"
            ry="9"
            fill={i % 2 === 0 ? C.moss : "#5E9270"}
            transform={`rotate(${rot} ${x} ${y})`}
            opacity={0.95}
          />
        ))}
        <circle cx="100" cy="150" r="7" fill={C.clay} />
      </svg>
      <div
        style={{
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: 11,
          letterSpacing: "0.08em",
          color: C.inkSoft,
          textTransform: "uppercase",
        }}
      >
        {stage} · {leaves} leaves
      </div>
    </div>
  );
}
