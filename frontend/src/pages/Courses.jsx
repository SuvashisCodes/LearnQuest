import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { coursesAPI } from '../api/api'
import toast from 'react-hot-toast'

const COURSE_EMOJIS = ['🐍', '🌐', '⚙️', '🔧', '🎯', '💡']

export default function Courses() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    coursesAPI.getAll()
      .then(res => setCourses(res.data))
      .catch(() => toast.error('Failed to load courses'))
      .finally(() => setLoading(false))
  }, [])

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
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">📚 All Courses</h1>
          <p className="text-gray-400 mt-1">Choose a course and start earning points!</p>
        </div>

        {courses.length === 0 ? (
          <div className="card text-center py-16">
            <div className="text-5xl mb-4">📭</div>
            <p className="text-gray-400">No courses available yet. Check back soon!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course, i) => (
              <div
                key={course.id}
                className="card hover:border-purple-600 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-purple-500/10 flex flex-col"
              >
                <div className="text-5xl mb-4">{COURSE_EMOJIS[i % COURSE_EMOJIS.length]}</div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="badge bg-purple-600/20 text-purple-300">{course.category}</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{course.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed flex-1">{course.description}</p>

                <div className="mt-6 flex gap-3">
                  <Link
                    to={`/course/${course.id}/solve`}
                    className="btn-primary flex-1 text-center text-sm"
                  >
                    🎮 Start
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
