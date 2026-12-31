import type { ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { currentRole } from './lib/storage'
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
  if (!role || (role !== 'parent' && !allow.includes(role))) return <Navigate to="/" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/julianna" element={<Guard allow={['julianna']}><JuliannaHome /></Guard>} />
      <Route path="/dorian" element={<Guard allow={['dorian']}><DorianHome /></Guard>} />
      <Route path="/family" element={<Guard allow={['family']}><FamilyHome /></Guard>} />
      <Route path="/parent" element={<Guard allow={['parent']}><ParentHome /></Guard>} />
      <Route path="/play/:game" element={<Guard allow={['julianna']}><JuliannaPlay /></Guard>} />
      <Route path="/kinder/:activity" element={<Guard allow={['dorian']}><DorianPlay /></Guard>} />
      <Route path="/lesson/:n" element={<Guard allow={['family']}><LessonPlay /></Guard>} />
      <Route path="/shop" element={<ShopPage />} />
      <Route path="/album" element={<AlbumPage />} />
      <Route path="/worlds" element={<WorldsPage />} />
      <Route path="/milestones" element={<MilestonesPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
