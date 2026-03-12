import { useEffect, useState } from 'react'
import { rewardsAPI } from '../api/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const CATEGORY_EMOJIS = { Physical: '📦', Digital: '💎' }

export default function RewardsStore() {
  const { user, updateUser } = useAuth()
  const [rewards, setRewards] = useState([])
  const [loading, setLoading] = useState(true)
  const [redeeming, setRedeeming] = useState(null)

  useEffect(() => {
    rewardsAPI.getAll()
      .then(res => setRewards(res.data))
      .catch(() => toast.error('Failed to load rewards'))
      .finally(() => setLoading(false))
  }, [])

  const handleRedeem = async (reward) => {
    if ((user?.points ?? 0) < reward.pointsRequired) {
      toast.error(`Need ${reward.pointsRequired - (user?.points ?? 0)} more points!`)
      return
    }
    if (reward.stock <= 0) {
      toast.error('Out of stock!')
      return
    }
    setRedeeming(reward.id)
    try {
      const { data } = await rewardsAPI.redeem({ rewardId: reward.id })
      updateUser({ points: data.remainingPoints })
      setRewards(prev => prev.map(r =>
        r.id === reward.id ? { ...r, stock: r.stock - 1 } : r
      ))
      toast.success(`🎁 Redeemed: ${reward.name}!`)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Redemption failed')
    } finally {
      setRedeeming(null)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const userPoints = user?.points ?? 0

  return (
    <div className="min-h-screen bg-gray-900 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">🎁 Rewards Store</h1>
            <p className="text-gray-400 mt-1">Spend your hard-earned points on real rewards!</p>
          </div>
          <div className="card flex items-center gap-2 px-4 py-2">
            <span className="text-yellow-400 text-xl">⭐</span>
            <span className="text-2xl font-black text-white">{userPoints}</span>
            <span className="text-gray-400 text-sm">points</span>
          </div>
        </div>

        {/* Rewards grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {rewards.map((reward) => {
            const canAfford = userPoints >= reward.pointsRequired
            const inStock = reward.stock > 0
            const isRedeeming = redeeming === reward.id

            return (
              <div
                key={reward.id}
                className={`card flex flex-col transition-all duration-300 ${
                  canAfford && inStock
                    ? 'hover:border-purple-600 hover:-translate-y-1 hover:shadow-xl hover:shadow-purple-500/10'
                    : 'opacity-75'
                }`}
              >
                {/* Icon */}
                <div className="flex items-center justify-between mb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-600/20 to-cyan-600/20 rounded-xl flex items-center justify-center text-3xl border border-purple-700/30">
                    {CATEGORY_EMOJIS[reward.category] ?? '🎁'}
                  </div>
                  <div className="text-right">
                    <span className={`badge text-xs ${reward.category === 'Digital' ? 'bg-cyan-600/20 text-cyan-300' : 'bg-orange-600/20 text-orange-300'}`}>
                      {reward.category}
                    </span>
                    <p className="text-gray-500 text-xs mt-1">
                      {inStock ? `${reward.stock} left` : '❌ Out of stock'}
                    </p>
                  </div>
                </div>

                <h3 className="text-lg font-bold text-white mb-1">{reward.name}</h3>
                <p className="text-gray-400 text-sm flex-1 leading-relaxed">{reward.description}</p>

                {/* Cost */}
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-700">
                  <div className="flex items-center gap-1">
                    <span className="text-yellow-400">⭐</span>
                    <span className={`text-xl font-black ${canAfford ? 'text-yellow-400' : 'text-gray-500'}`}>
                      {reward.pointsRequired}
                    </span>
                    <span className="text-gray-500 text-sm">pts</span>
                  </div>
                  <button
                    onClick={() => handleRedeem(reward)}
                    disabled={!canAfford || !inStock || !!redeeming}
                    className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all duration-200 flex items-center gap-1 ${
                      canAfford && inStock
                        ? 'bg-purple-600 hover:bg-purple-700 text-white hover:scale-105'
                        : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    {isRedeeming ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : !inStock ? 'Sold Out' : !canAfford ? 'Not Enough' : 'Redeem'}
                  </button>
                </div>

                {/* Progress bar for affordability */}
                {!canAfford && inStock && (
                  <div className="mt-2">
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>{userPoints} pts</span>
                      <span>Need {reward.pointsRequired - userPoints} more</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-1.5">
                      <div
                        className="bg-purple-600 h-1.5 rounded-full"
                        style={{ width: `${Math.min(100, (userPoints / reward.pointsRequired) * 100)}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {rewards.length === 0 && (
          <div className="card text-center py-16">
            <div className="text-5xl mb-4">🏪</div>
            <p className="text-gray-400">No rewards available yet. Check back soon!</p>
          </div>
        )}
      </div>
    </div>
  )
}
