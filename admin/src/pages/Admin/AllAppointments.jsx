import React, { useContext, useEffect } from "react"
import { motion } from "motion/react"
import { FiXCircle, FiCheckCircle } from "react-icons/fi"
import { AdminContext } from "../../context/AdminContextValue"
import { AppContext } from "../../context/AppContextValue"
import Avatar from "../../components/Avatar"

const StatusPill = ({ item, onCancel }) => {
  if (item.cancelled) {
    return (
      <span className="inline-flex items-center gap-1.5 text-rose-600 bg-rose-50 text-xs font-medium px-3 py-1.5 rounded-full w-fit">
        <FiXCircle className="text-sm" /> Cancelled
      </span>
    )
  }
  if (item.isCompleted) {
    return (
      <span className="inline-flex items-center gap-1.5 text-emerald-600 bg-emerald-50 text-xs font-medium px-3 py-1.5 rounded-full w-fit">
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

const AllApointments = () => {
  const { aToken, appointments, getAllAppointments, cancelAppointment } = useContext(AdminContext)
  const { calculateAge, slotDateFormat, currency } = useContext(AppContext)

  useEffect(() => {
    if (aToken) {
      getAllAppointments()
    }
  }, [aToken, getAllAppointments])

  return (
    <div className="w-full max-w-6xl m-5 md:m-8">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-5 flex items-baseline gap-3"
      >
        <h1 className="text-2xl font-display text-ink">All Appointments</h1>
        <span className="text-sm text-muted">{appointments.length} total</span>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08 }}
        className="bg-white border border-ink/5 rounded-2xl card-shadow text-sm max-h-[80vh] min-h-[60vh] overflow-y-auto"
      >
        <div className="hidden sm:grid grid-cols-[0.5fr_3fr_1fr_3fr_3fr_1fr_1fr] gap-2 py-4 px-6 border-b border-ink/5 sticky top-0 bg-white/95 backdrop-blur z-10">
          <p className="text-xs font-mono font-medium tracking-wider text-muted uppercase">#</p>
          <p className="text-xs font-mono font-medium tracking-wider text-muted uppercase">Patient</p>
          <p className="text-xs font-mono font-medium tracking-wider text-muted uppercase">Age</p>
          <p className="text-xs font-mono font-medium tracking-wider text-muted uppercase">Date &amp; Time</p>
          <p className="text-xs font-mono font-medium tracking-wider text-muted uppercase">Doctor</p>
          <p className="text-xs font-mono font-medium tracking-wider text-muted uppercase">Fees</p>
          <p className="text-xs font-mono font-medium tracking-wider text-muted uppercase">Actions</p>
        </div>

        {appointments.map((item, index) => (
          <div
            className="flex flex-wrap justify-between max-sm:gap-2 sm:grid sm:grid-cols-[0.5fr_3fr_1fr_3fr_3fr_1fr_1fr] items-center text-muted py-3.5 px-6 border-b border-ink/5 last:border-0 hover:bg-bg-tint/60 transition-colors duration-150"
            key={index}
          >
            <p className="max-sm:hidden text-muted">{index + 1}</p>
            <div className="flex items-center gap-2.5">
              <Avatar className="w-8 h-8 text-xs" src={item.userData?.image} name={item.userData?.name} />
              <p className="text-ink font-medium">{item.userData.name}</p>
            </div>
            <p className="max-sm:hidden">{calculateAge(item.userData.dob)}</p>
            <p>{slotDateFormat(item.slotDate)}, {item.slotTime}</p>

            <div className="flex items-center gap-2.5">
              <Avatar className="w-8 h-8 text-xs" src={item.docData?.image} name={item.docData?.name} />
              <p className="text-ink font-medium">{item.docData.name}</p>
            </div>
            <p className="font-medium text-ink">{currency}{item.amount}</p>
            <StatusPill item={item} onCancel={() => cancelAppointment(item._id)} />
          </div>
        ))}
      </motion.div>
    </div>
  )
}

export default AllApointments
