import { useQuery } from '@tanstack/react-query'
import { Routes, Route, Navigate } from 'react-router-dom'
import { api } from './lib/api'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'

interface User {
  id: string
  githubId: string
  username: string
  avatarUrl: string
  createdAt: string
}

function App() {
  const { data: user, isLoading } = useQuery<User>({
    queryKey: ['me'],
    queryFn: () => api.get('/auth/me').then(r => r.data),
    retry: false
  })

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-gray-400 text-sm">Loading...</div>
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/dashboard" element={user ? <Dashboard user={user} /> : <Navigate to="/login" />} />
      <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
    </Routes>
  )
}

export default App