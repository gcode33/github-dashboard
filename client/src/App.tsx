import { useQuery } from '@tanstack/react-query'
import { Routes, Route, Navigate } from 'react-router-dom'
import { api } from './lib/api'
import type { User } from './types'
import DashboardLayout from './pages/DashboardLayout'
import DashboardPage from './pages/Dashboard'
import FocusPage from './pages/FocusPage'
import TeamPage from './pages/TeamPage'
import SharedPage from './pages/SharedPage'
import Login from './pages/Login'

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
      <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
      <Route path="/shared/:token" element={<SharedPage />} />
      <Route element={user ? <DashboardLayout user={user} /> : <Navigate to="/login" />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/focus" element={<FocusPage />} />
        <Route path="/team" element={<TeamPage />} />
      </Route>
      <Route path="*" element={<Navigate to={user ? "/" : "/login"} />} />
    </Routes>
  )
}

export default App
