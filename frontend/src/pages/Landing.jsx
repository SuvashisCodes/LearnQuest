import { Link } from 'react-router-dom'
import { useEffect, useRef } from 'react'

const features = [
  { icon: '🎯', title: 'Interactive Challenges', desc: 'Solve coding puzzles, fill-in-the-blanks, multiple choice, and real code exercises.' },
  { icon: '⭐', title: 'Earn Points & Level Up', desc: 'Every correct answer earns points. Harder questions = bigger rewards. Watch your rank soar!' },
  { icon: '🏆', title: 'Global Leaderboard', desc: 'Compete with learners worldwide. Daily and weekly rankings keep things exciting.' },
  { icon: '🎁', title: 'Real Rewards Store', desc: 'Redeem your points for stickers, notebooks, t-shirts, coupons, and exclusive digital badges.' },
  { icon: '🔥', title: 'Streak System', desc: 'Stay consistent. Daily streaks multiply your engagement and unlock special achievements.' },
  { icon: '🤖', title: 'AI Learning Engine', desc: 'Smart difficulty adaptation and instant code evaluation powered by our Python AI engine.' },
]

export default function Landing() {
  const titleRef = useRef(null)

  useEffect(() => {
    const text = 'CodeQuest'
    let i = 0
    const el = titleRef.current
    if (!el) return
    el.textContent = ''
    const interval = setInterval(() => {
      if (i < text.length) {
        el.textContent += text[i]
        i++
      } else {
        clearInterval(interval)
      }
    }, 120)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-screen bg-gray-900 overflow-hidden">
      {/* Animated background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 left-10 w-64 h-64 bg-purple-600/10 rounded-full blur-3xl animate-float" />
        <div className="absolute top-40 right-10 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '1.5s' }} />
        <div className="absolute bottom-20 left-1/3 w-80 h-80 bg-purple-800/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '0.7s' }} />
      </div>

      {/* Hero section */}
      <header className="relative z-10">
        <nav className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
          <span className="text-xl font-black gradient-text">⚡ CodeQuest</span>
          <div className="flex gap-3">
            <Link to="/login" className="btn-secondary text-sm">Login</Link>
            <Link to="/signup" className="btn-primary text-sm">Sign Up Free</Link>
          </div>
        </nav>

        <div className="flex flex-col items-center justify-center text-center px-4 pt-16 pb-24 max-w-5xl mx-auto">
          <div className="badge bg-purple-600/20 text-purple-300 border border-purple-600/40 mb-6 px-4 py-1.5 text-sm">
            🚀 The Future of Learning is Here
          </div>
          <h1 className="text-5xl md:text-7xl font-black mb-4 leading-tight">
            <span ref={titleRef} className="gradient-text" />
            <span className="block text-white mt-2">Learn. Code. Earn.</span>
          </h1>
          <p className="text-gray-400 text-lg md:text-xl max-w-2xl mt-4 mb-10 leading-relaxed">
            Master programming through gamified challenges. Earn points, unlock real rewards,
            and compete with learners worldwide. Start your coding adventure today!
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Link to="/signup" className="btn-primary text-lg px-8 py-3 animate-pulse-glow">
              🎮 Start Playing Free
            </Link>
            <Link to="/login" className="btn-secondary text-lg px-8 py-3">
              Already a member? Login
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 mt-16 w-full max-w-md">
            {[['10+', 'Courses'], ['50+', 'Challenges'], ['∞', 'Fun']].map(([num, label]) => (
              <div key={label} className="text-center">
                <div className="text-3xl font-black gradient-text">{num}</div>
                <div className="text-gray-400 text-sm">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* Features section */}
      <section className="relative z-10 py-20 bg-gray-800/50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">
            Why <span className="gradient-text">CodeQuest?</span>
          </h2>
          <p className="text-gray-400 text-center mb-12 max-w-xl mx-auto">
            We combine game mechanics with real learning to keep you hooked and growing.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <div key={f.title} className="card hover:border-purple-600 transition-all duration-300 hover:-translate-y-1 hover:shadow-purple-500/10 hover:shadow-2xl">
                <div className="text-4xl mb-4">{f.icon}</div>
                <h3 className="text-lg font-bold mb-2 text-white">{f.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 py-24 text-center px-4">
        <h2 className="text-4xl font-black mb-6">
          Ready to <span className="gradient-text">Level Up?</span>
        </h2>
        <p className="text-gray-400 mb-8 text-lg max-w-md mx-auto">
          Join thousands of developers who learn, earn, and have fun on CodeQuest.
        </p>
        <Link to="/signup" className="btn-primary text-lg px-10 py-4 inline-block">
          🚀 Create Free Account
        </Link>
      </section>

      <footer className="relative z-10 border-t border-gray-700 py-6 text-center text-gray-500 text-sm">
        © 2024 CodeQuest. Built with ❤️ for developers.
      </footer>
    </div>
  )
}
