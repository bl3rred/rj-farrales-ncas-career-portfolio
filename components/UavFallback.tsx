export default function UavFallback() {
  return (
    <svg
      className="uav__svg"
      viewBox="0 0 880 320"
      role="img"
      aria-label="Wireframe quadcopter hovering above a perspective terrain grid."
    >
      <defs>
        <linearGradient id="uavFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7DF3A3" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#7DF3A3" stopOpacity="0" />
        </linearGradient>
      </defs>

      <g stroke="#4FAE72" strokeOpacity="0.28" strokeWidth="1" fill="none">
        {Array.from({ length: 13 }).map((_, index) => {
          const t = index / 12;
          const y = 250 + Math.pow(t, 1.9) * 66;
          return <line key={`h-${index}`} x1={90 - t * 80} y1={y} x2={790 + t * 80} y2={y} />;
        })}
        {Array.from({ length: 13 }).map((_, index) => {
          const x = 60 + index * 63;
          return (
            <line
              key={`v-${index}`}
              x1={440 + (x - 440) * 0.35}
              y1="250"
              x2={x}
              y2="316"
              strokeOpacity="0.22"
            />
          );
        })}
      </g>

      <rect x="90" y="250" width="700" height="66" fill="url(#uavFade)" opacity="0.5" />

      <g stroke="#7DF3A3" strokeWidth="1.6" fill="none" strokeLinejoin="round" opacity="0.85">
        <path d="M440 150 L520 168 L440 186 L360 168 Z" />
        <path d="M360 168 L300 120 M520 168 L580 120 M360 168 L300 216 M520 168 L580 216" />
        <ellipse cx="300" cy="120" rx="46" ry="12" />
        <ellipse cx="580" cy="120" rx="46" ry="12" />
        <ellipse cx="300" cy="216" rx="46" ry="12" />
        <ellipse cx="580" cy="216" rx="46" ry="12" />
        <path d="M440 186 L440 232" strokeDasharray="4 6" />
      </g>

      <circle cx="440" cy="232" r="4" fill="#7DF3A3" opacity="0.8" />
      <circle cx="440" cy="232" r="14" fill="none" stroke="#7DF3A3" strokeOpacity="0.35" />

      <g stroke="#FFB000" strokeOpacity="0.4" strokeWidth="1" fill="none">
        <path d="M250 280 L440 246 L640 280" strokeDasharray="3 7" />
        <path d="M300 296 L440 262 L588 296" strokeDasharray="3 7" strokeOpacity="0.22" />
      </g>

      <g fill="#A8ADA6" fontSize="10" fontFamily="var(--font-mono), monospace" opacity="0.75">
        <text x="90" y="34">
          CONCEPTUAL VIEW — NOT FLIGHT DATA
        </text>
        <text x="758" y="286">
          TERRAIN / 40×40
        </text>
      </g>
      <line x1="90" y1="42" x2="230" y2="42" stroke="#FFB000" strokeOpacity="0.5" />
    </svg>
  );
}
