import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { userAPI, coursesAPI } from '../api/api'
import ProgressBar from '../components/ProgressBar'
import AchievementBadge from '../components/AchievementBadge'
import toast from 'react-hot-toast'

const LEVEL_XP = [0, 100, 300, 600, 1000, 1500]

function getLevelProgress(points, level) {
  const current = LEVEL_XP[Math.min(level - 1, LEVEL_XP.length - 1)] ?? 0
  const next = LEVEL_XP[Math.min(level, LEVEL_XP.length - 1)] ?? current + 500
  const progress = next > current ? ((points - current) / (next - current)) * 100 : 100
  return { current, next, progress: Math.max(0, Math.min(100, progress)) }
}

export default function Dashboard() {
  const { user } = useAuth()
  const [progress, setProgress] = useState(null)
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([userAPI.getProgress(), coursesAPI.getAll()])
      .then(([prog, courseRes]) => {
        setProgress(prog.data)
        setCourses(courseRes.data.slice(0, 4))
      })
      .catch(() => toast.error('Failed to load dashboard data'))
      .finally(() => setLoading(false))
  }, [])

  const lvlInfo = getLevelProgress(progress?.points ?? user?.points ?? 0, progress?.level ?? user?.level ?? 1)

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Welcome banner */}
        <div className="bg-gradient-to-r from-purple-900/60 to-cyan-900/40 border border-purple-700/50 rounded-2xl p-6 mb-8 relative overflow-hidden">
          <div className="absolute right-4 top-4 text-6xl opacity-20 animate-float">🎮</div>
          <h1 className="text-2xl font-bold text-white">
            Welcome back, <span className="gradient-text">{user?.username}</span>! 👋
          </h1>
          <p className="text-gray-400 mt-1">Keep the streak alive and climb the leaderboard!</p>
          <div className="flex items-center gap-2 mt-3">
            <span className="text-orange-400 text-xl">🔥</span>
            <span className="text-white font-bold">{progress?.streak ?? user?.streak ?? 0}-day streak</span>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { icon: '⭐', label: 'Total Points', value: progress?.points ?? user?.points ?? 0, color: 'text-yellow-400' },
            { icon: '🏆', label: 'Level', value: progress?.level ?? user?.level ?? 1, color: 'text-purple-400' },
            { icon: '🔥', label: 'Streak', value: `${progress?.streak ?? 0}d`, color: 'text-orange-400' },
            { icon: '✅', label: 'Correct', value: progress?.recentSubmissions?.filter(s => s.isCorrect).length ?? 0, color: 'text-green-400' },
          ].map((stat) => (
            <div key={stat.label} className="card text-center">
              <div className="text-3xl mb-1">{stat.icon}</div>
              <div className={`text-2xl font-black ${stat.color}`}>{stat.value}</div>
              <div className="text-xs text-gray-400">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Level Progress */}
          <div className="card lg:col-span-2">
            <h2 className="text-lg font-bold text-white mb-4">⚡ Level Progress</h2>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-full bg-purple-600/20 border-2 border-purple-600 flex items-center justify-center">
                <span className="text-xl font-black text-purple-400">{progress?.level ?? user?.level ?? 1}</span>
              </div>
              <div className="flex-1">
                <div className="flex justify-between text-sm text-gray-400 mb-2">
                  <span>Level {progress?.level ?? 1}</span>
                  <span>Level {(progress?.level ?? 1) + 1}</span>
                </div>
                <ProgressBar value={lvlInfo.progress} max={100} color="purple" showPercent={false} />
                <p className="text-xs text-gray-500 mt-1">
                  {progress?.points ?? 0} / {lvlInfo.next} XP
                </p>
              </div>
            </div>

            {/* Recent Activity */}
            <h3 className="text-sm font-semibold text-gray-400 mt-6 mb-3">Recent Activity</h3>
            {progress?.recentSubmissions?.length > 0 ? (
              <div className="space-y-2">
                {progress.recentSubmissions.slice(0, 5).map((sub) => (
                  <div key={sub.id} className="flex items-center justify-between bg-gray-700/50 rounded-lg px-3 py-2 text-sm">
                    <div className="flex items-center gap-2">
                      <span>{sub.isCorrect ? '✅' : '❌'}</span>
                      <span className="text-gray-300">Question #{sub.questionId}</span>
                    </div>
                    <span className={sub.isCorrect ? 'text-green-400 font-semibold' : 'text-gray-500'}>
                      {sub.isCorrect ? `+${sub.pointsEarned} pts` : '0 pts'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm text-center py-4">No submissions yet. Start a course!</p>
            )}
          </div>

          {/* Achievements */}
          <div className="card">
            <h2 className="text-lg font-bold text-white mb-4">🏅 Achievements</h2>
            {progress?.achievements?.length > 0 ? (
              <div className="grid grid-cols-3 gap-2">
                {progress.achievements.map((a) => (
                  <AchievementBadge key={a.name} name={a.name} badgeIcon={a.badgeIcon} earned />
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="text-4xl mb-2">🔒</div>
                <p className="text-gray-400 text-sm">Complete challenges to earn badges!</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick start courses */}
        <div className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-white">📚 Available Courses</h2>
            <Link to="/courses" className="text-purple-400 hover:text-purple-300 text-sm">View all →</Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {courses.map((course) => (
              <div key={course.id} className="card hover:border-purple-600 transition-all duration-200 hover:-translate-y-0.5">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-white">{course.title}</h3>
                    <p className="text-gray-400 text-sm mt-1 line-clamp-2">{course.description}</p>
                    <span className="badge bg-purple-600/20 text-purple-300 mt-2">{course.category}</span>
                  </div>
                  <span className="text-3xl ml-4">{'🐍📚🌐💻'[course.id % 4]}</span>
                </div>
                <Link
                  to={`/course/${course.id}/solve`}
                  className="btn-primary w-full mt-4 text-center block text-sm"
                >
                  Start Course →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
