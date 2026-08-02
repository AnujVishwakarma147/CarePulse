import React, { lazy, Suspense, useContext } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import ScrollToTop from './components/ScrollToTop'
import DelayedLoader from './components/DelayedLoader'
import { AppContext } from './context/AppContextValue'
import ProtectedRoute from './components/ProtectedRoute'

const Home = lazy(() => import('./pages/Home'))
const Doctors = lazy(() => import('./pages/Doctors'))
const Login = lazy(() => import('./pages/Login'))
const About = lazy(() => import('./pages/About'))
const Contact = lazy(() => import('./pages/Contact'))
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'))
const MyProfile = lazy(() => import('./pages/MyProfile'))
const MyAppointments = lazy(() => import('./pages/MyAppointments'))
const Appointment = lazy(() => import('./pages/Appointment'))
const Chat = lazy(() => import('./pages/Chat'))

const App = () => {
  const { isLoading } = useContext(AppContext)
  const { pathname } = useLocation()
  const footerHidden = ['/login', '/my-profile', '/my-appointments', '/appointment', '/chat'].some(path => pathname.startsWith(path))

  return (
    <div className='mx-4 sm:mx-[10%] min-h-screen'>
      <DelayedLoader active={isLoading} />
      <ToastContainer position="top-right" autoClose={3000} />
      <ScrollToTop />
      <Navbar/>
      <Suspense fallback={<div className='min-h-[55vh]' />}>
        <Routes>
          <Route path='/' element={<Home/>}/>
          <Route path='/doctors' element={<Doctors/>}/>
          <Route path='/doctors/:speciality' element={<Doctors/>}/>
          <Route path='/login' element={<Login/>}/>
          <Route path='/about' element={<About/>}/>
          <Route path='/contact' element={<Contact/>}/>
          <Route path='/privacy-policy' element={<PrivacyPolicy/>}/>
          <Route path='/my-profile' element={<ProtectedRoute><MyProfile/></ProtectedRoute>}/>
          <Route path='/my-appointments' element={<ProtectedRoute><MyAppointments/></ProtectedRoute>}/>
          <Route path='/appointment/:docId' element={<Appointment/>}/>
          <Route path='/chat' element={<ProtectedRoute><Chat/></ProtectedRoute>}/>
        </Routes>
      </Suspense>

      {!footerHidden && <Footer/>}
    </div>
  )
}

export default App;
