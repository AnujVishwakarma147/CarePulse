import React, { useContext } from 'react'
import { AdminContext } from '../context/AdminContext'
import { DoctorContext } from '../context/DoctorContext'
import { NavLink } from 'react-router-dom'
import { FiHome, FiCalendar, FiUserPlus, FiUsers, FiUser, FiMessageCircle, FiVideo } from 'react-icons/fi'
import { CallContext } from '../features/meet/context/CallContext'

const Sidebar = () => {
  const { aToken } = useContext(AdminContext)
  const { dToken } = useContext(DoctorContext)
  const { totalUnread } = useContext(CallContext)

  const navItemClass = ({ isActive }) =>
    `flex items-center gap-3 py-3.5 px-4 md:px-6 md:min-w-64 rounded-xl cursor-pointer transition-all duration-200 font-medium ${
      isActive
        ? 'bg-primary/8 text-primary-dark border-r-4 border-primary'
        : 'text-muted hover:bg-bg-tint hover:text-primary-dark'
    }`

  return (
    <div className='relative z-20 min-h-screen border-r border-ink/5 bg-white shadow-[14px_0_38px_-26px_rgba(8,52,46,.42)]'>
      <p className='hidden md:block px-6 mt-6 mb-2 font-mono text-[11px] uppercase tracking-widest text-muted'>Menu</p>

      {aToken && (
        <ul className='mt-2 md:mt-0 flex flex-col gap-1 px-3'>
          <NavLink className={navItemClass} to={'/admin-dashboard'}>
            <span className='grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-blue-500 text-white shadow-sm'><FiHome className='text-lg'/></span><p className='hidden md:block tracking-wide'>Dashboard</p>
          </NavLink>
          <NavLink className={navItemClass} to={'/all-appointments'}>
            <span className='grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-amber-500 text-white shadow-sm'><FiCalendar className='text-lg'/></span><p className='hidden md:block tracking-wide'>Appointments</p>
          </NavLink>
          <NavLink className={navItemClass} to={'/add-doctor'}>
            <span className='grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-cyan-500 text-white shadow-sm'><FiUserPlus className='text-lg'/></span><p className='hidden md:block tracking-wide'>Add Doctor</p>
          </NavLink>
          <NavLink className={navItemClass} to={'/doctor-list'}>
            <span className='grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-indigo-500 text-white shadow-sm'><FiUsers className='text-lg'/></span><p className='hidden md:block tracking-wide'>Doctor List</p>
          </NavLink>
          <NavLink className={navItemClass} to={'/chat'}>
            <span className='relative grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#25D366] text-white shadow-[0_8px_18px_-10px_rgba(37,211,102,.9)]'><FiMessageCircle className='text-lg' />{!!totalUnread && <span className='absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white'>{totalUnread > 99 ? '99+' : totalUnread}</span>}</span> <p className='hidden md:block tracking-wide'>Messages</p>
          </NavLink>
          <NavLink className={navItemClass} to={'/meet'}><span className='relative grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#1a73e8] text-white shadow-[0_8px_18px_-10px_rgba(26,115,232,.9)]'><FiVideo className='relative z-10 text-lg'/><span className='absolute bottom-0 left-0 h-2 w-1/2 bg-[#34a853]'/><span className='absolute bottom-0 right-0 h-2 w-1/2 bg-[#fbbc04]'/><span className='absolute right-0 top-0 h-2 w-2 bg-[#ea4335]'/></span><p className='hidden md:block tracking-wide'>Meet</p></NavLink>
        </ul>
      )}

      {dToken && (
        <ul className='mt-2 md:mt-0 flex flex-col gap-1 px-3'>
          <NavLink className={navItemClass} to={'/doctor-dashboard'}>
            <span className='grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-blue-500 text-white shadow-sm'><FiHome className='text-lg'/></span><p className='hidden md:block tracking-wide'>Dashboard</p>
          </NavLink>
          <NavLink className={navItemClass} to={'/doctor-appointments'}>
            <span className='grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-amber-500 text-white shadow-sm'><FiCalendar className='text-lg'/></span><p className='hidden md:block tracking-wide'>Appointments</p>
          </NavLink>
          <NavLink className={navItemClass} to={'/doctor-profile'}>
            <span className='grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-violet-500 text-white shadow-sm'><FiUser className='text-lg'/></span><p className='hidden md:block tracking-wide'>Profile</p>
          </NavLink>
          <NavLink className={navItemClass} to={'/chat'}>
            <span className='relative grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#25D366] text-white shadow-[0_8px_18px_-10px_rgba(37,211,102,.9)]'><FiMessageCircle className='text-lg' />{!!totalUnread && <span className='absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white'>{totalUnread > 99 ? '99+' : totalUnread}</span>}</span> <p className='hidden md:block tracking-wide'>Messages</p>
          </NavLink>
          <NavLink className={navItemClass} to={'/meet'}><span className='relative grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#1a73e8] text-white shadow-[0_8px_18px_-10px_rgba(26,115,232,.9)]'><FiVideo className='relative z-10 text-lg'/><span className='absolute bottom-0 left-0 h-2 w-1/2 bg-[#34a853]'/><span className='absolute bottom-0 right-0 h-2 w-1/2 bg-[#fbbc04]'/><span className='absolute right-0 top-0 h-2 w-2 bg-[#ea4335]'/></span><p className='hidden md:block tracking-wide'>Meet</p></NavLink>
        </ul>
      )}
    </div>
  )
}

export default Sidebar
