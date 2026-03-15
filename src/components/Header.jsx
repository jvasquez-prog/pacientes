import { useAuth } from '../context/AuthContext'
import { usePatients } from '../context/PatientsContext'

export default function Header() {
  const { user, logout } = useAuth()
  const { patients } = usePatients()

  return (
    <header style={S.header}>
      <div style={S.logo}>
        <div style={S.logoIcon}>🏥</div>
        <div>
          <div style={S.logoText}>MediCore EHR</div>
          <div style={S.logoSub}>Historia Clínica Electrónica</div>
        </div>
      </div>
      <div style={S.actions}>
        <div style={S.stat}>
          <div style={S.statNum}>{patients.length}</div>
          <div style={S.statLabel}>Pacientes</div>
        </div>
        <div className="badge-live"><div className="dot-live" />EN LÍNEA</div>
        {user && (
          <div style={S.userWrap}>
            <div style={S.userAvatar}>{user.name.charAt(0)}</div>
            <div style={S.userInfo}>
              <div style={S.userName}>{user.name}</div>
              <div style={S.userRole}>{user.role}</div>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={logout} title="Cerrar sesión" style={{ marginLeft: 4 }}>🚪</button>
          </div>
        )}
      </div>
    </header>
  )
}

const S = {
  header:   { background: 'linear-gradient(135deg,#0d1526 0%,#0a1628 50%,#0d1a30 100%)', borderBottom: '1px solid var(--border)', padding: '0 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 72, position: 'sticky', top: 0, zIndex: 100, backdropFilter: 'blur(20px)' },
  logo:     { display: 'flex', alignItems: 'center', gap: 12 },
  logoIcon: { width: 40, height: 40, background: 'linear-gradient(135deg,var(--accent),var(--teal))', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, boxShadow: '0 0 20px rgba(59,158,255,0.3)' },
  logoText: { fontFamily: "'DM Serif Display',serif", fontSize: 22, color: 'var(--text)', letterSpacing: '-0.5px' },
  logoSub:  { fontSize: 11, color: 'var(--text-muted)', fontWeight: 300, letterSpacing: 2, textTransform: 'uppercase' },
  actions:  { display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' },
  stat:     { textAlign: 'right' },
  statNum:  { fontFamily: "'JetBrains Mono',monospace", fontSize: 20, fontWeight: 500, color: 'var(--accent)', lineHeight: 1 },
  statLabel:{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1 },
  userWrap: { display: 'flex', alignItems: 'center', gap: 10 },
  userAvatar:{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(59,158,255,0.15)', color: 'var(--accent)', border: '1px solid rgba(59,158,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14 },
  userInfo: { display: 'flex', flexDirection: 'column' },
  userName: { fontSize: 13, fontWeight: 600, color: 'var(--text)' },
  userRole: { fontSize: 11, color: 'var(--text-muted)' },
}
