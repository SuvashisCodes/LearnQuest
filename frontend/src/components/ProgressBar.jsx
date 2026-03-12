export default function ProgressBar({ value, max = 100, color = 'purple', label, showPercent = true }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0
  const colorClasses = {
    purple: 'bg-purple-500',
    cyan: 'bg-cyan-400',
    green: 'bg-green-500',
    yellow: 'bg-yellow-400',
  }

  return (
    <div className="w-full">
      {(label || showPercent) && (
        <div className="flex justify-between text-xs text-gray-400 mb-1">
          {label && <span>{label}</span>}
          {showPercent && <span>{pct}%</span>}
        </div>
      )}
      <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
        <div
          className={`h-2 rounded-full transition-all duration-500 ${colorClasses[color] ?? colorClasses.purple}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
