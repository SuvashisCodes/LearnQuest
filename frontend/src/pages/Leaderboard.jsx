import { useEffect, useState } from 'react'
import { leaderboardAPI } from '../api/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const RANK_MEDALS = ['🥇', '🥈', '🥉']
const LEVEL_TITLES = { 1: 'Novice', 2: 'Learner', 3: 'Coder', 4: 'Developer', 5: 'Expert', 6: 'Master' }

export default function Leaderboard() {
  const { user } = useAuth()
  const [tab, setTab] = useState('global')
  const [entries, setEntries] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    const fetch = tab === 'global' ? leaderboardAPI.getGlobal() : leaderboardAPI.getWeekly()
    fetch
      .then(res => setEntries(res.data.entries ?? []))
      .catch(() => toast.error('Failed to load leaderboard'))
      .finally(() => setLoading(false))
  }, [tab])

  return (
    <div className="min-h-screen bg-gray-900 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-white">🏆 Leaderboard</h1>
          <p className="text-gray-400 mt-1">Top coders competing for glory</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 bg-gray-800 p-1 rounded-xl w-fit mx-auto">
          {['global', 'weekly'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-6 py-2 rounded-lg font-medium text-sm transition-all duration-200 capitalize ${
                tab === t
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/25'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {t === 'global' ? '🌍 Global' : '📅 Weekly'}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : entries.length === 0 ? (
          <div className="card text-center py-16">
            <div className="text-5xl mb-4">📊</div>
            <p className="text-gray-400">No entries yet. Be the first to earn points!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Top 3 podium */}
            {entries.length >= 3 && (
              <div className="grid grid-cols-3 gap-4 mb-8">
                {[entries[1], entries[0], entries[2]].map((entry, i) => {
                  const actualRank = i === 0 ? 2 : i === 1 ? 1 : 3
                  const heights = ['h-28', 'h-36', 'h-24']
                  const isMe = entry?.username === user?.username
                  return entry ? (
                    <div key={entry.userId} className={`flex flex-col items-center justify-end ${heights[i]}`}>
                      <div className="text-2xl mb-1">{RANK_MEDALS[actualRank - 1]}</div>
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center font-black text-lg border-2 ${
                        isMe ? 'border-cyan-400 bg-cyan-600/20 text-cyan-400' : 'border-purple-600 bg-purple-600/20 text-purple-300'
                      }`}>
                        {entry.username[0].toUpperCase()}
                      </div>
                      <div className="text-xs font-semibold text-white mt-1 truncate max-w-full px-2 text-center">{entry.username}</div>
                      <div className="text-xs text-yellow-400 font-bold">⭐ {entry.score}</div>
                    </div>
                  ) : null
                })}
              </div>
            )}

            {/* Full list */}
            {entries.map((entry, i) => {
              const isMe = entry.username === user?.username
              return (
                <div
                  key={entry.userId}
                  className={`flex items-center gap-4 p-4 rounded-xl border transition-all duration-200 ${
                    isMe
                      ? 'bg-purple-600/20 border-purple-600 shadow-lg shadow-purple-500/10'
                      : 'bg-gray-800 border-gray-700 hover:border-gray-600'
                  }`}
                >
                  {/* Rank */}
                  <div className="w-8 text-center">
                    {i < 3
                      ? <span className="text-xl">{RANK_MEDALS[i]}</span>
                      : <span className="text-gray-400 font-bold">#{i + 1}</span>
                    }
                  </div>

                  {/* Avatar */}
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm border ${
                    isMe ? 'border-cyan-400 bg-cyan-600/20 text-cyan-300' : 'border-gray-600 bg-gray-700 text-gray-300'
                  }`}>
                    {entry.username[0].toUpperCase()}
                  </div>

                  {/* Name + title */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className={`font-semibold ${isMe ? 'text-cyan-300' : 'text-white'}`}>
                        {entry.username}
                      </span>
                      {isMe && <span className="badge bg-cyan-600/20 text-cyan-300 text-xs">You</span>}
                    </div>
                    <div className="text-xs text-gray-400">
                      Level {entry.level} · {LEVEL_TITLES[Math.min(entry.level, 6)] ?? 'Legend'}
                    </div>
                  </div>

                  {/* Score */}
                  <div className="text-right">
                    <div className="text-yellow-400 font-black text-lg">⭐ {entry.score}</div>
                    <div className="text-xs text-gray-500">
                      {tab === 'weekly' ? 'this week' : 'all time'}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
