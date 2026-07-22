import React, { useContext } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import Home from './pages/Home'
import Doctors from './pages/Doctors'
import Login from './pages/Login'
import About from './pages/About'
import Contact from './pages/Contact'
import PrivacyPolicy from './pages/PrivacyPolicy'
import MyProfile from './pages/MyProfile'
import MyAppointments from './pages/MyAppointments'
import Appointment from './pages/Appointment'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import ScrollToTop from './components/ScrollToTop'
import DelayedLoader from './components/DelayedLoader'
import { AppContext } from './context/AppContext'
import Chat from './pages/Chat'
import Meet from './features/meet/pages/Meet'

const App = () => {
  const { isLoading } = useContext(AppContext)
  const { pathname } = useLocation()
  const footerHidden = ['/login', '/my-profile', '/my-appointments', '/appointment', '/chat', '/meet'].some(path => pathname.startsWith(path))

  return (
    <div className='mx-4 sm:mx-[10%] min-h-screen'>
      <DelayedLoader active={isLoading} />
      <ToastContainer position="top-right" autoClose={3000} />
      <ScrollToTop />
      <Navbar/>
      <Routes>
        <Route path='/' element={<Home/>}/>
        <Route path='/doctors' element={<Doctors/>}/>
        <Route path='/doctors/:speciality' element={<Doctors/>}/>
        <Route path='/login' element={<Login/>}/>
        <Route path='/about' element={<About/>}/>
        <Route path='/contact' element={<Contact/>}/>
        <Route path='/privacy-policy' element={<PrivacyPolicy/>}/>
        <Route path='/my-profile' element={<MyProfile/>}/>
        <Route path='/my-appointments' element={<MyAppointments/>}/>
        <Route path='/appointment/:docId' element={<Appointment/>}/>
        <Route path='/chat' element={<Chat/>}/>
        <Route path='/meet' element={<Meet/>}/>
      </Routes>

      {!footerHidden && <Footer/>}
    </div>
  )
}

export default App;
