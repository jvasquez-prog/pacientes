import { useRef, useState } from 'react'
import { usePatients } from '../context/PatientsContext'
import { exportToCSV, downloadCSVTemplate, parseCSV } from '../utils/helpers'
import toast from 'react-hot-toast'

export default function IOTab() {
  const { patients, importPatients } = usePatients()
  const fileRef = useRef()
  const [result, setResult] = useState(null)

  function handleExport() {
    if (!patients.length) { toast.error('No hay pacientes para exportar'); return }
    exportToCSV(patients)
    toast.success(`✅ ${patients.length} pacientes exportados`)
  }

  function handleImport(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const parsed = parseCSV(ev.target.result)
        if (!parsed.length) { setResult({ ok: false, msg: 'No se encontraron filas válidas.' }); return }
        const count = importPatients(parsed)
        setResult({ ok: true, msg: `${count} pacientes importados correctamente.` })
        toast.success(`✅ ${count} pacientes importados`)
      } catch { setResult({ ok: false, msg: 'Error al procesar el archivo CSV.' }) }
    }
    reader.readAsText(file, 'utf-8')
    e.target.value = ''
  }

  return (
    <div className="card section-gap" style={{ animation: 'fadeIn 0.3s ease' }}>
      <div className="card-header">
        <div className="card-title"><div className="card-title-icon" style={{ background: 'rgba(246,173,85,0.12)' }}>🔄</div>Importar / Exportar Datos</div>
      </div>
      <div className="card-body">
        <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 24, lineHeight: 1.7 }}>Importá pacientes desde un <strong style={{ color: 'var(--text)' }}>CSV</strong> o exportá todos los datos del sistema.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 20 }}>
          <div className="card" style={{ borderColor: 'rgba(104,211,145,0.2)' }}>
            <div className="card-header" style={{ background: 'rgba(104,211,145,0.04)' }}><div className="card-title" style={{ fontSize: 15 }}>⬆️ Importar desde CSV</div></div>
            <div className="card-body">
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16, lineHeight: 1.6 }}>Columnas esperadas: <code style={{ background: 'var(--surface2)', padding: '2px 6px', borderRadius: 4, fontSize: 12 }}>nombre, edad, sexo, patologia, motivo, fecha, visitas</code></p>
              <input ref={fileRef} type="file" accept=".csv" onChange={handleImport} style={{ display: 'none' }} />
              <button className="btn btn-success" onClick={() => fileRef.current?.click()}>📂 Seleccionar archivo CSV</button>
              {result && <div style={{ marginTop: 14, fontSize: 13, padding: '10px 14px', borderRadius: 'var(--radius-sm)', background: result.ok ? 'rgba(104,211,145,0.08)' : 'rgba(252,129,129,0.08)', border: `1px solid ${result.ok ? 'rgba(104,211,145,0.25)' : 'rgba(252,129,129,0.25)'}`, color: result.ok ? 'var(--success)' : 'var(--danger)' }}>{result.ok ? '✅' : '❌'} {result.msg}</div>}
            </div>
          </div>
          <div className="card" style={{ borderColor: 'rgba(59,158,255,0.2)' }}>
            <div className="card-header" style={{ background: 'rgba(59,158,255,0.04)' }}><div className="card-title" style={{ fontSize: 15 }}>⬇️ Exportar a CSV</div></div>
            <div className="card-body">
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16, lineHeight: 1.6 }}>Descargá un CSV con todos los pacientes registrados. Los archivos adjuntos se representan por su cantidad.</p>
              <button className="btn btn-primary" onClick={handleExport}>💾 Descargar Pacientes.csv</button>
              <p style={{ marginTop: 14, fontSize: 12, color: 'var(--text-dim)' }}>{patients.length} paciente{patients.length !== 1 ? 's' : ''} en el sistema</p>
            </div>
          </div>
        </div>
        <div className="divider" />
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>¿No tenés un CSV? Descargá la plantilla de ejemplo:</span>
          <button className="btn btn-ghost btn-sm" onClick={downloadCSVTemplate}>📄 Descargar Plantilla CSV</button>
        </div>
      </div>
    </div>
  )
}
