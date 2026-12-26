export default function BrandLogo({ inverted = false, size = 44 }) {
  return (
    <span className="brand-link" style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        style={{ flexShrink: 0 }}
      >
        <rect
          width="64"
          height="64"
          rx="16"
          fill={inverted ? "#FFFFFF" : "url(#souqGrad)"}
        />
        <defs>
          <linearGradient id="souqGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop stopColor="#0A6842" />
            <stop offset="1" stopColor="#06442B" />
          </linearGradient>
        </defs>
        {/* Shopping bag arch */}
        <path
          d="M22 25C22 18.9249 26.4772 14 32 14C37.5228 14 42 18.9249 42 25"
          stroke={inverted ? "#0A6842" : "#FFFFFF"}
          strokeWidth="4"
          strokeLinecap="round"
        />
        {/* Market bag body */}
        <path
          d="M16 25C16 23.3431 17.3431 22 19 22H45C46.6569 22 48 23.3431 48 25L45.5 47C45.2239 49.4314 43.1684 51.25 40.7209 51.25H23.2791C20.8316 51.25 18.7761 49.4314 18.5 47L16 25Z"
          fill={inverted ? "#0A6842" : "#FFFFFF"}
        />
        {/* Orange smile / village arc accent */}
        <path
          d="M24 34C26.5 38.5 37.5 38.5 40 34"
          stroke="#F97316"
          strokeWidth="4"
          strokeLinecap="round"
        />
        {/* Leaf dot accent */}
        <circle cx="48" cy="16" r="5" fill="#F97316" />
      </svg>
      <span className="brand-text">
        <span
          className="brand-title"
          style={inverted ? { color: "#FFFFFF" } : undefined}
        >
          سوق البرمبل
        </span>
        <span
          className="brand-sub"
          style={inverted ? { color: "#FDBA74" } : undefined}
        >
          SOUQ EL BERMBEL
        </span>
      </span>
    </span>
  );
}
