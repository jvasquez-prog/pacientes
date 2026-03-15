import { useState } from 'react'
import Header from '../components/Header'
import NavTabs from '../components/NavTabs'
import PatientForm from '../components/PatientForm'
import PatientsTable from '../components/PatientsTable'
import PatientViewer from '../components/PatientViewer'
import StatsTab from '../components/StatsTab'
import IOTab from '../components/IOTab'

export default function DashboardPage() {
  const [tab, setTab]         = useState('patients')
  const [editing, setEditing] = useState(null)

  function handleEdit(patient) {
    setEditing(patient)
    setTab('patients')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div>
      <Header />
      <NavTabs active={tab} onSwitch={setTab} />
      <main style={{ maxWidth: 1600, margin: '0 auto', padding: 32 }}>
        {tab === 'patients' && (
          <>
            <PatientForm editingPatient={editing} onDone={() => setEditing(null)} />
            <PatientsTable onEdit={handleEdit} />
            <PatientViewer />
          </>
        )}
        {tab === 'stats' && <StatsTab />}
        {tab === 'io'    && <IOTab />}
      </main>
    </div>
  )
}
