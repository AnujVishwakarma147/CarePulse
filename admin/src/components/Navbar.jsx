import React, { useContext, useEffect } from 'react'
import { AdminContext } from '../context/AdminContextValue'
import { DoctorContext } from '../context/DoctorContextValue'
import { useNavigate } from 'react-router-dom'
import { FiLogOut, FiShield, FiUser } from 'react-icons/fi'
import { FaStethoscope } from 'react-icons/fa'
import { motion } from 'motion/react'
import Avatar from './Avatar'
import axios from 'axios'

export const Navbar = () => {

  const { aToken, setAToken, backendUrl: adminBackendUrl } = useContext(AdminContext)
  const { dToken, setDToken, profileData, getProfileData, backendUrl: doctorBackendUrl } = useContext(DoctorContext)
  const navigate = useNavigate()

  useEffect(() => {
    if (dToken && !profileData) getProfileData()
  }, [dToken, getProfileData, profileData])

  const logout = async () => {
    const role = aToken ? 'admin' : 'doctor'
    const backendUrl = adminBackendUrl || doctorBackendUrl
    await axios.post(`${backendUrl}/api/${role}/logout`).catch(() => {})
    navigate(aToken ? '/admin-login' : '/doctor-login')
    setAToken('')
    setDToken('')
    sessionStorage.removeItem('aToken')
    sessionStorage.removeItem('dToken')
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className='flex justify-between items-center px-4 sm:px-10 py-3.5 bg-white/80 backdrop-blur-md sticky top-0 z-30 card-shadow'
    >
      <div className='flex items-center gap-3 sm:gap-4 cursor-pointer group' onClick={() => navigate('/')}>
        <div className='w-9 h-9 rounded-xl bg-bg-tint flex items-center justify-center group-hover:bg-primary transition-colors duration-300'>
          <FaStethoscope className='text-primary group-hover:text-white text-base transition-colors duration-300' />
        </div>
        <span className='font-display text-xl text-primary-dark tracking-tight'>CarePulse</span>

        <div className='hidden sm:block w-px h-6 bg-ink/10' />

        <span className='hidden sm:flex items-center gap-2 border border-ink/10 bg-bg-tint pl-2.5 pr-3 py-1.5 rounded-full text-xs font-mono uppercase tracking-widest text-primary-dark'>
          <span className='relative flex h-2 w-2'>
            <span className='animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-light opacity-75'></span>
            <span className='relative inline-flex rounded-full h-2 w-2 bg-primary'></span>
          </span>
          {aToken ? <FiShield className='text-primary text-sm' /> : <FiUser className='text-primary text-sm' />}
          {aToken ? 'Admin Panel' : 'Doctor Panel'}
        </span>
      </div>

      <div className='ml-auto mr-2 flex items-center gap-3 rounded-2xl border border-ink/8 bg-white p-1.5 shadow-[0_10px_28px_-20px_rgba(8,52,46,.45)] sm:mr-3 sm:px-3 sm:py-2'>
        <Avatar src={aToken ? '' : profileData?.image} name={aToken ? 'CarePulse Admin' : profileData?.name || 'Doctor'} className='h-10 w-10 text-xs'/>
        <div className='hidden max-w-44 leading-tight sm:block'><p className='truncate text-sm font-semibold text-ink'>{aToken ? 'CarePulse Admin' : profileData?.name || 'Doctor'}</p><p className='mt-1 truncate text-[11px] text-muted'>{aToken ? 'Administrator' : profileData?.speciality || 'Medical professional'}</p></div>
        <span className='hidden h-2.5 w-2.5 rounded-full bg-emerald-500 ring-4 ring-emerald-50 sm:block'/>
      </div>

      <motion.button
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onClick={logout}
        className='group flex items-center gap-2 bg-primary text-white text-sm font-medium px-5 sm:px-6 py-2.5 rounded-full hover:bg-primary-dark hover:shadow-lg hover:shadow-primary/25 transition-all duration-300'
      >
        <FiLogOut className='text-base transition-transform duration-300 group-hover:-translate-x-0.5' />
        <span className='hidden sm:block'>Logout</span>
      </motion.button>

      {/* subtle brand accent line */}
      <div className='absolute bottom-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-primary/30 to-transparent' />
    </motion.div>
  )
}
export default Navbar
