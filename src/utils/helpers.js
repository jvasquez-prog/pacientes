export const formatSize = (bytes) => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / 1048576).toFixed(1) + ' MB'
}

export const getFileIcon = (type = '') => {
  if (type.includes('pdf'))                     return '📄'
  if (type.includes('image'))                   return '🖼️'
  if (type.includes('word') || type.includes('document')) return '📝'
  return '📎'
}

export const formatDate = (isoDate) => {
  if (!isoDate) return '—'
  return new Date(isoDate + 'T12:00:00').toLocaleDateString('es-AR', {
    day: '2-digit', month: '2-digit', year: 'numeric'
  })
}

export const sexoLabel = (sexo) =>
  ({ M: 'Masculino', F: 'Femenino', O: 'Otro', N: 'No especificado' })[sexo] || '—'

export function exportToCSV(patients) {
  const headers = ['nombre', 'edad', 'sexo', 'patologia', 'motivo', 'fecha', 'visitas', 'docs']
  const rows = patients.map(p => [
    `"${p.nombre}"`, p.edad, p.sexo,
    `"${p.patologia || ''}"`,
    `"${(p.motivo || '').replace(/"/g, "'")}"`,
    p.fecha || '', p.visitas || 1, (p.files || []).length,
  ])
  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
  Object.assign(document.createElement('a'), {
    href: url,
    download: `Pacientes_MediCore_${new Date().toISOString().slice(0, 10)}.csv`,
  }).click()
  URL.revokeObjectURL(url)
}

export function downloadCSVTemplate() {
  const today = new Date().toISOString().slice(0, 10)
  const tpl = `nombre,edad,sexo,patologia,motivo,fecha,visitas\n"Juan García",45,M,"Hipertensión","Cefalea y mareos",${today},2\n"María Pérez",32,F,"Asma Bronquial","Disnea de esfuerzo",${today},1`
  const url = URL.createObjectURL(new Blob([tpl], { type: 'text/csv;charset=utf-8;' }))
  Object.assign(document.createElement('a'), { href: url, download: 'Plantilla_MediCore.csv' }).click()
  URL.revokeObjectURL(url)
}

export function parseCSV(text) {
  const lines = text.trim().split('\n')
  if (lines.length < 2) return []
  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''))
  return lines.slice(1).map(line => {
    const values = line.match(/(".*?"|[^,]+)/g) || []
    const obj = {}
    headers.forEach((h, i) => { obj[h] = (values[i] || '').replace(/^"|"$/g, '').trim() })
    return { nombre: obj.nombre || '', edad: parseInt(obj.edad) || 0, sexo: obj.sexo || 'N',
             patologia: obj.patologia || '', motivo: obj.motivo || '',
             fecha: obj.fecha || new Date().toISOString().slice(0, 10), visitas: parseInt(obj.visitas) || 1 }
  }).filter(p => p.nombre)
}
