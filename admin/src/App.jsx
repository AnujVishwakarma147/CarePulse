import React, { lazy, Suspense, useContext } from 'react'
import { Route, Routes, Navigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

// Context
import { AdminContext } from './context/AdminContextValue'
import { DoctorContext } from './context/DoctorContextValue'

// Components
import Navbar from './components/Navbar' 
import Sidebar from './components/Sidebar'

const Login = lazy(() => import('./pages/Login'))
const Dashboard = lazy(() => import('./pages/Admin/Dashboard'))
const AllApointments = lazy(() => import('./pages/Admin/AllAppointments'))
const AddDoctor = lazy(() => import('./pages/Admin/AddDoctor'))
const DoctorsList = lazy(() => import('./pages/Admin/DoctorsList'))
const DoctorDashboard = lazy(() => import('./pages/Doctor/DoctorDashboard'))
const DoctorAppointments = lazy(() => import('./pages/Doctor/DoctorAppointments'))
const DoctorProfile = lazy(() => import('./pages/Doctor/DoctorProfile'))
const Chat = lazy(() => import('./pages/Chat'))

const App = () => {
  const { aToken } = useContext(AdminContext)
  const { dToken } = useContext(DoctorContext)

  return aToken || dToken ? (
    <div className='bg-[#F8F9FD] min-h-screen text-slate-800 font-sans flex flex-col overflow-hidden'>
      <ToastContainer 
        position="top-right" 
        autoClose={3000} 
        hideProgressBar={false} 
        newestOnTop 
        closeOnClick 
        rtl={false} 
        pauseOnFocusLoss 
        draggable 
        pauseOnHover 
        theme="colored"
      />
      
      {/* Navbar fixed at top */}
      <div className="z-50">
        <Navbar />
      </div>
      
      {/* Main Layout Area */}
      <div className='flex items-start flex-1 overflow-hidden'>
        <Sidebar />
        
        {/* Scrollable Content Area */}
        <div className='flex-1 h-[calc(100vh-73px)] overflow-y-auto overflow-x-hidden custom-scrollbar'>
          <Suspense fallback={<div className='min-h-full' />}>
          <Routes>
            {/* Smart Default Route */}
            <Route path='/' element={aToken ? <Navigate to="/admin-dashboard" /> : <Navigate to="/doctor-dashboard" />} />
            <Route path='/admin-login' element={<Navigate to={aToken ? '/admin-dashboard' : '/doctor-dashboard'} replace />} />
            <Route path='/doctor-login' element={<Navigate to={dToken ? '/doctor-dashboard' : '/admin-dashboard'} replace />} />
            
            {/* Admin Routes */}
            <Route path='/admin-dashboard' element={aToken ? <Dashboard /> : <Navigate to="/doctor-dashboard" replace />} />
            <Route path='/all-appointments' element={aToken ? <AllApointments /> : <Navigate to="/doctor-dashboard" replace />} />
            <Route path='/add-doctor' element={aToken ? <AddDoctor /> : <Navigate to="/doctor-dashboard" replace />} />
            <Route path='/doctor-list' element={aToken ? <DoctorsList /> : <Navigate to="/doctor-dashboard" replace />} />
            <Route path='/chat' element={<Chat />} />

            {/* Doctor Routes */}
            <Route path='/doctor-dashboard' element={dToken ? <DoctorDashboard /> : <Navigate to="/admin-dashboard" replace />} />
            <Route path='/doctor-appointments' element={dToken ? <DoctorAppointments /> : <Navigate to="/admin-dashboard" replace />} />
            <Route path='/doctor-profile' element={dToken ? <DoctorProfile /> : <Navigate to="/admin-dashboard" replace />} />
          </Routes>
          </Suspense>
        </div>
      </div>
    </div>
  ) : (
    <div className='bg-[#F8F9FD] min-h-screen flex items-center justify-center relative overflow-hidden'>
      {/* Background Decor for Login */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-primary/20 rounded-full blur-3xl"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-teal-400/20 rounded-full blur-3xl"></div>
      
      <ToastContainer theme="colored" position="top-right" autoClose={3000} />
      <div className="z-10 w-full">
        <Suspense fallback={<div className='min-h-screen' />}><Login /></Suspense>
      </div>
    </div>
  )
}

export default App
