const TABS = [
  { id: 'patients', label: '👤 Gestión de Pacientes' },
  { id: 'stats',    label: '📊 Estadísticas & Análisis' },
  { id: 'io',       label: '🔄 Importar / Exportar' },
]

export default function NavTabs({ active, onSwitch }) {
  return (
    <nav style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '0 32px', display: 'flex', gap: 4, position: 'sticky', top: 72, zIndex: 99, overflowX: 'auto', WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}>
      {TABS.map(tab => (
        <button key={tab.id} className={`nav-tab${active === tab.id ? ' active' : ''}`} onClick={() => onSwitch(tab.id)}>
          {tab.label}
        </button>
      ))}
    </nav>
  )
}
