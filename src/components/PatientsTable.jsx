import { useState } from 'react'
import { usePatients } from '../context/PatientsContext'
import { formatDate, formatSize, getFileIcon } from '../utils/helpers'
import toast from 'react-hot-toast'

export default function PatientsTable({ onEdit }) {
  const { patients, deletePatient } = usePatients()
  const [search, setSearch]             = useState('')
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [filesModal, setFilesModal]       = useState(null)

  const norm = str => (str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  const filtered = patients.filter(p => {
    const q = norm(search)
    return !q || norm(p.nombre).includes(q) || norm(p.patologia).includes(q) || norm(p.motivo).includes(q)
  })

  function handleDeleteConfirm() {
    deletePatient(confirmDelete.id)
    toast.success(`🗑️ "${confirmDelete.nombre}" eliminado`)
    setConfirmDelete(null)
  }

  return (
    <>
      <div className="card">
        <div className="card-header">
          <div className="card-title">
            <div className="card-title-icon" style={{ background: 'rgba(56,178,172,0.12)' }}>🗂️</div>
            Listado de Pacientes <span className="count-badge">{patients.length}</span>
          </div>
        </div>
        <div className="card-body">
          <div className="toolbar">
            <div className="search-wrap">
              <span className="search-icon">🔍</span>
              <input type="text" placeholder="Buscar por nombre, patología o motivo…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>
          {filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">{search ? '🔍' : '👤'}</div>
              <div className="empty-title">{search ? 'Sin resultados' : 'Sin pacientes registrados'}</div>
              <div className="empty-text">{search ? `Sin resultados para "${search}"` : 'Usá el formulario de arriba para registrar el primer paciente.'}</div>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>#</th><th>Nombre</th><th>Edad</th><th>Sexo</th><th>Patología</th><th>Motivo</th><th>Ingreso</th><th>Visitas</th><th>Docs</th><th>Acciones</th></tr></thead>
                <tbody>
                  {filtered.map((p, i) => (
                    <tr key={p.id}>
                      <td style={{ color: 'var(--text-dim)', fontFamily: "'JetBrains Mono',monospace", fontSize: 12 }}>{i + 1}</td>
                      <td className="td-name">{p.nombre}</td>
                      <td style={{ fontFamily: "'JetBrains Mono',monospace" }}>{p.edad}</td>
                      <td><span className={`sexo-badge sexo-${p.sexo}`}>{p.sexo}</span></td>
                      <td><span className="patologia-badge">{p.patologia || '—'}</span></td>
                      <td className="td-motivo" title={p.motivo}>{p.motivo || '—'}</td>
                      <td style={{ color: 'var(--text-muted)', fontSize: 12, fontFamily: "'JetBrains Mono',monospace" }}>{formatDate(p.fecha)}</td>
                      <td style={{ textAlign: 'center', fontFamily: "'JetBrains Mono',monospace" }}>{p.visitas || 1}</td>
                      <td>{(p.files || []).length > 0 ? <span className="file-indicator" onClick={() => setFilesModal(p)} title="Ver archivos">📎 {p.files.length}</span> : <span style={{ color: 'var(--text-dim)', fontSize: 12 }}>—</span>}</td>
                      <td><div className="actions-cell"><button className="btn btn-ghost btn-sm" onClick={() => onEdit(p)}>✏️ Editar</button><button className="btn btn-danger btn-sm" onClick={() => setConfirmDelete(p)}>🗑️</button></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {confirmDelete && (
        <div className="modal-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><div className="modal-title">⚠️ Confirmar Eliminación</div><button className="modal-close" onClick={() => setConfirmDelete(null)}>×</button></div>
            <div className="modal-body"><p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.7 }}>¿Eliminar a <strong style={{ color: 'var(--text)' }}>{confirmDelete.nombre}</strong>? Esta acción no se puede deshacer.</p></div>
            <div className="modal-footer"><button className="btn btn-ghost" onClick={() => setConfirmDelete(null)}>Cancelar</button><button className="btn btn-danger" onClick={handleDeleteConfirm}>🗑️ Eliminar</button></div>
          </div>
        </div>
      )}

      {filesModal && (
        <div className="modal-overlay" onClick={() => setFilesModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header"><div className="modal-title">📎 Documentos de {filesModal.nombre}</div><button className="modal-close" onClick={() => setFilesModal(null)}>×</button></div>
            <div className="modal-body">
              <ul className="files-modal-list">
                {(filesModal.files || []).map((f, i) => (
                  <li key={i} className="files-modal-item">
                    <div className="file-type-icon">{getFileIcon(f.type)}</div>
                    <div className="file-meta"><div className="file-name">{f.name}</div><div className="file-size">{formatSize(f.size)}</div></div>
                    {f.dataURL && <a href={f.dataURL} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">👁️ Ver</a>}
                  </li>
                ))}
              </ul>
            </div>
            <div className="modal-footer"><button className="btn btn-ghost" onClick={() => setFilesModal(null)}>Cerrar</button></div>
          </div>
        </div>
      )}
    </>
  )
}
