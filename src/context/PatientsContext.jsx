import { createContext, useContext, useState, useEffect } from 'react'

const PatientsContext = createContext(null)
const STORAGE_KEY = 'medicore_patients_v2'

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
}

function seedPatients() {
  const today = new Date()
  const d = (offset) => {
    const dt = new Date(today)
    dt.setDate(dt.getDate() - offset)
    return dt.toISOString().slice(0, 10)
  }
  return [
    { id: uid(), nombre: 'María Elena Rodríguez', edad: 58, sexo: 'F', patologia: 'Hipertensión Arterial',    motivo: 'Cefalea persistente, tensión arterial elevada (160/100 mmHg). Mareos y visión borrosa.',        fecha: d(12), visitas: 4,  files: [{ name: 'Electrocardiograma.pdf', size: 245000, type: 'application/pdf', dataURL: null }] },
    { id: uid(), nombre: 'Carlos Andrés Pérez',   edad: 34, sexo: 'M', patologia: 'Diabetes Mellitus Tipo 2', motivo: 'Control rutinario. Glucemia en ayunas 240 mg/dL. Pérdida de peso 5 kg en un mes.',             fecha: d(5),  visitas: 7,  files: [] },
    { id: uid(), nombre: 'Ana Lucía Mendoza',      edad: 27, sexo: 'F', patologia: 'Asma Bronquial',           motivo: 'Crisis asmática leve-moderada. Disnea de esfuerzo, sibilancias y tos nocturna.',              fecha: d(2),  visitas: 2,  files: [] },
    { id: uid(), nombre: 'Roberto Javier Santos',  edad: 62, sexo: 'M', patologia: 'Hipertensión Arterial',    motivo: 'Seguimiento post-hospitalización por evento coronario.',                                        fecha: d(20), visitas: 9,  files: [] },
    { id: uid(), nombre: 'Sofía Valentina Torres', edad: 45, sexo: 'F', patologia: 'Hipotiroidismo',            motivo: 'Fatiga crónica, aumento de peso 8 kg en 6 meses, intolerancia al frío.',                     fecha: d(8),  visitas: 3,  files: [] },
    { id: uid(), nombre: 'Diego Martín Álvarez',   edad: 41, sexo: 'M', patologia: 'Diabetes Mellitus Tipo 2', motivo: 'Descompensación glucémica. Neuropatía diabética incipiente en miembros inferiores.',           fecha: d(15), visitas: 12, files: [] },
    { id: uid(), nombre: 'Laura Patricia Gómez',   edad: 16, sexo: 'F', patologia: 'Asma Bronquial',           motivo: 'Primera consulta. Diagnóstico de asma alérgica luego de espirometría.',                       fecha: d(3),  visitas: 1,  files: [] },
    { id: uid(), nombre: 'Fernando Luis Castillo', edad: 70, sexo: 'M', patologia: 'Cardiopatía Isquémica',    motivo: 'Angina estable de esfuerzo. Control cardiológico mensual.',                                    fecha: d(25), visitas: 15, files: [] },
  ]
}

export function PatientsProvider({ children }) {
  const [patients, setPatients] = useState([])

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      const parsed = raw ? JSON.parse(raw) : null
      if (parsed && parsed.length > 0) { setPatients(parsed) }
      else { const s = seedPatients(); setPatients(s); localStorage.setItem(STORAGE_KEY, JSON.stringify(s)) }
    } catch { const s = seedPatients(); setPatients(s) }
  }, [])

  function persist(list) {
    setPatients(list)
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)) }
    catch { console.warn('localStorage lleno') }
  }

  const addPatient     = (data)     => { const p = { ...data, id: uid() }; persist([...patients, p]); return p }
  const updatePatient  = (id, data) => persist(patients.map(p => p.id === id ? { ...p, ...data } : p))
  const deletePatient  = (id)       => persist(patients.filter(p => p.id !== id))
  const importPatients = (list)     => { const mapped = list.map(p => ({ ...p, id: uid(), files: [] })); persist([...patients, ...mapped]); return mapped.length }

  return (
    <PatientsContext.Provider value={{ patients, addPatient, updatePatient, deletePatient, importPatients }}>
      {children}
    </PatientsContext.Provider>
  )
}

export function usePatients() {
  return useContext(PatientsContext)
}
