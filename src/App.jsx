import { Routes, Route } from 'react-router-dom'
import LandingPage from './pages/Landing.jsx'
import DashboardLayout from './layouts/DashboardLayout.jsx'
import DashboardPage from './pages/Dashboard.jsx'
import PracticePage from './pages/Practice.jsx'
import AssessmentsPage from './pages/Assessments.jsx'
import ResourcesPage from './pages/Resources.jsx'
import ProfilePage from './pages/Profile.jsx'
import TestChecklistPage from './pages/TestChecklist.jsx'
import ShipGatePage from './pages/ShipGate.jsx'
import ProofPage from './pages/Proof.jsx'

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/prp/07-test" element={<TestChecklistPage />} />
      <Route path="/prp/08-ship" element={<ShipGatePage />} />
      <Route path="/prp/proof" element={<ProofPage />} />
      <Route path="/app" element={<DashboardLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="practice" element={<PracticePage />} />
        <Route path="assessments" element={<AssessmentsPage />} />
        <Route path="resources" element={<ResourcesPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>
    </Routes>
  )
}

export default App
