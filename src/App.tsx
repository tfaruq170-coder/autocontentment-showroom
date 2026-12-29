import { Navigate, Route, Routes } from 'react-router'
import Layout from './components/Layout'
import About from './pages/About'
import Contact from './pages/Contact'
import Home from './pages/Home'
import Showroom from './pages/Showroom'
import NotFound from './pages/NotFound'
import VehicleDetail from './pages/VehicleDetail'
import Login from './pages/admin/Login'
import VehicleForm from './pages/admin/VehicleForm'
import VehicleList from './pages/admin/VehicleList'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="showroom" element={<Showroom />} />
        <Route path="inventory" element={<Navigate to="/showroom" replace />} />
        <Route path="vehicles/:id" element={<VehicleDetail />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      {/* Admin routes are placeholders. Sign-in protection is added in Phase 2. */}
      <Route path="admin/login" element={<Login />} />
      <Route path="admin" element={<VehicleList />} />
      <Route path="admin/vehicles/new" element={<VehicleForm />} />
      <Route path="admin/vehicles/:id" element={<VehicleForm />} />
    </Routes>
  )
}
