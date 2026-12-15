export function Bar({ value }: { value: number }) {
  return (
    <div
      className="bar"
      role="progressbar"
      aria-label="Completion"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
    >
      <i style={{ width: value + '%' }} />
    </div>
  )
}

export function Ring({ value }: { value: number }) {
  return (
    <div className="ring">
      <svg viewBox="0 0 112 112" fill="none" strokeWidth="11">
        <circle cx="56" cy="56" r="48" stroke="var(--tint)" />
        <circle
          cx="56"
          cy="56"
          r="48"
          stroke="var(--accent)"
          strokeLinecap={value ? 'round' : 'butt'}
          pathLength="100"
          strokeDasharray={value + ' 100'}
          transform="rotate(-90 56 56)"
        />
      </svg>
      <div>
        <strong>{value}%</strong>
        <small>complete</small>
      </div>
    </div>
  )
}
