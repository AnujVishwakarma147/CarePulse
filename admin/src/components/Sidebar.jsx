import React, { useContext } from 'react'
import { AdminContext } from '../context/AdminContext'
import { DoctorContext } from '../context/DoctorContext'
import { NavLink } from 'react-router-dom'
import { FiHome, FiCalendar, FiUserPlus, FiUsers, FiUser } from 'react-icons/fi'

const Sidebar = () => {
  const { aToken } = useContext(AdminContext)
  const { dToken } = useContext(DoctorContext)

  const navItemClass = ({ isActive }) =>
    `flex items-center gap-3 py-3.5 px-4 md:px-6 md:min-w-64 rounded-xl cursor-pointer transition-all duration-200 font-medium ${
      isActive
        ? 'bg-primary/8 text-primary-dark border-r-4 border-primary'
        : 'text-muted hover:bg-bg-tint hover:text-primary-dark'
    }`

  return (
    <div className='min-h-screen bg-white border-r border-ink/5 card-shadow'>
      <p className='hidden md:block px-6 mt-6 mb-2 font-mono text-[11px] uppercase tracking-widest text-muted'>Menu</p>

      {aToken && (
        <ul className='mt-2 md:mt-0 flex flex-col gap-1 px-3'>
          <NavLink className={navItemClass} to={'/admin-dashboard'}>
            <FiHome className='text-xl shrink-0' /> <p className='hidden md:block tracking-wide'>Dashboard</p>
          </NavLink>
          <NavLink className={navItemClass} to={'/all-appointments'}>
            <FiCalendar className='text-xl shrink-0' /> <p className='hidden md:block tracking-wide'>Appointments</p>
          </NavLink>
          <NavLink className={navItemClass} to={'/add-doctor'}>
            <FiUserPlus className='text-xl shrink-0' /> <p className='hidden md:block tracking-wide'>Add Doctor</p>
          </NavLink>
          <NavLink className={navItemClass} to={'/doctor-list'}>
            <FiUsers className='text-xl shrink-0' /> <p className='hidden md:block tracking-wide'>Doctor List</p>
          </NavLink>
        </ul>
      )}

      {dToken && (
        <ul className='mt-2 md:mt-0 flex flex-col gap-1 px-3'>
          <NavLink className={navItemClass} to={'/doctor-dashboard'}>
            <FiHome className='text-xl shrink-0' /> <p className='hidden md:block tracking-wide'>Dashboard</p>
          </NavLink>
          <NavLink className={navItemClass} to={'/doctor-appointments'}>
            <FiCalendar className='text-xl shrink-0' /> <p className='hidden md:block tracking-wide'>Appointments</p>
          </NavLink>
          <NavLink className={navItemClass} to={'/doctor-profile'}>
            <FiUser className='text-xl shrink-0' /> <p className='hidden md:block tracking-wide'>Profile</p>
          </NavLink>
        </ul>
      )}
    </div>
  )
}

export default Sidebar