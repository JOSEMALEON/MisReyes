/**
 * Barra de progreso accesible (role="progressbar").
 * La anchura se anima con una transición CSS al cambiar `value`.
 */
export default function ProgressBar({ value, max = 100, label }) {
  const percent = max > 0 ? Math.round((value / max) * 100) : 0
  return (
    <div
      className="progress"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={`${percent} %`}
    >
      <div className="progress__fill" style={{ '--progress': `${percent}%` }}>
        <span className="progress__spark" />
      </div>
    </div>
  )
}
