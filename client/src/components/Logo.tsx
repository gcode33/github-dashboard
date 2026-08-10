interface Props {
  size?: number
  className?: string
}

export default function Logo({ size = 32, className = '' }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-label="GitHub Dashboard"
    >
      {/* Outer ring */}
      <rect x="2" y="2" width="28" height="28" rx="6" stroke="#238636" strokeWidth="2" />
      {/* Bar chart bars */}
      <rect x="7" y="20" width="3" height="6" rx="1" fill="#3fb950" />
      <rect x="12" y="14" width="3" height="12" rx="1" fill="#238636" />
      <rect x="17" y="10" width="3" height="16" rx="1" fill="#58a6ff" />
      <rect x="22" y="16" width="3" height="10" rx="1" fill="#a371f7" />
    </svg>
  )
}
