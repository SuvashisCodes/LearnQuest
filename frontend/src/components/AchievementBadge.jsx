export default function AchievementBadge({ name, badgeIcon, description, earned = true }) {
  return (
    <div
      className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all duration-200 ${
        earned
          ? 'bg-gray-800 border-purple-600 shadow-lg shadow-purple-500/10'
          : 'bg-gray-800/50 border-gray-700 opacity-50 grayscale'
      }`}
      title={description}
    >
      <span className="text-3xl">{badgeIcon}</span>
      <span className="text-xs font-medium text-center text-gray-300 leading-tight">{name}</span>
    </div>
  )
}
