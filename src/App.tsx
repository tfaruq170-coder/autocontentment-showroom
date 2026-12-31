
import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import Layout from './components/Layout'

const Home = lazy(() => import('./pages/Home'))
const About = lazy(() => import('./pages/About'))
const Contact = lazy(() => import('./pages/Contact'))
const Showroom = lazy(() => import('./pages/Showroom'))
const NotFound = lazy(() => import('./pages/NotFound'))
const VehicleDetail = lazy(() => import('./pages/VehicleDetail'))

const Login = lazy(() => import('./pages/admin/Login'))
const VehicleForm = lazy(() => import('./pages/admin/VehicleForm'))
const VehicleList = lazy(() => import('./pages/admin/VehicleList'))

function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-current border-t-transparent" />
    </div>
  )
}

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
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

        <Route path="admin/login" element={<Login />} />
        <Route path="admin" element={<VehicleList />} />
        <Route path="admin/vehicles/new" element={<VehicleForm />} />
        <Route path="admin/vehicles/:id" element={<VehicleForm />} />
      </Routes>
    </Suspense>
  )
}
