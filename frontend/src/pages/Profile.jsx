import { useEffect, useState } from 'react'
import { userAPI } from '../api/api'
import { useAuth } from '../context/AuthContext'
import AchievementBadge from '../components/AchievementBadge'
import ProgressBar from '../components/ProgressBar'
import toast from 'react-hot-toast'

const LEVEL_XP = [0, 100, 300, 600, 1000, 1500]

function getLevelProgress(points, level) {
  const current = LEVEL_XP[Math.min(level - 1, LEVEL_XP.length - 1)] ?? 0
  const next = LEVEL_XP[Math.min(level, LEVEL_XP.length - 1)] ?? current + 500
  const progress = next > current ? ((points - current) / (next - current)) * 100 : 100
  return { current, next, progress: Math.max(0, Math.min(100, progress)) }
}

const LEVEL_TITLES = { 1: 'Novice', 2: 'Learner', 3: 'Coder', 4: 'Developer', 5: 'Expert', 6: 'Master' }

export default function Profile() {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [progress, setProgress] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([userAPI.getProfile(), userAPI.getProgress()])
      .then(([p, prog]) => {
        setProfile(p.data)
        setProgress(prog.data)
      })
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const lvlInfo = getLevelProgress(profile?.points ?? 0, profile?.level ?? 1)
  const levelTitle = LEVEL_TITLES[Math.min(profile?.level ?? 1, 6)] ?? 'Legend'

  return (
    <div className="min-h-screen bg-gray-900 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8">👤 Profile</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column: user card */}
          <div className="space-y-6">
            <div className="card text-center">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-600 to-cyan-600 flex items-center justify-center text-3xl font-black text-white mx-auto mb-4">
                {profile?.username?.[0]?.toUpperCase() ?? '?'}
              </div>
              <h2 className="text-xl font-bold text-white">{profile?.username}</h2>
              <p className="text-gray-400 text-sm mt-1">{profile?.email}</p>
              <div className="flex justify-center gap-2 mt-3">
                <span className="badge bg-purple-600/20 text-purple-300 border border-purple-700 px-3 py-1">
                  Lv.{profile?.level} {levelTitle}
                </span>
              </div>
            </div>

            {/* Stats */}
            <div className="card">
              <h3 className="font-bold text-white mb-4">📊 Stats</h3>
              <div className="space-y-3">
                {[
                  { icon: '⭐', label: 'Total Points', value: profile?.points ?? 0, color: 'text-yellow-400' },
                  { icon: '🏆', label: 'Level', value: profile?.level ?? 1, color: 'text-purple-400' },
                  { icon: '🔥', label: 'Streak', value: `${profile?.streak ?? 0} days`, color: 'text-orange-400' },
                  { icon: '📤', label: 'Submissions', value: profile?.totalSubmissions ?? 0, color: 'text-blue-400' },
                  { icon: '✅', label: 'Correct', value: profile?.correctSubmissions ?? 0, color: 'text-green-400' },
                ].map((stat) => (
                  <div key={stat.label} className="flex items-center justify-between">
                    <span className="text-gray-400 text-sm flex items-center gap-1.5">
                      {stat.icon} {stat.label}
                    </span>
                    <span className={`font-bold ${stat.color}`}>{stat.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Level progress */}
            <div className="card">
              <h3 className="font-bold text-white mb-4">⚡ Level Progress</h3>
              <div className="flex items-center gap-4 mb-3">
                <div className="text-center">
                  <div className="text-3xl font-black text-purple-400">{profile?.level}</div>
                  <div className="text-xs text-gray-400">{levelTitle}</div>
                </div>
                <div className="flex-1">
                  <ProgressBar value={lvlInfo.progress} max={100} color="purple" showPercent />
                  <p className="text-xs text-gray-500 mt-1">{profile?.points ?? 0} / {lvlInfo.next} XP to next level</p>
                </div>
              </div>
            </div>

            {/* Achievements */}
            <div className="card">
              <h3 className="font-bold text-white mb-4">🏅 Achievements</h3>
              {progress?.achievements?.length > 0 ? (
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                  {progress.achievements.map((a) => (
                    <AchievementBadge key={a.name} name={a.name} badgeIcon={a.badgeIcon} description={a.name} earned />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-4xl mb-2">🔒</div>
                  <p className="text-gray-400 text-sm">No achievements yet. Keep coding!</p>
                </div>
              )}
            </div>

            {/* Submission history */}
            <div className="card">
              <h3 className="font-bold text-white mb-4">📜 Recent Activity</h3>
              {progress?.recentSubmissions?.length > 0 ? (
                <div className="space-y-2">
                  {progress.recentSubmissions.map((sub) => (
                    <div key={sub.id} className="flex items-center justify-between bg-gray-700/40 rounded-lg px-4 py-2.5 text-sm">
                      <div className="flex items-center gap-2">
                        <span>{sub.isCorrect ? '✅' : '❌'}</span>
                        <span className="text-gray-300">Question #{sub.questionId}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={sub.isCorrect ? 'text-green-400 font-semibold' : 'text-gray-500'}>
                          {sub.isCorrect ? `+${sub.pointsEarned} pts` : '—'}
                        </span>
                        <span className="text-gray-500 text-xs">
                          {new Date(sub.submittedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-4xl mb-2">📭</div>
                  <p className="text-gray-400 text-sm">No submissions yet. Start a course!</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
