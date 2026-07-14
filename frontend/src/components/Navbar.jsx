import React, { useContext, useEffect, useRef, useState } from 'react'
import { assets } from "../assets/assets";
import { NavLink, useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { HiMenu, HiX, HiChevronDown } from 'react-icons/hi';
import { FiUser, FiCalendar, FiLogOut } from 'react-icons/fi';
import Avatar from './Avatar';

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
  const profileRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfile(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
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
                ? <div ref={profileRef} onClick={() => setShowProfile(!showProfile)} className='flex items-center gap-2.5 cursor-pointer relative'>
                  <Avatar name={userData.name} image={userData.image} size='w-9 h-9' className='ring-2 ring-primary/20' />
                  <HiChevronDown className={`text-ink/60 transition-transform duration-300 ${showProfile ? 'rotate-180' : ''}`} />
                  <AnimatePresence>
                    {showProfile && (
                      <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.15 }}
                        className='absolute top-12 right-0 text-sm font-medium text-ink z-20 min-w-64 bg-white rounded-2xl card-shadow overflow-hidden'
                      >
                        <div className='flex items-center gap-3 px-5 py-4 bg-bg-tint'>
                          <Avatar name={userData.name} image={userData.image} size='w-11 h-11' textSize='text-base' />
                          <div className='min-w-0'>
                            <p className='text-ink truncate'>{userData.name}</p>
                            <p className='text-xs text-muted font-normal truncate'>{userData.email}</p>
                          </div>
                        </div>
                        <div className='py-1.5'>
                          <p onClick={() => navigate('/my-profile')} className='flex items-center gap-3 px-5 py-2.5 hover:bg-bg-tint cursor-pointer'><FiUser className='text-muted' /> My Profile</p>
                          <p onClick={() => navigate('/my-appointments')} className='flex items-center gap-3 px-5 py-2.5 hover:bg-bg-tint cursor-pointer'><FiCalendar className='text-muted' /> My Appointments</p>
                        </div>
                        <div className='border-t border-ink/10 py-1.5'>
                          <p onClick={logout} className='flex items-center gap-3 px-5 py-2.5 hover:bg-red-50 text-red-500 cursor-pointer'><FiLogOut /> Sign out</p>
                        </div>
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