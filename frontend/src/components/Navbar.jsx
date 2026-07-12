import React, { useContext, useEffect, useState } from 'react'
import { assets } from "../assets/assets";
import { NavLink, useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { HiMenu, HiX, HiChevronDown } from 'react-icons/hi';
import { FiUser, FiCalendar, FiLogOut } from 'react-icons/fi';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/doctors', label: 'All Doctors' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

const Navbar = () => {
  const navigate = useNavigate();

  const { token, setToken, userData } = useContext(AppContext)
  const [showMenu, setShowMenu] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const logout = () => {
    setToken(false)
    localStorage.removeItem('token')
    navigate('/login')
  }

  return (
    <>
      <div className={`sticky top-0 z-30 w-screen ml-[calc(-50vw+50%)] mr-[calc(-50vw+50%)] px-4 sm:px-[10%] mb-5 transition-all duration-300 ${scrolled ? 'glass card-shadow' : 'bg-transparent'}`}>
        <div className='flex items-center justify-between py-4 border-b border-ink/5'>

          <div onClick={() => navigate('/')} className='flex items-center gap-2 cursor-pointer'>
            <img className='w-9' src={assets.logo} alt="" />
            <span className='font-display text-xl sm:text-2xl text-primary-dark tracking-tight'>Prescripto</span>
          </div>

          <ul className='hidden md:flex items-center gap-8 font-medium text-[15px] text-ink/80'>
            {navLinks.map((link) => (
              <NavLink key={link.to} to={link.to} className='relative py-1'>
                {({ isActive }) => (
                  <div className='flex flex-col items-center gap-1.5'>
                    <span className={isActive ? 'text-primary' : 'hover:text-primary transition-colors'}>{link.label}</span>
                    {isActive && (
                      <motion.div layoutId="nav-underline" className='h-0.75 w-5 rounded-full bg-accent' />
                    )}
                  </div>
                )}
              </NavLink>
            ))}
          </ul>

          <div className='flex items-center gap-4'>
            {
              token && userData
                ? <div onClick={() => setShowProfile(!showProfile)} className='flex items-center gap-2.5 cursor-pointer relative'>
                  <span className='hidden lg:block text-sm text-ink/70'>Welcome back, <span className='font-medium text-ink'>{userData.name?.split(' ')[0]}</span></span>
                  <img className='w-9 h-9 rounded-full object-cover ring-2 ring-primary/20' src={userData.image} alt="" />
                  <HiChevronDown className={`text-ink/60 transition-transform duration-300 ${showProfile ? 'rotate-180' : ''}`} />
                  <AnimatePresence>
                    {showProfile && (
                      <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.15 }}
                        className='absolute top-12 right-0 text-sm font-medium text-ink z-20 min-w-52 bg-white rounded-2xl card-shadow overflow-hidden'
                      >
                        <p onClick={() => navigate('/my-profile')} className='flex items-center gap-3 px-5 py-3 hover:bg-bg-tint cursor-pointer'><FiUser /> My Profile</p>
                        <p onClick={() => navigate('/my-appointments')} className='flex items-center gap-3 px-5 py-3 hover:bg-bg-tint cursor-pointer'><FiCalendar /> My Appointments</p>
                        <p onClick={logout} className='flex items-center gap-3 px-5 py-3 hover:bg-red-50 text-red-500 cursor-pointer'><FiLogOut /> Logout</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                : <button onClick={() => navigate('/login')} className='hidden md:inline-flex items-center bg-primary text-white px-6 py-2.5 rounded-full font-medium hover:bg-primary-dark hover:shadow-lg hover:shadow-primary/20 transition-all duration-300'>Create Account</button>
            }
            <button onClick={() => setShowMenu(true)} className='md:hidden text-2xl text-ink'>
              <HiMenu />
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showMenu && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
            className='fixed md:hidden inset-0 z-50 bg-white'
          >
            <div className='flex items-center justify-between px-6 py-6 border-b border-ink/10'>
              <span className='font-display text-xl text-primary-dark'>Prescripto</span>
              <button onClick={() => setShowMenu(false)} className='text-2xl text-ink'><HiX /></button>
            </div>
            <ul className='flex flex-col gap-1 mt-4 px-6 text-lg font-medium'>
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  onClick={() => setShowMenu(false)}
                  to={link.to}
                  className={({ isActive }) => `px-4 py-3 rounded-xl ${isActive ? 'bg-primary text-white' : 'text-ink/80'}`}
                >
                  {link.label}
                </NavLink>
              ))}
              {!token && (
                <button onClick={() => { setShowMenu(false); navigate('/login'); }} className='mt-4 bg-primary text-white px-6 py-3 rounded-full font-medium'>
                  Create Account
                </button>
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
export default Navbar;