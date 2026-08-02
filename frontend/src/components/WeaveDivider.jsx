/**
 * WeaveDivider — the visual signature of KaithariConnect.
 * A literal warp/weft crosshatch, like threads on a loom, used to mark
 * transitions between sections instead of a plain <hr>.
 */
export default function WeaveDivider({ compact = false }) {
  const height = compact ? 28 : 44;

  return (
    <div
      role="presentation"
      style={{
        width: '100%',
        height,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: compact ? '1.5rem 0' : '3rem 0',
      }}
    >
      <svg width="100%" height={height} viewBox="0 0 400 44" preserveAspectRatio="none" style={{ maxWidth: 480 }}>
        {/* warp threads (vertical, indigo) */}
        {Array.from({ length: 20 }).map((_, i) => (
          <line
            key={`warp-${i}`}
            x1={i * 21 + 4}
            y1="6"
            x2={i * 21 + 4}
            y2="38"
            stroke="#1D3557"
            strokeWidth="1.4"
            opacity="0.55"
          />
        ))}
        {/* weft threads (horizontal, mustard) */}
        {[14, 22, 30].map((y, i) => (
          <line
            key={`weft-${i}`}
            x1="0"
            y1={y}
            x2="400"
            y2={y}
            stroke="#C68A2E"
            strokeWidth="1.2"
            opacity="0.6"
          />
        ))}
      </svg>
    </div>
  );
}
