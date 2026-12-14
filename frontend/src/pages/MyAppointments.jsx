import React, { useCallback, useEffect, useState, useContext } from 'react'
import {AppContext} from '../context/AppContextValue'
import axios from 'axios'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import { FiCalendar, FiCheckCircle, FiClock, FiCreditCard, FiMapPin, FiUser, FiXCircle } from 'react-icons/fi'
import DoctorImage from '../components/DoctorImage'

const MyAppointment = () => {

  const {backendUrl,token, getDoctorsData, dataVersion} = useContext(AppContext)

  const [appointments,setAppoitments] = useState([])
  const [appointmentsLoading, setAppointmentsLoading] = useState(true)
  const [appointmentsError, setAppointmentsError] = useState('')
  const months = ['','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

  const loadRazorpayScript = () => new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true)
      return
    }

    const existingScript = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(true))
      existingScript.addEventListener('error', () => resolve(false))
      return
    }

    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })

  const slotDateFormat= (slotDate) => {
    const dateArray = slotDate.split('-')
    return dateArray[0] + ' ' + months[Number(dateArray[1])] + ' ' + dateArray[2]

  }

  const navigate = useNavigate()

  const getUserAppointments = useCallback(async () => {
    setAppointmentsLoading(true)
    setAppointmentsError('')
    try {
      const {data} = await axios.get(backendUrl+'/api/user/appointments',{headers:{token}})
      if(data.success){
        setAppoitments(data.appointments)
      } else {
        setAppointmentsError(data.message || 'Unable to load your appointments.')
      }
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Unable to load your appointments.'
      setAppointmentsError(message)
      toast.error(message)
    } finally {
      setAppointmentsLoading(false)
    }
  }, [backendUrl, token])

  const cancelAppointment = async (appointmentId) => {
    try {
      const {data} = await axios.post(backendUrl+'/api/user/cancel-appointment',{appointmentId},{headers:{token}})
      if(data.success){
        toast.success(data.message)
        await getUserAppointments()
        getDoctorsData()
      }else{
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    }
  }

  const initPay = (order) => {
    if (!window.Razorpay) {
      toast.error('Payment gateway not loaded. Please reload the page.')
      return
    }

    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: order.amount,
      currency: order.currency,
      name: 'Appointment Payment',
      description: 'Appointment Payment',
      order_id: order.id,
      receipt: order.receipt,
      handler: async (response) => {
        try {
          const {data} = await axios.post(backendUrl+'/api/user/verify-razorpay',response,{headers:{token}})
          if(data.success){
            toast.success('Payment successful. Confirmation email sent.')
            await getUserAppointments()
            navigate('/my-appointments')
          } else {
            toast.error(data.message)
          }
        } catch (error) {
          toast.error(error.response?.data?.message || error.message)
        }
      }
    }

    const rzp = new window.Razorpay(options)
    rzp.open()
  }

  const appointmentRazorpay = async (appointmentId) => {
    try {
      const scriptLoaded = await loadRazorpayScript()
      if (!scriptLoaded) {
        toast.error('Payment gateway not loaded. Please reload the page.')
        return
      }

      const {data} = await axios.post(backendUrl+'/api/user/payment-razorpay',{appointmentId},{headers:{token}})

      if(data.success && data.alreadyPaid){
        toast.info(data.message)
        await getUserAppointments()
      } else if(data.success){
        initPay(data.order)
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    }
  }

  useEffect(()=>{
    if(token){
     getUserAppointments()
    }
  },[token, dataVersion, getUserAppointments])


  return (
    <div className='pb-12 pt-6 sm:pt-10'>
      <div className='flex items-center gap-3 border-b border-ink/10 pb-5'>
        <span className='grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-bg-tint text-lg text-primary'><FiCalendar/></span>
        <div>
          <h1 className='font-display text-2xl text-ink sm:text-3xl'>My appointments</h1>
          <p className='mt-0.5 text-sm text-muted'>Manage your consultations, payments and schedules.</p>
        </div>
      </div>
      <div className='mt-4 space-y-3'>
        {appointmentsLoading && !appointments.length && (
          <div role="status" className="grid min-h-56 place-items-center rounded-3xl border border-ink/10 bg-white/70 text-sm text-muted">
            Loading your appointments...
          </div>
        )}
        {appointments.map((item,index)=>(
          <div className='grid grid-cols-[4.5rem_1fr] items-center gap-x-4 gap-y-3 rounded-2xl border border-ink/10 bg-white p-4 shadow-[0_10px_30px_-26px_rgba(8,52,46,.45)] transition-colors hover:border-primary/25 sm:grid-cols-[5.5rem_1fr_auto] sm:px-5 sm:py-4' key={item._id || index}>
            <DoctorImage doctor={item.docData} className='h-18 w-18 rounded-xl bg-bg-tint object-cover object-[center_18%] sm:h-22 sm:w-22' />
            <div className='min-w-0 self-center'>
              <h2 className='truncate font-display text-lg text-ink sm:text-xl'>{item.docData.name}</h2>
              <p className='mt-0.5 text-xs font-semibold uppercase tracking-wider text-primary'>{item.docData.speciality}</p>
              <div className='mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted'>
                <p className='flex items-center gap-1.5'><FiCalendar className='shrink-0 text-primary'/><span>{slotDateFormat(item.slotDate)}</span></p>
                <p className='flex items-center gap-1.5'><FiClock className='shrink-0 text-primary'/><span>{item.slotTime}</span></p>
                <p className='flex min-w-0 items-start gap-1.5 basis-full'><FiMapPin className='mt-0.5 shrink-0 text-primary'/><span className='truncate'>{item.docData.address.line1}{item.docData.address.line2 ? `, ${item.docData.address.line2}` : ''}</span></p>
              </div>
            </div>
            <div className='col-span-2 flex flex-wrap items-center justify-end gap-3 border-t border-ink/8 pt-3 sm:col-span-1 sm:min-w-44 sm:flex-col sm:items-end sm:border-0 sm:pt-0'>
              {item.cancelled && <span className='inline-flex items-center gap-1.5 text-sm font-semibold text-red-600'><FiXCircle/> Cancelled</span>}
              {!item.cancelled && item.isCompleted && <span className='inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600'><FiCheckCircle/> Completed</span>}
              {!item.cancelled && !item.isCompleted && item.payment && <span className='inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600'><FiCheckCircle/> Payment received</span>}
               {!item.cancelled && !item.isCompleted && !item.payment && item.status === 'Awaiting Payment' && <button onClick={()=>appointmentRazorpay(item._id)} className='inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-dark'><FiCreditCard/> Pay online</button>}
               {!item.cancelled && !item.isCompleted && !item.payment && item.status === 'Pending' && <span className='text-sm font-semibold text-amber-600'>Awaiting doctor approval</span>}
              {!item.cancelled && !item.isCompleted && <button onClick={()=>cancelAppointment(item._id)} className='rounded-lg px-2 py-1.5 text-sm font-semibold text-red-600 transition hover:bg-red-50'>Cancel appointment</button>}
            </div>
          </div>
        ))}
        {!appointmentsLoading && appointmentsError && !appointments.length && (
          <div role="alert" className="grid min-h-56 place-items-center rounded-3xl border border-red-200 bg-white/70 px-5 text-center">
            <div>
              <h2 className="font-display text-xl text-ink">Could not load appointments</h2>
              <p className="mt-2 text-sm text-muted">{appointmentsError}</p>
              <button type="button" onClick={getUserAppointments} className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark">
                Try again
              </button>
            </div>
          </div>
        )}
        {!appointmentsLoading && !appointmentsError && !appointments.length && <div className='grid min-h-72 place-items-center rounded-3xl border border-dashed border-ink/15 bg-white/60 text-center'><div><span className='mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-bg-tint text-2xl text-primary'><FiUser/></span><h2 className='mt-4 font-display text-2xl text-ink'>No appointments yet</h2><p className='mt-1 text-sm text-muted'>Your booked consultations will appear here.</p></div></div>}
      </div>
    </div>
  )
}
export default MyAppointment;
