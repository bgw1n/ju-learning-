import type { ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { currentRole } from './lib/storage'
import { homePath } from './lib/nav'
import { Login } from './pages/Login'
import { JuliannaHome } from './pages/JuliannaHome'
import { DorianHome } from './pages/DorianHome'
import { FamilyHome } from './pages/FamilyHome'
import { ParentHome } from './pages/ParentHome'
import { LessonPlay } from './pages/LessonPlay'
import { DorianPlay, JuliannaPlay } from './pages/PlayRoute'
import { AlbumPage, MilestonesPage, ShopPage, WorldsPage } from './pages/ShopAlbum'
import type { Role } from './config'

function Guard({ allow, children }: { allow: Role[]; children: ReactNode }) {
  const role = currentRole()
  if (!role) return <Navigate to="/" replace />
  if (role !== 'parent' && !allow.includes(role)) return <Navigate to={homePath(role)} replace />
  return <>{children}</>
}

function HomeRedirect() {
  const role = currentRole()
  if (role) return <Navigate to={homePath(role)} replace />
  return <Login />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/julianna" element={<Guard allow={['julianna']}><JuliannaHome /></Guard>} />
      <Route path="/dorian" element={<Guard allow={['dorian']}><DorianHome /></Guard>} />
      <Route path="/family" element={<Guard allow={['family']}><FamilyHome /></Guard>} />
      <Route path="/parent" element={<Guard allow={['parent']}><ParentHome /></Guard>} />
      <Route path="/play/:game" element={<Guard allow={['julianna']}><JuliannaPlay /></Guard>} />
      <Route path="/kinder/:activity" element={<Guard allow={['dorian']}><DorianPlay /></Guard>} />
      <Route path="/lesson/:n" element={<Guard allow={['family']}><LessonPlay /></Guard>} />
      <Route path="/shop" element={<Guard allow={['julianna', 'dorian', 'family', 'parent']}><ShopPage /></Guard>} />
      <Route path="/album" element={<Guard allow={['julianna', 'dorian', 'family', 'parent']}><AlbumPage /></Guard>} />
      <Route path="/worlds" element={<Guard allow={['julianna', 'dorian', 'family', 'parent']}><WorldsPage /></Guard>} />
      <Route path="/milestones" element={<Guard allow={['julianna', 'dorian', 'family', 'parent']}><MilestonesPage /></Guard>} />
      <Route path="*" element={<Navigate to={homePath()} replace />} />
    </Routes>
  )
}
