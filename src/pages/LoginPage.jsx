import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { login } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)
  const [showPass, setShowPass] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!username || !password) { setError('Completá todos los campos'); return }
    setLoading(true)
    await new Promise(r => setTimeout(r, 600))
    const result = login(username, password)
    if (!result.ok) setError(result.error)
    setLoading(false)
  }

  return (
    <div style={S.page}>
      <div style={S.blob1} /><div style={S.blob2} />
      <div style={S.card}>
        <div style={S.logoWrap}>
          <div style={S.logoIcon}>🏥</div>
          <div>
            <div style={S.logoText}>MediCore EHR</div>
            <div style={S.logoSub}>Historia Clínica Electrónica</div>
          </div>
        </div>
        <div style={S.divider} />
        <h2 style={S.title}>Iniciar Sesión</h2>
        <p style={S.subtitle}>Accedé al sistema con tus credenciales</p>
        <form onSubmit={handleSubmit} style={S.form}>
          <div className="form-group">
            <label>Usuario</label>
            <input type="text" placeholder="Ej. admin" value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" autoFocus />
          </div>
          <div className="form-group" style={{ marginTop: 16 }}>
            <label>Contraseña</label>
            <div style={{ position: 'relative' }}>
              <input type={showPass ? 'text' : 'password'} placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" style={{ paddingRight: 44 }} />
              <button type="button" onClick={() => setShowPass(v => !v)} style={S.eyeBtn} tabIndex={-1}>{showPass ? '🙈' : '👁️'}</button>
            </div>
          </div>
          {error && <div style={S.errorBox}>⚠️ {error}</div>}
          <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%', marginTop: 24, justifyContent: 'center', fontSize: 15, padding: '13px 20px' }}>
            {loading ? '⏳ Verificando...' : '🔐 Ingresar al Sistema'}
          </button>
        </form>
        <div style={S.hint}>
          <div style={S.hintTitle}>Credenciales de demo</div>
          <div style={S.hintRow}><span style={S.hintKey}>Usuario:</span> <code style={S.code}>admin</code></div>
          <div style={S.hintRow}><span style={S.hintKey}>Contraseña:</span> <code style={S.code}>medicore2024</code></div>
        </div>
      </div>
      <p style={S.footer}>MediCore EHR v1.0 · Uso interno médico</p>
    </div>
  )
}

const S = {
  page:     { minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 20, position: 'relative', overflow: 'hidden' },
  blob1:    { position: 'fixed', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(59,158,255,0.08) 0%, transparent 70%)', top: '-150px', right: '-100px', pointerEvents: 'none' },
  blob2:    { position: 'fixed', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(56,178,172,0.06) 0%, transparent 70%)', bottom: '-100px', left: '-80px', pointerEvents: 'none' },
  card:     { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '40px 36px', width: '100%', maxWidth: 420, boxShadow: 'var(--shadow-lg)', animation: 'loginSlideUp 0.4s ease', position: 'relative', zIndex: 1 },
  logoWrap: { display: 'flex', alignItems: 'center', gap: 14, justifyContent: 'center' },
  logoIcon: { width: 48, height: 48, background: 'linear-gradient(135deg, var(--accent), var(--teal))', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, boxShadow: '0 0 20px rgba(59,158,255,0.3)' },
  logoText: { fontFamily: "'DM Serif Display', serif", fontSize: 22, color: 'var(--text)' },
  logoSub:  { fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 2, fontWeight: 300 },
  divider:  { height: 1, background: 'var(--border)', margin: '28px 0 24px' },
  title:    { fontFamily: "'DM Serif Display', serif", fontSize: 24, color: 'var(--text)', marginBottom: 6, textAlign: 'center' },
  subtitle: { fontSize: 13, color: 'var(--text-muted)', textAlign: 'center', marginBottom: 28 },
  form:     { display: 'flex', flexDirection: 'column' },
  eyeBtn:   { position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, color: 'var(--text-muted)', padding: 0, lineHeight: 1 },
  errorBox: { marginTop: 14, padding: '10px 14px', background: 'rgba(252,129,129,0.08)', border: '1px solid rgba(252,129,129,0.25)', borderRadius: 'var(--radius-sm)', fontSize: 13, color: 'var(--danger)' },
  hint:     { marginTop: 28, padding: '14px 16px', background: 'rgba(59,158,255,0.06)', border: '1px solid rgba(59,158,255,0.15)', borderRadius: 'var(--radius-sm)' },
  hintTitle:{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 },
  hintRow:  { display: 'flex', gap: 8, fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 },
  hintKey:  { color: 'var(--text-dim)' },
  code:     { fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: 'var(--accent2)', background: 'rgba(59,158,255,0.1)', padding: '1px 6px', borderRadius: 4 },
  footer:   { marginTop: 24, fontSize: 12, color: 'var(--text-dim)', textAlign: 'center', position: 'relative', zIndex: 1 },
}
