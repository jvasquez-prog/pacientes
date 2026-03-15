import { useState, useEffect, useRef } from 'react'
import { usePatients } from '../context/PatientsContext'
import { getFileIcon } from '../utils/helpers'
import toast from 'react-hot-toast'

const EMPTY = { nombre: '', edad: '', sexo: 'M', patologia: '', motivo: '', fecha: new Date().toISOString().slice(0, 10), visitas: '1' }

export default function PatientForm({ editingPatient, onDone }) {
  const { addPatient, updatePatient } = usePatients()
  const [form, setForm]               = useState(EMPTY)
  const [pendingFiles, setPendingFiles] = useState([])
  const fileRef = useRef()

  useEffect(() => {
    if (editingPatient) {
      setForm({ nombre: editingPatient.nombre || '', edad: String(editingPatient.edad || ''), sexo: editingPatient.sexo || 'M', patologia: editingPatient.patologia || '', motivo: editingPatient.motivo || '', fecha: editingPatient.fecha || new Date().toISOString().slice(0, 10), visitas: String(editingPatient.visitas || 1) })
      setPendingFiles(editingPatient.files || [])
    } else { setForm(EMPTY); setPendingFiles([]) }
  }, [editingPatient])

  const set = (field, value) => setForm(prev => ({ ...prev, [field]: value }))

  function handleFileSelect(e) {
    Array.from(e.target.files).forEach(file => {
      const reader = new FileReader()
      reader.onload = (ev) => setPendingFiles(prev => [...prev, { name: file.name, size: file.size, type: file.type, dataURL: ev.target.result }])
      reader.readAsDataURL(file)
    })
    e.target.value = ''
  }

  function handleSave() {
    if (!form.nombre.trim())                   { toast.error('El nombre es obligatorio'); return }
    if (!form.edad || isNaN(parseInt(form.edad))) { toast.error('Ingresá una edad válida'); return }
    const data = { nombre: form.nombre.trim(), edad: parseInt(form.edad), sexo: form.sexo, patologia: form.patologia.trim(), motivo: form.motivo.trim(), fecha: form.fecha, visitas: parseInt(form.visitas) || 1, files: pendingFiles }
    if (editingPatient) { updatePatient(editingPatient.id, data); toast.success(`✅ "${data.nombre}" actualizado`) }
    else                { addPatient(data);                        toast.success(`✅ "${data.nombre}" registrado`) }
    onDone()
  }

  return (
    <div className="card section-gap">
      <div className="card-header">
        <div className="card-title">
          <div className="card-title-icon" style={{ background: 'rgba(59,158,255,0.12)' }}>📋</div>
          <span>{editingPatient ? 'Editar Paciente' : 'Registrar Nuevo Paciente'}</span>
        </div>
        {editingPatient && <div className="tag-editing">✏️ Modo edición</div>}
      </div>
      <div className="card-body">
        <div className="form-grid">
          <div className="form-group"><label>Nombre Completo <span className="req">*</span></label><input type="text" placeholder="Ej. Juan García" value={form.nombre} onChange={e => set('nombre', e.target.value)} /></div>
          <div className="form-group"><label>Edad <span className="req">*</span></label><input type="number" min="0" max="130" placeholder="45" value={form.edad} onChange={e => set('edad', e.target.value)} /></div>
          <div className="form-group"><label>Sexo</label><select value={form.sexo} onChange={e => set('sexo', e.target.value)}><option value="M">Masculino</option><option value="F">Femenino</option><option value="O">Otro</option><option value="N">No Especificado</option></select></div>
          <div className="form-group"><label>Patología / Diagnóstico</label><input type="text" placeholder="Ej. Hipertensión arterial" value={form.patologia} onChange={e => set('patologia', e.target.value)} /></div>
          <div className="form-group"><label>Fecha de Ingreso</label><input type="date" value={form.fecha} onChange={e => set('fecha', e.target.value)} /></div>
          <div className="form-group"><label>N° de Visitas</label><input type="number" min="1" placeholder="1" value={form.visitas} onChange={e => set('visitas', e.target.value)} /></div>
          <div className="form-group full"><label>Motivo de Consulta</label><textarea placeholder="Describa el motivo de consulta…" value={form.motivo} onChange={e => set('motivo', e.target.value)} /></div>
          <div className="form-group full">
            <label>Documentos Adjuntos</label>
            <div className="file-upload-area" onClick={() => fileRef.current?.click()} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); Array.from(e.dataTransfer.files).forEach(file => { const r = new FileReader(); r.onload = ev => setPendingFiles(p => [...p, { name: file.name, size: file.size, type: file.type, dataURL: ev.target.result }]); r.readAsDataURL(file) }) }}>
              <input ref={fileRef} type="file" multiple accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" onChange={handleFileSelect} style={{ display: 'none' }} />
              <div className="file-upload-icon">📎</div>
              <div className="file-upload-text"><strong>Clic para seleccionar</strong> o arrastrar archivos aquí<br /><span style={{ fontSize: 11, color: 'var(--text-dim)' }}>PDF, DOC, DOCX, JPG, PNG</span></div>
            </div>
            {pendingFiles.length > 0 && (
              <div className="file-list">
                {pendingFiles.map((f, i) => (
                  <div key={i} className="file-chip">
                    <span>{getFileIcon(f.type)}</span><span title={f.name}>{f.name}</span>
                    <button className="remove-file" onClick={() => setPendingFiles(p => p.filter((_, j) => j !== i))}>×</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="divider" />
        <div className="form-actions">
          <button className="btn btn-primary" onClick={handleSave}>💾 {editingPatient ? 'Actualizar' : 'Guardar Paciente'}</button>
          {editingPatient && <button className="btn btn-ghost" onClick={onDone}>✕ Cancelar</button>}
        </div>
      </div>
    </div>
  )
}
