import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import Layout from './components/layout/Layout'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import TitansPage from './pages/TitansPage'
import TitanDetailPage from './pages/TitanDetailPage'
import TitanFormPage from './pages/titans/TitanFormPage'
import PilotsPage from './pages/PilotsPage'
import PilotFormPage from './pages/pilots/PilotFormPage'
import PilotDetailPage from './pages/PilotDetailPage'
import WeaponsPage from './pages/WeaponsPage'
import WeaponFormPage from './pages/weapons/WeaponFormPage'
import WeaponDetailPage from './pages/WeaponDetailPage'
import FactionsPage from './pages/FactionsPage'
import FactionDetailPage from './pages/FactionDetailPage'
import FactionFormPage from './pages/factions/FactionFormPage'
import RevisionsPage from './pages/RevisionsPage'
import ProfilePage from './pages/ProfilePage'
import NotFoundPage from './pages/NotFoundPage'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return <>{children}</>
}

function EditorRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const user = useAuthStore((s) => s.user)
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (user?.role === 'viewer') {
    return <Navigate to="/titans" replace />
  }

  return <>{children}</>
}

export default function App() {
  return (
    <Routes>
      {/* Rutas públicas */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Rutas protegidas — con Layout */}
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/titans" replace />} />

        {/* Titans */}
        <Route path="titans" element={<TitansPage />} />
        <Route
          path="titans/new"
          element={
            <EditorRoute>
              <TitanFormPage />
            </EditorRoute>
          }
        />
        <Route path="titans/:slug" element={<TitanDetailPage />} />
        <Route
          path="titans/:slug/edit"
          element={
            <EditorRoute>
              <TitanFormPage />
            </EditorRoute>
          }
        />

        {/* Pilots */}
        <Route path="pilots" element={<PilotsPage />} />
        <Route
          path="pilots/new"
          element={
            <EditorRoute>
              <PilotFormPage />
            </EditorRoute>
          }
        />
        <Route path="pilots/:slug" element={<PilotDetailPage />} />
        <Route
          path="pilots/:slug/edit"
          element={
            <EditorRoute>
              <PilotFormPage />
            </EditorRoute>
          }
        />

        {/* Weapons */}
        <Route path="weapons" element={<WeaponsPage />} />
        <Route
          path="weapons/new"
          element={
            <EditorRoute>
              <WeaponFormPage />
            </EditorRoute>
          }
        />
        <Route path="weapons/:slug" element={<WeaponDetailPage />} />
        <Route
          path="weapons/:slug/edit"
          element={
            <EditorRoute>
              <WeaponFormPage />
            </EditorRoute>
          }
        />

        {/* Factions */}
        <Route path="factions" element={<FactionsPage />} />
        <Route
          path="factions/new"
          element={
            <EditorRoute>
              <FactionFormPage />
            </EditorRoute>
          }
        />
        <Route path="factions/:slug" element={<FactionDetailPage />} />
        <Route
          path="factions/:slug/edit"
          element={
            <EditorRoute>
              <FactionFormPage />
            </EditorRoute>
          }
        />

        {/* Revisions */}
        <Route path="revisions" element={<RevisionsPage />} />

        {/* Profile */}
        <Route path="profile" element={<ProfilePage />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
