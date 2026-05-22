interface Props {
  values: number[];
  target: number;
  color: string;
  height?: number;
  showTarget?: boolean;
}

/**
 * Lightweight SVG bar sparkline for per-exercise history.
 * No chart-lib overhead — just bars with target reference line.
 */
export function ExerciseSparkline({
  values,
  target,
  color,
  height = 28,
  showTarget = true
}: Props) {
  if (values.length === 0) return null;

  // Scale so the target is ~70% of height (leaves headroom for over-target days)
  const max = Math.max(target * 1.3, ...values, 1);
  const widthPerBar = 100 / values.length;
  const targetY = height - (target / max) * height;

  return (
    <svg
      viewBox={`0 0 100 ${height}`}
      preserveAspectRatio="none"
      className="w-full block"
      style={{ height }}
    >
      {showTarget && target > 0 && (
        <line
          x1={0}
          x2={100}
          y1={targetY}
          y2={targetY}
          stroke={color}
          strokeOpacity={0.35}
          strokeWidth={0.5}
          strokeDasharray="1.5 1.5"
        />
      )}
      {values.map((v, i) => {
        const h = (v / max) * height;
        const met = v >= target;
        return (
          <rect
            key={i}
            x={i * widthPerBar + 0.5}
            y={height - h}
            width={widthPerBar - 1}
            height={Math.max(h, v > 0 ? 1 : 0)}
            fill={v > 0 ? color : 'currentColor'}
            opacity={v > 0 ? (met ? 1 : 0.6) : 0.12}
            rx={0.6}
          />
        );
      })}
    </svg>
  );
}
