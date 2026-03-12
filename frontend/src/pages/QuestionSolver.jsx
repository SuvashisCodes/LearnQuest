import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { coursesAPI } from '../api/api'
import { useAuth } from '../context/AuthContext'
import ConfettiEffect from '../components/ConfettiEffect'
import ProgressBar from '../components/ProgressBar'
import toast from 'react-hot-toast'
import CodeMirror from '@uiw/react-codemirror'
import { python } from '@codemirror/lang-python'
import { javascript } from '@codemirror/lang-javascript'

export default function QuestionSolver() {
  const { courseId } = useParams()
  const navigate = useNavigate()
  const { user, updateUser } = useAuth()

  const [questions, setQuestions] = useState([])
  const [currentIdx, setCurrentIdx] = useState(0)
  const [answer, setAnswer] = useState('')
  const [selectedOption, setSelectedOption] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)
  const [confetti, setConfetti] = useState(false)
  const [showHints, setShowHints] = useState(false)
  const [pointPopup, setPointPopup] = useState(null)

  useEffect(() => {
    coursesAPI.getQuestions(courseId)
      .then(res => setQuestions(res.data))
      .catch(() => toast.error('Failed to load questions'))
      .finally(() => setLoading(false))
  }, [courseId])

  const currentQ = questions[currentIdx]

  const handleSubmit = useCallback(async () => {
    if (!currentQ) return
    const userAnswer = currentQ.type === 'multiple_choice' ? selectedOption : answer
    if (!userAnswer) { toast.error('Please provide an answer'); return }

    setSubmitting(true)
    setResult(null)
    try {
      const { data } = await coursesAPI.submitAnswer({
        questionId: currentQ.id,
        answer: userAnswer,
        language: 'python',
      })
      setResult(data)
      if (data.isCorrect) {
        setConfetti(true)
        setPointPopup(data.pointsEarned)
        updateUser({ points: data.totalPoints, level: data.level })
        toast.success(`🎉 Correct! +${data.pointsEarned} points`)
        setTimeout(() => setPointPopup(null), 1200)
        setTimeout(() => setConfetti(false), 3000)
      } else {
        toast.error('Not quite right. Try again!')
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Submission failed')
    } finally {
      setSubmitting(false)
    }
  }, [currentQ, answer, selectedOption, updateUser])

  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(i => i + 1)
      setAnswer('')
      setSelectedOption(null)
      setResult(null)
      setShowHints(false)
    } else {
      toast.success('🎊 Course complete! Returning to courses.')
      navigate('/courses')
    }
  }

  const difficultyColors = { easy: 'text-green-400 bg-green-400/10', medium: 'text-yellow-400 bg-yellow-400/10', hard: 'text-red-400 bg-red-400/10' }
  const typeLabel = { multiple_choice: 'Multiple Choice', coding: 'Coding', fill_blank: 'Fill in the Blank', puzzle: 'Puzzle' }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!questions.length) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center text-center px-4">
        <div>
          <div className="text-6xl mb-4">📭</div>
          <h2 className="text-2xl font-bold text-white mb-2">No questions yet</h2>
          <p className="text-gray-400 mb-6">This course doesn't have questions yet.</p>
          <button onClick={() => navigate('/courses')} className="btn-primary">← Back to Courses</button>
        </div>
      </div>
    )
  }

  const hints = currentQ?.hints ?? []
  const options = currentQ?.options ?? []

  return (
    <div className="min-h-screen bg-gray-900 py-8 px-4">
      <ConfettiEffect trigger={confetti} />

      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button onClick={() => navigate('/courses')} className="text-gray-400 hover:text-white text-sm flex items-center gap-1">
            ← Back
          </button>
          <span className="text-gray-400 text-sm">
            {currentIdx + 1} / {questions.length}
          </span>
        </div>

        <ProgressBar value={currentIdx + 1} max={questions.length} color="purple" showPercent={false} />

        {/* Question card */}
        <div className="card mt-6 animate-slide-up">
          <div className="flex items-center gap-3 mb-4">
            <span className={`badge px-3 py-1 text-xs font-semibold rounded-full ${difficultyColors[currentQ.difficulty]}`}>
              {currentQ.difficulty.toUpperCase()}
            </span>
            <span className="badge bg-gray-700 text-gray-300 px-3 py-1 text-xs">
              {typeLabel[currentQ.type]}
            </span>
          </div>

          <h2 className="text-xl font-bold text-white mb-6 leading-relaxed whitespace-pre-wrap">
            {currentQ.questionText}
          </h2>

          {/* Answer area */}
          {currentQ.type === 'multiple_choice' && Array.isArray(options) && (
            <div className="space-y-3">
              {options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => !result && setSelectedOption(opt)}
                  className={`w-full text-left px-4 py-3 rounded-lg border transition-all duration-200 ${
                    selectedOption === opt
                      ? 'border-purple-500 bg-purple-600/20 text-white'
                      : 'border-gray-600 bg-gray-700/50 text-gray-300 hover:border-gray-500'
                  } ${result ? 'cursor-default' : 'cursor-pointer'}`}
                >
                  <span className="font-mono text-purple-400 mr-3">{String.fromCharCode(65 + i)}.</span>
                  {opt}
                </button>
              ))}
            </div>
          )}

          {currentQ.type === 'fill_blank' && (
            <input
              type="text"
              value={answer}
              onChange={e => setAnswer(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !result && handleSubmit()}
              disabled={!!result}
              className="input-field"
              placeholder="Type your answer here..."
            />
          )}

          {currentQ.type === 'coding' && (
            <div className="rounded-xl overflow-hidden border border-gray-600">
              <div className="bg-gray-800 border-b border-gray-600 px-4 py-2 flex items-center justify-between">
                <span className="text-sm text-gray-400">Python</span>
                <button
                  onClick={() => setAnswer('')}
                  className="text-xs text-gray-500 hover:text-gray-300"
                >
                  Clear
                </button>
              </div>
              <CodeMirror
                value={answer}
                height="200px"
                theme="dark"
                extensions={[python()]}
                onChange={setAnswer}
                readOnly={!!result}
                basicSetup={{ lineNumbers: true, foldGutter: false }}
              />
            </div>
          )}

          {/* Result feedback */}
          {result && (
            <div className={`mt-4 p-4 rounded-lg border ${
              result.isCorrect
                ? 'bg-green-900/30 border-green-600 text-green-300'
                : 'bg-red-900/30 border-red-600 text-red-300'
            }`}>
              <div className="flex items-center gap-2 font-semibold mb-1">
                <span>{result.isCorrect ? '✅' : '❌'}</span>
                <span>{result.feedback}</span>
              </div>
              {result.isCorrect && (
                <span className="text-yellow-400 font-bold">+{result.pointsEarned} pts | Total: {result.totalPoints}</span>
              )}
            </div>
          )}

          {/* Point popup */}
          {pointPopup && (
            <div className="fixed top-1/3 left-1/2 -translate-x-1/2 text-2xl font-black text-yellow-400 animate-point-popup pointer-events-none z-50">
              +{pointPopup} ⭐
            </div>
          )}

          {/* Hints */}
          {hints.length > 0 && !result?.isCorrect && (
            <div className="mt-4">
              <button
                onClick={() => setShowHints(!showHints)}
                className="text-sm text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
              >
                💡 {showHints ? 'Hide hints' : 'Show hints'}
              </button>
              {showHints && (
                <div className="mt-2 space-y-2">
                  {hints.map((hint, i) => (
                    <div key={i} className="bg-cyan-900/20 border border-cyan-800 rounded-lg px-4 py-2 text-sm text-cyan-300">
                      💡 {hint}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 mt-6">
            {!result ? (
              <button
                onClick={handleSubmit}
                disabled={submitting || (!selectedOption && !answer)}
                className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {submitting
                  ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Checking...</>
                  : '🚀 Submit Answer'}
              </button>
            ) : (
              <button onClick={handleNext} className="btn-primary flex-1">
                {currentIdx < questions.length - 1 ? 'Next Question →' : '🎊 Finish Course'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
