export function Chronograph({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`chronograph ${compact ? 'chronograph-compact' : ''}`} aria-hidden="true">
      <svg viewBox="0 0 300 300">
        <defs>
          <radialGradient id={compact ? 'brass-small' : 'brass-large'}>
            <stop stopColor="#293a37" />
            <stop offset=".8" stopColor="#172421" />
            <stop offset="1" stopColor="#080e10" />
          </radialGradient>
        </defs>
        <circle
          cx="150"
          cy="150"
          r="144"
          fill={`url(#${compact ? 'brass-small' : 'brass-large'})`}
          stroke="#9d8357"
          strokeWidth="3"
        />
        <circle cx="150" cy="150" r="133" fill="none" stroke="#d5b982" strokeWidth="1" />
        <circle
          cx="150"
          cy="150"
          r="93"
          fill="none"
          stroke="#827452"
          strokeWidth="12"
          strokeDasharray="3 13"
        />
        <circle cx="150" cy="150" r="69" fill="none" stroke="#a48b60" />
        <text x="150" y="195" textAnchor="middle" fill="#ceb98f" fontSize="11" letterSpacing="3">
          TIMEFOLD
        </text>
        <text x="150" y="213" textAnchor="middle" fill="#8d9e92" fontSize="8" letterSpacing="2">
          TEMPORAL RELAY
        </text>
      </svg>
      <div className="chrono-wheel">
        <svg viewBox="0 0 300 300">
          {Array.from({ length: 60 }, (_, i) => (
            <path
              key={i}
              d={i % 5 === 0 ? 'M150 23v17' : 'M150 25v7'}
              transform={`rotate(${i * 6} 150 150)`}
              stroke="#c5aa73"
              strokeWidth={i % 5 === 0 ? 3 : 1}
            />
          ))}
          <path d="M150 54V92M246 150H208M150 246V208M54 150H92" stroke="#c4ab77" strokeWidth="3" />
        </svg>
      </div>
      <div className="chrono-hand">
        <svg viewBox="0 0 300 300">
          <path d="M146 160L150 49L154 160Z" fill="#e4c18a" />
          <circle cx="150" cy="150" r="12" fill="#d4aa6b" stroke="#53442f" strokeWidth="5" />
        </svg>
      </div>
      <span className="chrono-caption">1986 / 2026 / 2066</span>
    </div>
  );
}
