import './LoadingWeave.css';

/**
 * LoadingWeave — threads "weaving in" left to right, echoing the brand's
 * warp/weft signature instead of a generic spinner.
 */
export default function LoadingWeave({ label = 'Loading' }) {
  return (
    <div className="weave-loader" role="status" aria-live="polite">
      <svg width="120" height="36" viewBox="0 0 120 36">
        {Array.from({ length: 9 }).map((_, i) => (
          <line
            key={i}
            x1={i * 14 + 4}
            y1="4"
            x2={i * 14 + 4}
            y2="32"
            stroke="#1D3557"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="weave-thread"
            style={{ animationDelay: `${i * 0.08}s` }}
          />
        ))}
      </svg>
      <span className="weave-loader-label">{label}</span>
    </div>
  );
}
