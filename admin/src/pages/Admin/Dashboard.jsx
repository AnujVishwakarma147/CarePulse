import React, { useEffect, useContext } from 'react'
import { motion } from 'motion/react'
import { FaUserMd } from 'react-icons/fa'
import { HiOutlineCalendarDays } from 'react-icons/hi2'
import { PiUsersThreeBold } from 'react-icons/pi'
import { FiXCircle, FiCheckCircle, FiClipboard } from 'react-icons/fi'
import { AdminContext } from '../../context/AdminContextValue'
import { AppContext } from '../../context/AppContextValue'
import Avatar from '../../components/Avatar'

const StatCard = ({ icon, value, label, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
    whileHover={{ y: -4 }}
    className="flex items-center gap-4 bg-white p-5 min-w-52 flex-1 rounded-2xl border border-ink/5 card-shadow hover:shadow-lg hover:shadow-primary/10 transition-shadow duration-300 cursor-default"
  >
    <div className="relative shrink-0 w-14 h-14 rounded-2xl bg-bg-tint flex items-center justify-center">
      <div className="absolute inset-0 rounded-2xl ring-1 ring-primary/10" />
      <span className="text-primary text-2xl">{icon}</span>
    </div>
    <div>
      <p className="text-2xl font-display text-ink tabular-nums">{value}</p>
      <p className="text-muted text-sm">{label}</p>
    </div>
  </motion.div>
)

const StatusPill = ({ item, onCancel }) => {
  if (item.cancelled) {
    return (
      <span className="inline-flex items-center gap-1.5 text-rose-600 bg-rose-50 text-xs font-medium px-3 py-1.5 rounded-full">
        <FiXCircle className="text-sm" /> Cancelled
      </span>
    )
  }
  if (item.isCompleted) {
    return (
      <span className="inline-flex items-center gap-1.5 text-emerald-600 bg-emerald-50 text-xs font-medium px-3 py-1.5 rounded-full">
        <FiCheckCircle className="text-sm" /> Completed
      </span>
    )
  }
  return (
    <button
      onClick={onCancel}
      aria-label="Cancel appointment"
      className="w-9 h-9 grid place-items-center rounded-full text-muted hover:text-rose-600 hover:bg-rose-50 transition-colors duration-200"
    >
      <FiXCircle className="text-lg" />
    </button>
  )
}

const Dashboard = () => {
  const { aToken, getDashData, cancelAppointment, dashData } = useContext(AdminContext)
  const { slotDateFormat } = useContext(AppContext)

  useEffect(() => {
    if (aToken) {
      getDashData()
    }
  }, [aToken, getDashData])

  return dashData && (
    <div className="m-5 md:m-8 max-w-6xl">

      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-6"
      >
        <p className="text-xs font-mono font-medium tracking-widest text-primary uppercase">Overview</p>
        <h1 className="text-2xl md:text-3xl font-display text-ink mt-1">Good to see you</h1>
        <p className="text-muted text-sm mt-1">Here's what's happening across the clinic today.</p>
      </motion.div>

      <div className="flex flex-wrap gap-4">
        <StatCard icon={<FaUserMd />} value={dashData.doctors} label="Doctors" delay={0.05} />
        <StatCard icon={<HiOutlineCalendarDays />} value={dashData.appointments} label="Appointments" delay={0.12} />
        <StatCard icon={<PiUsersThreeBold />} value={dashData.patients} label="Patients" delay={0.19} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.25 }}
        className="bg-white rounded-2xl border border-ink/5 card-shadow mt-8 overflow-hidden"
      >
        <div className="flex items-center gap-3 px-6 py-5 border-b border-ink/5">
          <div className="w-9 h-9 rounded-xl bg-bg-tint grid place-items-center text-primary">
            <FiClipboard />
          </div>
          <p className="font-display text-lg text-ink">Latest Bookings</p>
        </div>

        <div className="p-2">
          {dashData.latestAppointments.map((item, index) => (
            <div
              className="flex items-center px-4 py-3.5 gap-3 rounded-xl hover:bg-bg-tint/60 transition-colors duration-200"
              key={index}
            >
              <Avatar className="w-10 h-10 text-xs" src={item.docData?.image} name={item.docData?.name} />
              <div className="flex-1 text-sm min-w-0">
                <p className="text-ink font-medium truncate">{item.docData.name}</p>
                <p className="text-muted">{slotDateFormat(item.slotDate)}</p>
              </div>
              <StatusPill item={item} onCancel={() => cancelAppointment(item._id)} />
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

export default Dashboard
