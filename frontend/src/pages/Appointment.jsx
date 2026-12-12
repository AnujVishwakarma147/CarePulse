import React, { useCallback, useContext, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AppContext } from '../context/AppContextValue'
import { toast } from 'react-toastify'
import RelatedDoctors from '../components/RelatedDoctors'
import axios from 'axios'
import { motion } from 'motion/react'
import { HiBadgeCheck } from 'react-icons/hi'
import { FiInfo, FiClock } from 'react-icons/fi'
import DoctorImage from '../components/DoctorImage'

const Appointment = () => {
  const { docId } = useParams()
  const { doctors, currencySymbol, backendUrl, token } = useContext(AppContext)
  const daysOfWeek = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

  const navigate = useNavigate()

  const [docInfo, setDocInfo] = useState(null)
  const [docSlots, setDocSlots] = useState([])
  const [slotIndex, setSlotIndex] = useState(0)
  const [slotTime, setSlotTime] = useState('')
  const [isBooking, setIsBooking] = useState(false)

  const fetchDocInfo = useCallback(() => {
    const docInfo = doctors.find(doc => doc._id === docId)
    setDocInfo(docInfo)
  }, [doctors, docId])

  const getAvailableSlots = useCallback(() => {
    let today = new Date()
    const availableDays = []

    for (let i = 0; i < 7; i++) {
      let currentDate = new Date(today)
      currentDate.setDate(today.getDate() + i)
      currentDate.setHours(10, 0, 0, 0)

      let endTime = new Date()
      endTime.setDate(today.getDate() + i)
      endTime.setHours(21, 0, 0, 0)

      let timeSlots = []
      while (currentDate < endTime) {
        let formattedTime = currentDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

        let day = currentDate.getDate()
        let month = currentDate.getMonth() + 1
        let year = currentDate.getFullYear()

        const slotDate = day + '-' + month + '-' + year
        const slotTime = formattedTime

        const bookedSlots = docInfo?.slots_booked || {}
        const isSlotAvailable = bookedSlots[slotDate] && bookedSlots[slotDate].includes(slotTime) ? false : true
        if (isSlotAvailable && currentDate > today) {
          timeSlots.push({
            dateTime: new Date(currentDate),
            time: formattedTime,
            specialApprovalRequired: currentDate.getTime() - today.getTime() < 15 * 60 * 1000
          })
        }

        currentDate.setMinutes(currentDate.getMinutes() + 30)
      }
      if (timeSlots.length > 0) {
        availableDays.push(timeSlots)
      }
    }

    setDocSlots(availableDays)
    setSlotIndex(0)
    setSlotTime('')
  }, [docInfo])

  const bookAppointment = async () => {
    if (!token) {
      toast.warn('Login to book appointment')
      return navigate('/login')
    }

    if (!slotTime) {
      toast.error('Please select a time slot')
      return
    }

    try {
      setIsBooking(true)
      const date = docSlots[slotIndex][0].dateTime

      let day = date.getDate()
      let month = date.getMonth() + 1
      let year = date.getFullYear()

      const slotDate = day + '-' + month + '-' + year
      const { data } = await axios.post(backendUrl + '/api/user/book-appointment', { docId, slotDate, slotTime }, { headers: { token } })

      if (data.success) {
        toast.success(data.message)
        navigate('/my-appointments')
      } else {
        toast.error(data.message)
      }

    } catch (error) {
      toast.error(error.message)
    } finally {
      setIsBooking(false)
    }
  }

  useEffect(() => {
    fetchDocInfo()
  }, [fetchDocInfo])

  useEffect(() => {
    if (docInfo) {
      getAvailableSlots()
    }
  }, [docInfo, getAvailableSlots])

  const selectedSlot = docSlots[slotIndex]?.find(item => item.time === slotTime)

  return docInfo && (
    <div className='py-8'>
      {/* --------doctors details---------- */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className='flex flex-col sm:flex-row gap-4'
      >
        <div>
          <DoctorImage doctor={docInfo} className='bg-bg-tint w-full h-64 sm:w-72 sm:h-72 object-cover object-[center_18%] rounded-2xl card-shadow' />
        </div>

        <div className='flex-1 border border-ink/5 rounded-2xl p-8 py-7 bg-white mx-2 sm:mx-0 -mt-16 sm:mt-0 card-shadow'>
          {/* --------Doc Info -------- */}
          <p className='flex items-center gap-2 font-display text-2xl text-ink'>
            {docInfo.name}
            <HiBadgeCheck className='text-primary text-xl' />
          </p>
          <div className='flex items-center gap-3 text-sm mt-2 text-muted'>
            <p>{docInfo.degree} · {docInfo.speciality}</p>
            <span className='py-1 px-3 bg-bg-tint text-primary-dark text-xs rounded-full font-mono'>{docInfo.experience}</span>
          </div>

          {/* --------Doctor About---------- */}
          <div>
            <p className='flex items-center gap-1.5 text-sm font-semibold text-ink mt-4'><FiInfo className='text-primary' /> About</p>
            <p className='text-sm text-muted max-w-175 mt-1.5 leading-6'>{docInfo.about}</p>
          </div>
          <p className='text-ink font-medium mt-5'>
            Appointment fee: <span className='font-display text-lg text-primary'>{currencySymbol}{docInfo.fees}</span>
          </p>
        </div>
      </motion.div>

      {/* --------- Booking slots---------- */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5 }}
        className='sm:ml-72 sm:pl-6 mt-10'
      >
        <p className='flex items-center gap-2 font-display text-xl text-ink'><FiClock className='text-primary' /> Booking slots</p>

        <div className='flex gap-3 items-center w-full overflow-x-scroll mt-5 pb-1'>
          {
            docSlots.length > 0 && docSlots.map((item, index) => (
              <div
                onClick={() => setSlotIndex(index)}
                className={`text-center py-4 min-w-16 rounded-2xl cursor-pointer transition-all duration-300 ${slotIndex === index ? 'bg-primary text-white card-shadow' : 'border border-ink/10 text-muted hover:border-primary/40'}`}
                key={index}
              >
                <p className='text-xs font-mono uppercase'>{item[0] && daysOfWeek[item[0].dateTime.getDay()]}</p>
                <p className='font-display text-lg mt-0.5'>{item[0] && item[0].dateTime.getDate()}</p>
              </div>
            ))
          }
        </div>

        <div className='flex items-center gap-3 w-full overflow-x-scroll mt-5 pb-1'>
          {docSlots.length > 0 && docSlots[slotIndex] && docSlots[slotIndex].map((item, index) => (
            <p
              onClick={() => setSlotTime(item.time)}
              className={`text-sm font-medium shrink-0 px-5 py-2.5 rounded-full cursor-pointer transition-all duration-300 ${item.time === slotTime ? 'bg-primary text-white' : 'text-muted border border-ink/10 hover:border-primary/40'}`}
              key={index}
            >
              {item.time.toLowerCase()}
              {item.specialApprovalRequired && <span className='ml-1 text-[10px] font-semibold text-amber-600'>approval</span>}
            </p>
          ))}
        </div>

        <button
          onClick={bookAppointment}
          disabled={!slotTime || isBooking}
          className='bg-primary text-white text-sm font-semibold px-14 py-3.5 rounded-full my-8 hover:bg-primary-dark hover:shadow-lg hover:shadow-primary/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300'
        >
          {isBooking ? 'Booking...' : selectedSlot?.specialApprovalRequired ? 'Request special approval' : 'Book an appointment'}
        </button>
      </motion.div>

      {/* ---------listing related doctors---------- */}
      <RelatedDoctors docId={docId} speciality={docInfo.speciality} />
    </div>
  )
}

export default Appointment
