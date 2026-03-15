import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

const DEMO_USERS = [
  { username: 'admin', password: 'medicore2024', name: 'Dr. Administrador', role: 'Médico Jefe' },
  { username: 'demo',  password: 'demo1234',     name: 'Dr. Demo',          role: 'Médico Clínico' },
]

const AUTH_KEY = 'medicore_auth'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    try {
      const stored = localStorage.getItem(AUTH_KEY)
      if (stored) setUser(JSON.parse(stored))
    } catch { /* noop */ }
    setLoading(false)
  }, [])

  function login(username, password) {
    const found = DEMO_USERS.find(
      u => u.username === username.trim() && u.password === password
    )
    if (!found) return { ok: false, error: 'Usuario o contraseña incorrectos' }
    const { password: _, ...safeUser } = found
    setUser(safeUser)
    localStorage.setItem(AUTH_KEY, JSON.stringify(safeUser))
    return { ok: true }
  }

  function logout() {
    setUser(null)
    localStorage.removeItem(AUTH_KEY)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
