import React, { useEffect, useState, useContext } from 'react'
import {AppContext} from '../context/AppContext'
import axios from 'axios'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import { FiCalendar, FiCheckCircle, FiClock, FiCreditCard, FiMapPin, FiUser, FiXCircle } from 'react-icons/fi'

const MyAppointment = () => {

  const {backendUrl,token, getDoctorsData, dataVersion} = useContext(AppContext)

  const [appointments,setAppoitments] = useState([])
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

  const getUserAppointments = async () => {
    try {
      const {data} = await axios.get(backendUrl+'/api/user/appointments',{headers:{token}})
      if(data.success){
        setAppoitments(data.appointments)
      } 
    } catch (error) {
      toast.error(error.message)
    }
  }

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
      toast.error(error.message)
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
          toast.error(error.message)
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

      if(data.success){
        initPay(data.order)
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  useEffect(()=>{
    if(token){
     getUserAppointments()
    }
  },[token, dataVersion])


  return (
    <div className='pb-12 pt-6 sm:pt-10'>
      <div className='overflow-hidden rounded-3xl bg-primary-dark px-6 py-7 text-white shadow-[0_24px_70px_-35px_rgba(8,52,46,.7)] sm:px-8'>
        <p className='font-mono text-[10px] uppercase tracking-[.22em] text-white/55'>Patient dashboard</p>
        <div className='mt-2 flex items-center gap-3'><span className='grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-xl'><FiCalendar/></span><div><h1 className='font-display text-3xl'>My appointments</h1><p className='mt-1 text-sm text-white/65'>Manage your consultations, payments and schedules.</p></div></div>
      </div>
      <div className='mt-6 space-y-4'>
        {appointments.map((item,index)=>(
          <div className='grid gap-5 rounded-3xl border border-ink/8 bg-white p-4 shadow-[0_16px_50px_-35px_rgba(8,52,46,.45)] transition hover:-translate-y-0.5 hover:shadow-[0_22px_60px_-35px_rgba(8,52,46,.55)] sm:grid-cols-[8rem_1fr_auto] sm:p-5' key={item._id || index}>
            <img className='h-36 w-full rounded-2xl bg-bg-tint object-cover object-[center_10%] sm:h-32 sm:w-32' src={item.docData.image} alt={item.docData.name} />
            <div className='min-w-0'>
              <div className='flex flex-wrap items-center gap-2'><h2 className='font-display text-xl text-ink'>{item.docData.name}</h2><span className='rounded-full bg-bg-tint px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary'>{item.docData.speciality}</span></div>
              <div className='mt-4 grid gap-2 text-sm text-muted sm:grid-cols-2'>
                <p className='flex items-center gap-2'><FiCalendar className='shrink-0 text-primary'/><span>{slotDateFormat(item.slotDate)}</span></p>
                <p className='flex items-center gap-2'><FiClock className='shrink-0 text-primary'/><span>{item.slotTime}</span></p>
                <p className='flex items-start gap-2 sm:col-span-2'><FiMapPin className='mt-0.5 shrink-0 text-primary'/><span>{item.docData.address.line1}{item.docData.address.line2 ? `, ${item.docData.address.line2}` : ''}</span></p>
              </div>
            </div>
            <div className='flex min-w-48 flex-col justify-center gap-2'>
              {item.cancelled && <span className='flex items-center justify-center gap-2 rounded-xl bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600'><FiXCircle/> Cancelled</span>}
              {!item.cancelled && item.isCompleted && <span className='flex items-center justify-center gap-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700'><FiCheckCircle/> Completed</span>}
              {!item.cancelled && !item.isCompleted && item.payment && <span className='flex items-center justify-center gap-2 rounded-xl bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700'><FiCheckCircle/> Payment received</span>}
              {!item.cancelled && !item.isCompleted && !item.payment && <button onClick={()=>appointmentRazorpay(item._id)} className='flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary/15 transition hover:bg-primary-dark'><FiCreditCard/> Pay online</button>}
              {!item.cancelled && !item.isCompleted && <button onClick={()=>cancelAppointment(item._id)} className='rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50'>Cancel appointment</button>}
            </div>
          </div>
        ))}
        {!appointments.length && <div className='grid min-h-72 place-items-center rounded-3xl border border-dashed border-ink/15 bg-white/60 text-center'><div><span className='mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-bg-tint text-2xl text-primary'><FiUser/></span><h2 className='mt-4 font-display text-2xl text-ink'>No appointments yet</h2><p className='mt-1 text-sm text-muted'>Your booked consultations will appear here.</p></div></div>}
      </div>
    </div>
  )
}
export default MyAppointment;
