import { useContext, useEffect } from 'react'
import { DoctorContext } from '../../context/DoctorContextValue'
import { AppContext } from '../../context/AppContextValue'
import { FiDollarSign, FiCalendar, FiUsers, FiList, FiX, FiCheck } from 'react-icons/fi'
import { motion } from 'motion/react'
import Avatar from '../../components/Avatar'

const StatCard = ({ icon, value, label, bgColor, textColor }) => (
  <motion.div 
    whileHover={{ y: -4 }}
    className='flex items-center gap-4 bg-white p-6 min-w-52 rounded-2xl border border-slate-100 shadow-[0_1px_2px_rgba(15,23,42,0.04)] cursor-pointer transition-all'
  >
    <div className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl ${bgColor} ${textColor}`}>
      {icon}
    </div>
    <div>
      <p className='text-2xl font-bold text-slate-800'>{value}</p>
      <p className='text-sm font-medium text-slate-500 mt-0.5'>{label}</p>
    </div>
  </motion.div>
)

const DoctorDashboard = () => {
  const { dToken, dashData, getDashData, cancelAppointment, confirmAppointment, completeAppointment } = useContext(DoctorContext)
  const { currency, slotDateFormat } = useContext(AppContext)

  useEffect(() => {
    if (dToken) getDashData()
  }, [dToken, getDashData])

  return dashData && (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className='m-5 md:m-8 w-full'
    >
      <div className='flex flex-wrap gap-5 mb-8'>
        <StatCard 
          icon={<FiDollarSign />} 
          value={`${currency}${dashData.earnings}`} 
          label="Earnings" 
          bgColor="bg-green-50" 
          textColor="text-green-600" 
        />
        <StatCard 
          icon={<FiCalendar />} 
          value={dashData.appointments} 
          label="Appointments" 
          bgColor="bg-primary/10" 
          textColor="text-primary" 
        />
        <StatCard 
          icon={<FiUsers />} 
          value={dashData.patients} 
          label="Patients" 
          bgColor="bg-purple-50" 
          textColor="text-purple-600" 
        />
      </div>

      <div className='bg-white rounded-2xl border border-slate-100 shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden max-w-4xl'>
        <div className='flex items-center gap-2.5 px-6 py-5 border-b border-slate-100 bg-slate-50/50'>
          <FiList className='text-slate-500 text-lg' />
          <p className='font-semibold text-slate-800'>Latest Bookings</p>
        </div>

        <div className='p-2'>
          {dashData.latestAppointments.map((item, index) => (
            <div className='flex items-center px-4 py-3 gap-4 hover:bg-slate-50 rounded-xl transition-colors m-1' key={index}>
              <Avatar className='w-12 h-12 text-sm' src={item.userData?.image} name={item.userData?.name} />
              <div className='flex-1 text-sm'>
                <p className='text-slate-800 font-semibold text-base'>{item.userData.name}</p>
                <p className='text-slate-500'>{slotDateFormat(item.slotDate)}</p>
              </div>

              {item.cancelled ? (
                <span className='px-3 py-1 bg-red-50 text-red-600 rounded-full text-xs font-semibold border border-red-100'>Cancelled</span>
              ) : item.isCompleted ? (
                <span className='px-3 py-1 bg-green-50 text-green-600 rounded-full text-xs font-semibold border border-green-100'>Completed</span>
              ) : item.status === 'Confirmed' && item.payment ? (
                <div className='flex gap-2 items-center'>
                  <button onClick={() => cancelAppointment(item._id)} className='w-10 h-10 rounded-full bg-red-50 text-red-500 hover:bg-red-500 hover:text-white flex items-center justify-center transition-all' title="Cancel">
                    <FiX className='text-lg' />
                  </button>
                  {/* Jab Confirmed ho tabhi 'Complete' button */}
                  <button onClick={() => completeAppointment(item._id)} className='w-10 h-10 rounded-full bg-green-50 text-green-500 hover:bg-green-500 hover:text-white flex items-center justify-center transition-all' title="Complete">
                    <FiCheck className='text-lg' />
                  </button>
                </div>
              ) : item.status === 'Pending' ? (
                <div className='flex gap-2 items-center'>
                  <button onClick={() => cancelAppointment(item._id)} className='w-10 h-10 rounded-full bg-red-50 text-red-500 hover:bg-red-500 hover:text-white flex items-center justify-center transition-all' title="Cancel">
                    <FiX className='text-lg' />
                  </button>
                  {/* Jab 'Pending' ho tab 'Confirm' button */}
                  <button onClick={() => confirmAppointment(item._id)} className='px-4 h-10 rounded-full bg-blue-50 text-blue-600 hover:bg-blue-500 hover:text-white flex items-center justify-center transition-all text-xs font-semibold border border-blue-100' title="Confirm Appointment">
                    {item.specialApprovalRequired ? 'Approve urgent' : 'Confirm'}
                  </button>
                </div>
              ) : <span className='rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-600'>Awaiting payment</span>}
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
export default DoctorDashboard
