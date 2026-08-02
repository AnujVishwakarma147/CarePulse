import { useContext, useEffect } from 'react'
import { motion } from 'motion/react'
import { FiCalendar, FiCheck, FiX } from 'react-icons/fi'
import { DoctorContext } from '../../context/DoctorContextValue'
import { AppContext } from '../../context/AppContextValue'
import Avatar from '../../components/Avatar'

const DoctorAppointments = () => {
  const { dToken, appointments, getAppointments, confirmAppointment, completeAppointment, cancelAppointment } = useContext(DoctorContext)
  const { slotDateFormat, currency } = useContext(AppContext)

  const hasRealPhone = (phone) => phone && !/^0+$/.test(phone.replace(/\D/g, ''))

  useEffect(() => {
    if (dToken) getAppointments()
  }, [dToken, getAppointments])

  const status = (item) => {
    if (item.cancelled) return <span className='rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600'>Cancelled</span>
    if (item.isCompleted) return <span className='rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-600'>Completed</span>
    if (item.status === 'Confirmed') return <span className='rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600'>Paid &amp; confirmed</span>
    if (item.status === 'Awaiting Payment') return <span className='rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-600'>Awaiting payment</span>
    if (item.specialApprovalRequired) return <span className='rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600'>Special approval</span>
    return <span className='rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-600'>Pending</span>
  }

  return (
    <div className='m-5 w-full max-w-6xl md:m-8'>
      <div className='mb-5 flex items-center gap-3'>
        <FiCalendar className='text-xl text-primary' />
        <h1 className='text-2xl font-display text-ink'>Appointments</h1>
        <span className='text-sm text-muted'>{appointments.length} total</span>
      </div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className='min-h-80'>
        {appointments.length === 0 ? (
          <div className='grid min-h-80 place-items-center rounded-2xl border border-ink/5 bg-white text-center text-muted card-shadow'>
            <div><FiCalendar className='mx-auto mb-3 text-4xl opacity-40' /><p>No appointments found</p></div>
          </div>
        ) : (
          <div className='grid gap-6' style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))' }}>
            {appointments.map((item, index) => (
              <motion.div whileHover={{ y: -3 }} key={item._id} className='overflow-hidden rounded-2xl border border-ink/5 bg-white card-shadow transition-shadow hover:shadow-lg'>
                <div className='flex items-start justify-between gap-4 border-b border-ink/5 p-5'>
                  <div className='flex min-w-0 items-center gap-5'>
                    <Avatar src={item.userData?.image} name={item.userData?.name} className='h-14 w-14 text-sm ring-primary/10' />
                    <div className='min-w-0 pl-1'>
                      <p className='truncate text-base font-semibold text-ink'>{item.userData?.name}</p>
                      {hasRealPhone(item.userData?.phone) && <p className='mt-0.5 text-xs text-muted'>{item.userData.phone}</p>}
                      <p className='mt-1 text-xs font-mono text-muted'>Appointment #{index + 1}</p>
                    </div>
                  </div>
                  <div className='shrink-0'>{status(item)}</div>
                </div>

                <div className='flex flex-col gap-4 p-5 sm:flex-row'>
                  <div className='flex-1 rounded-xl bg-bg-tint/70 px-4 py-3'>
                    <p className='text-[11px] font-semibold uppercase tracking-wider text-muted'>Date &amp; Time</p>
                    <p className='mt-1 text-sm font-medium text-ink'>{slotDateFormat(item.slotDate)}</p>
                    <p className='text-sm text-primary'>{item.slotTime}</p>
                  </div>
                  <div className='flex-1 rounded-xl bg-bg-tint/70 px-4 py-3'>
                    <p className='text-[11px] font-semibold uppercase tracking-wider text-muted'>Consultation</p>
                    <p className='mt-1 text-lg font-semibold text-ink'>{currency}{item.amount}</p>
                    <p className={`text-xs font-medium ${item.payment ? 'text-green-600' : 'text-amber-600'}`}>{item.payment ? 'Payment received' : 'Payment pending'}</p>
                  </div>
                </div>

                {!item.cancelled && !item.isCompleted && (
                  <div className='flex items-center justify-end gap-2 border-t border-ink/5 bg-bg-tint/30 px-5 py-3.5'>
                    <button onClick={() => cancelAppointment(item._id)} className='inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-red-500 hover:bg-red-50'><FiX /> Cancel</button>
                    {item.status === 'Pending' ? (
                      <button onClick={() => confirmAppointment(item._id)} className='rounded-full bg-primary px-5 py-2 text-xs font-semibold text-white hover:bg-primary-dark'>{item.specialApprovalRequired ? 'Approve urgent request' : 'Confirm appointment'}</button>
                    ) : item.status === 'Confirmed' && item.payment ? (
                      <button onClick={() => completeAppointment(item._id)} className='inline-flex items-center gap-1.5 rounded-full bg-green-500 px-5 py-2 text-xs font-semibold text-white hover:bg-green-600'><FiCheck /> Mark complete</button>
                    ) : <span className='text-xs font-semibold text-amber-600'>Waiting for patient payment</span>}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}

export default DoctorAppointments
