import React, { useContext } from 'react'
import { AdminContext } from '../context/AdminContext'
import { DoctorContext } from '../context/DoctorContext'
import { useNavigate } from 'react-router-dom'
import { FiLogOut, FiShield, FiUser } from 'react-icons/fi'
import { FaStethoscope } from 'react-icons/fa'
import { motion } from 'framer-motion'

export const Navbar = () => {

  const { aToken, setAToken } = useContext(AdminContext)
  const { dToken, setDToken } = useContext(DoctorContext)
  const navigate = useNavigate()

  const logout = () => {
    navigate('/')
    aToken && setAToken('')
    aToken && localStorage.removeItem('aToken')
    dToken && setDToken('')
    dToken && localStorage.removeItem('dToken')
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
        <span className='font-display text-xl text-primary-dark tracking-tight'>Prescripto</span>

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