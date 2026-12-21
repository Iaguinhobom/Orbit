interface OrbitMarkProps {
  size?: number;
}

export function OrbitMark({ size = 32 }: OrbitMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="64" height="64" rx="16" fill="#101013" />
      <rect
        x="0.75"
        y="0.75"
        width="62.5"
        height="62.5"
        rx="15.25"
        stroke="#ffffff"
        strokeOpacity="0.12"
        strokeWidth="1.5"
      />
      <circle cx="32" cy="32" r="18" stroke="#f4f4f5" strokeOpacity="0.24" strokeWidth="2.5" />
      <ellipse
        cx="32"
        cy="32"
        rx="22"
        ry="9"
        transform="rotate(-28 32 32)"
        stroke="#e52532"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="32" cy="32" r="6" fill="#f4f4f5" />
      <circle cx="49" cy="23" r="3.5" fill="#e52532" />
    </svg>
  );
}
