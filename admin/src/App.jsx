import React, { useContext } from 'react'
import { Route, Routes, Navigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

// Context
import { AdminContext } from './context/AdminContext'
import { DoctorContext } from './context/DoctorContext'

// Components
import Navbar from './components/Navbar' 
import Sidebar from './components/Sidebar'
import Login from './pages/Login'

// Admin Pages
import Dashboard from './pages/Admin/Dashboard'
import AllApointments from './pages/Admin/AllAppointments'
import AddDoctor from './pages/Admin/AddDoctor'
import DoctorsList from './pages/Admin/DoctorsList'

// Doctor Pages
import DoctorDashboard from './pages/Doctor/DoctorDashboard'
import DoctorAppointments from './pages/Doctor/DoctorAppointments'
import DoctorProfile from './pages/Doctor/DoctorProfile'
import Chat from './pages/Chat'
import Meet from './features/meet/pages/Meet'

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
          <Routes>
            {/* Smart Default Route */}
            <Route path='/' element={aToken ? <Navigate to="/admin-dashboard" /> : <Navigate to="/doctor-dashboard" />} />
            
            {/* Admin Routes */}
            <Route path='/admin-dashboard' element={<Dashboard />} />
            <Route path='/all-appointments' element={<AllApointments />} />
            <Route path='/add-doctor' element={<AddDoctor />} />
            <Route path='/doctor-list' element={<DoctorsList />} />
            <Route path='/chat' element={<Chat />} />
            <Route path='/meet' element={<Meet />} />

            {/* Doctor Routes */}
            <Route path='/doctor-dashboard' element={<DoctorDashboard />} />
            <Route path='/doctor-appointments' element={<DoctorAppointments />} />
            <Route path='/doctor-profile' element={<DoctorProfile />} />
          </Routes>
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
        <Login />
      </div>
    </div>
  )
}

export default App
