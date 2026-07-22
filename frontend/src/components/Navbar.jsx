import React, { useContext, useEffect, useRef, useState } from 'react'
import { assets } from "../assets/assets";
import { NavLink, useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { HiMenu, HiX, HiChevronDown } from 'react-icons/hi';
import { FiUser, FiCalendar, FiLogOut, FiLogIn, FiUserPlus, FiShield, FiMessageCircle, FiVideo } from 'react-icons/fi';
import Avatar from './Avatar';
import { CallContext } from '../features/meet/context/CallContext';

const adminPanelUrl = import.meta.env.VITE_ADMIN_PANEL_URL || 'http://localhost:5175';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/doctors', label: 'All Doctors' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
  { to: '/privacy-policy', label: 'Privacy Policy', shortLabel: 'Privacy' },
];

const Navbar = () => {
  const navigate = useNavigate();

  const { token, setToken, userData } = useContext(AppContext)
  const { totalUnread } = useContext(CallContext)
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
    navigate('/login?mode=login')
  }

  const openAdminPanel = async () => {
    const adminTab = window.open('', '_blank')
    if (!adminTab) {
      window.location.assign(adminPanelUrl)
      return
    }

    adminTab.document.title = 'Starting Admin Panel'
    adminTab.document.body.innerHTML = '<div style="font-family:system-ui;padding:40px">Admin Panel start ho raha hai...</div>'

    try {
      const startResponse = await fetch(`${import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000'}/api/dev/start-admin`, {
        method: 'POST'
      })

      if (startResponse.status === 403) {
        adminTab.location.replace(adminPanelUrl)
        return
      }
      if (!startResponse.ok) throw new Error('Admin server start request failed')

      for (let attempt = 0; attempt < 40; attempt += 1) {
        const statusResponse = await fetch(`${import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000'}/api/dev/admin-status`)
        const status = await statusResponse.json()
        if (status.ready) {
          adminTab.location.replace(adminPanelUrl)
          return
        }
        await new Promise(resolve => window.setTimeout(resolve, 500))
      }

      throw new Error('Admin server start hone mein zyada samay lag raha hai')
    } catch (error) {
      adminTab.document.body.innerHTML = `<div style="font-family:system-ui;padding:40px"><h2>Admin Panel start nahi hua</h2><p>${error.message}</p><p>Backend server port 4000 par running hona chahiye.</p></div>`
    }
  }

  return (
    <>
      <div className={`sticky top-0 z-30 w-screen ml-[calc(-50vw+50%)] mr-[calc(-50vw+50%)] px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 mb-6 transition-all duration-300 ${scrolled ? 'glass card-shadow' : 'bg-white/60 backdrop-blur-xl'}`}>
        <div className='flex items-center justify-between py-3.5 border-b border-ink/5'>

          <div onClick={() => navigate('/')} className='flex items-center gap-2 cursor-pointer'>
            <span className='grid h-10 w-10 place-items-center rounded-2xl bg-white ring-1 ring-ink/8 card-shadow'>
              <img className='w-7' src={assets.logo} alt="" />
            </span>
            <span className='font-display text-xl sm:text-2xl text-primary-dark tracking-tight'>Prescripto</span>
          </div>

          <ul className='hidden md:flex items-center gap-2 lg:gap-3 xl:gap-4 text-sm font-semibold text-ink/72'>
            {navLinks.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.to === '/'} className='relative'>
                {({ isActive }) => (
                  <div className={`relative flex items-center gap-2 rounded-full px-3 py-2 transition-all duration-300 ${isActive ? 'bg-bg-tint text-primary ring-1 ring-primary/12 shadow-[0_10px_22px_-18px_rgba(11,43,38,0.55)]' : 'hover:bg-white hover:text-primary hover:ring-1 hover:ring-ink/8'}`}>
                    <span className='relative whitespace-nowrap'>{link.shortLabel || link.label}</span>
                    {isActive && (
                      <span className='relative h-1.5 w-1.5 rounded-full bg-accent' />
                    )}
                  </div>
                )}
              </NavLink>
            ))}
            <button
              type='button'
              onClick={openAdminPanel}
              className='inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white px-3.5 py-2 text-primary transition-all duration-300 hover:bg-bg-tint hover:ring-1 hover:ring-primary/15'
            >
              <FiShield />
              <span className='whitespace-nowrap'>Admin Panel</span>
            </button>
          </ul>

          <div className='flex items-center gap-2.5'>
            {
              token && userData
                ? <div ref={profileRef} onClick={() => setShowProfile(!showProfile)} className='flex items-center gap-2.5 cursor-pointer relative'>
                  <Avatar name={userData.name} email={userData.email} image={userData.image} size='w-9 h-9' className='ring-2 ring-primary/20' />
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
                        <div className='flex items-center gap-3 bg-[linear-gradient(135deg,#e8f5f2_0%,#f3f0ff_100%)] px-5 py-4'>
                          <Avatar name={userData.name} email={userData.email} image={userData.image} size='w-11 h-11' textSize='text-base' />
                          <div className='min-w-0'>
                            <p className='text-ink truncate'>{userData.name}</p>
                            <p className='text-xs text-muted font-normal truncate'>{userData.email}</p>
                          </div>
                        </div>
                        <div className='py-1.5'>
                          <p onClick={() => navigate('/my-profile')} className='flex items-center gap-3 px-5 py-2.5 hover:bg-violet-50 cursor-pointer'><span className='grid h-8 w-8 place-items-center rounded-xl bg-violet-500 text-white shadow-sm'><FiUser /></span> My Profile</p>
                          <p onClick={() => navigate('/my-appointments')} className='flex items-center gap-3 px-5 py-2.5 hover:bg-amber-50 cursor-pointer'><span className='grid h-8 w-8 place-items-center rounded-xl bg-amber-500 text-white shadow-sm'><FiCalendar /></span> My Appointments</p>
                          <p onClick={() => navigate('/chat')} className='flex items-center gap-3 px-5 py-2.5 hover:bg-bg-tint cursor-pointer'><span className='relative grid h-8 w-8 place-items-center rounded-xl bg-[#25D366] text-white shadow-sm'><FiMessageCircle />{!!totalUnread && <span className='absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white'>{totalUnread > 99 ? '99+' : totalUnread}</span>}</span> Messages</p>
                          <p onClick={() => navigate('/meet')} className='flex items-center gap-3 px-5 py-2.5 hover:bg-bg-tint cursor-pointer'><span className='relative grid h-8 w-8 place-items-center overflow-hidden rounded-xl bg-[#1a73e8] text-white shadow-sm'><FiVideo className='relative z-10'/><span className='absolute bottom-0 left-0 h-2 w-1/2 bg-[#34a853]'/><span className='absolute bottom-0 right-0 h-2 w-1/2 bg-[#fbbc04]'/><span className='absolute right-0 top-0 h-2 w-2 bg-[#ea4335]'/></span> Meet</p>
                        </div>
                        <div className='border-t border-ink/10 py-1.5'>
                          <p onClick={logout} className='flex items-center gap-3 px-5 py-2.5 hover:bg-red-50 text-red-500 cursor-pointer'><span className='grid h-8 w-8 place-items-center rounded-xl bg-red-500 text-white shadow-sm'><FiLogOut /></span> Sign out</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                : <div className='hidden md:flex items-center gap-3 text-sm font-semibold'>
                  <button
                    onClick={() => navigate('/login?mode=login')}
                    className='inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white px-3.5 lg:px-4 py-2 text-primary shadow-[0_10px_24px_-20px_rgba(11,43,38,0.4)] hover:border-primary/35 hover:bg-bg-tint transition-all duration-300'
                  >
                    <FiLogIn />
                    Sign in
                  </button>
                  <span className='text-muted text-xs font-medium'>or</span>
                  <button
                    onClick={() => navigate('/login?mode=signup')}
                    className='inline-flex items-center gap-1.5 bg-primary text-white px-3.5 lg:px-4 py-2 rounded-full font-semibold hover:bg-primary-dark hover:shadow-lg hover:shadow-primary/20 transition-all duration-300'
                  >
                    <FiUserPlus />
                    <span>Create account</span>
                  </button>
                </div>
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
                  end={link.to === '/'}
                  className={({ isActive }) => `px-4 py-3 rounded-xl ${isActive ? 'bg-primary text-white' : 'text-ink/80'}`}
                >
                  {link.label}
                </NavLink>
              ))}
              <button
                type='button'
                onClick={() => { setShowMenu(false); openAdminPanel(); }}
                className='mt-2 inline-flex items-center justify-center gap-2 rounded-xl border border-primary/20 px-4 py-3 text-primary font-semibold'
              >
                <FiShield /> Admin Panel
              </button>
              {token && (
                <NavLink onClick={() => setShowMenu(false)} to='/chat' className='mt-2 flex items-center justify-center gap-2 rounded-xl bg-bg-tint px-4 py-3 text-primary font-semibold'>
                  <FiMessageCircle /> Messages
                </NavLink>
              )}
              {token && <NavLink onClick={() => setShowMenu(false)} to='/meet' className='flex items-center justify-center gap-2 rounded-xl bg-bg-tint px-4 py-3 text-primary font-semibold'><FiVideo /> Meet</NavLink>}
              {!token && (
                <div className='mt-4 grid grid-cols-2 gap-3'>
                  <button
                    onClick={() => { setShowMenu(false); navigate('/login?mode=login'); }}
                    className='inline-flex items-center justify-center gap-2 rounded-full border border-primary/20 px-4 py-3 text-primary font-semibold'
                  >
                    <FiLogIn /> Login
                  </button>
                  <button
                    onClick={() => { setShowMenu(false); navigate('/login?mode=signup'); }}
                    className='inline-flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-white font-semibold'
                  >
                    <FiUserPlus /> Create
                  </button>
                </div>
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
export default Navbar;
