import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  signup: (data) => api.post('/auth/signup', data),
}

export const coursesAPI = {
  getAll: () => api.get('/courses'),
  getQuestions: (courseId) => api.get(`/course/${courseId}/questions`),
  submitAnswer: (data) => api.post('/submit-answer', data),
}

export const rewardsAPI = {
  getAll: () => api.get('/rewards'),
  redeem: (data) => api.post('/redeem-reward', data),
}

export const leaderboardAPI = {
  getGlobal: () => api.get('/leaderboard?type=global'),
  getWeekly: () => api.get('/leaderboard?type=weekly'),
}

export const userAPI = {
  getProfile: () => api.get('/profile'),
  getProgress: () => api.get('/user-progress'),
}

export default api
