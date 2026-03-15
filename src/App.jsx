import { AuthProvider, useAuth } from './context/AuthContext'
import { PatientsProvider } from './context/PatientsContext'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import { Toaster } from 'react-hot-toast'

function AppInner() {
  const { user, loading } = useAuth()
  if (loading) return null
  return user ? <DashboardPage /> : <LoginPage />
}

export default function App() {
  return (
    <AuthProvider>
      <PatientsProvider>
        <AppInner />
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#111827',
              color: '#e2e8f0',
              border: '1px solid rgba(99,179,237,0.2)',
              fontFamily: "'DM Sans', sans-serif",
              fontSize: 13,
            },
          }}
        />
      </PatientsProvider>
    </AuthProvider>
  )
}
