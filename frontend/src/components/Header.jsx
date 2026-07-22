import React, { useEffect, useState } from 'react'
import { assets } from '../assets/assets'
import { motion } from 'motion/react'
import { FiArrowRight, FiCalendar, FiClock, FiShield } from 'react-icons/fi'
import { HiBadgeCheck } from 'react-icons/hi'

const BOOKING_START_HOUR = 10
const BOOKING_END_HOUR = 21

const formatSlotTime = (date) => date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

const formatCountdown = (milliseconds) => {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60

  return `${minutes}min ${seconds}sec`
}

const getNextBookingSlot = (date = new Date()) => {
  const now = new Date(date)
  const todayOpening = new Date(now)
  todayOpening.setHours(BOOKING_START_HOUR, 0, 0, 0)

  const todayClosing = new Date(now)
  todayClosing.setHours(BOOKING_END_HOUR, 0, 0, 0)

  if (now < todayOpening) {
    return {
      isOpen: false,
      label: 'Closed now',
      title: `Today, ${formatSlotTime(todayOpening)}`,
      caption: 'Next opening',
      slotTime: todayOpening
    }
  }

  if (now >= todayClosing) {
    const tomorrowOpening = new Date(now)
    tomorrowOpening.setDate(now.getDate() + 1)
    tomorrowOpening.setHours(BOOKING_START_HOUR, 0, 0, 0)

    return {
      isOpen: false,
      label: 'Closed now',
      title: `Tomorrow, ${formatSlotTime(tomorrowOpening)}`,
      caption: 'Next opening',
      slotTime: tomorrowOpening
    }
  }

  const nextSlot = new Date(now)
  const minutes = now.getMinutes()
  nextSlot.setSeconds(0, 0)

  if (minutes < 30) {
    nextSlot.setMinutes(30)
  } else {
    nextSlot.setHours(now.getHours() + 1, 0, 0, 0)
  }

  if (nextSlot >= todayClosing) {
    const tomorrowOpening = new Date(now)
    tomorrowOpening.setDate(now.getDate() + 1)
    tomorrowOpening.setHours(BOOKING_START_HOUR, 0, 0, 0)

    return {
      isOpen: false,
      label: 'Closed now',
      title: `Tomorrow, ${formatSlotTime(tomorrowOpening)}`,
      caption: 'Next opening',
      slotTime: tomorrowOpening
    }
  }

  return {
    isOpen: true,
    label: 'Open now',
    title: `Today, ${formatSlotTime(nextSlot)}`,
    caption: 'Next slot',
    slotTime: nextSlot
  }
}

const Header = () => {
  const [nextBookingSlot, setNextBookingSlot] = useState(() => getNextBookingSlot())

  useEffect(() => {
    const updateNextBookingSlot = () => setNextBookingSlot(getNextBookingSlot())
    updateNextBookingSlot()
    const timer = setInterval(updateNextBookingSlot, 1000)

    return () => clearInterval(timer)
  }, [])

  const millisecondsUntilSlot = nextBookingSlot.slotTime.getTime() - Date.now()
  const showCountdown = millisecondsUntilSlot > 0 && millisecondsUntilSlot <= 10 * 60 * 1000
  const availabilityLabel = showCountdown
    ? `Opens in ${formatCountdown(millisecondsUntilSlot)}`
    : nextBookingSlot.label

  const stats = [
    { value: '25k+', label: 'patients' },
    { value: '4.9', label: 'rating' },
    { value: '12m', label: 'avg booking' },
  ]

  return (
    <section className='relative left-1/2 isolate mt-10 w-[calc(100%+1.5rem)] -translate-x-1/2 overflow-hidden rounded-3xl bg-primary-dark px-6 shadow-[0_24px_68px_-42px_rgba(11,43,38,0.85)] ring-1 ring-white/[0.35] sm:w-[calc(100%+2rem)] sm:px-8 md:min-h-[560px] md:px-10 lg:w-[calc(100%+3rem)] lg:px-16'>
      <div className='absolute inset-0 bg-[linear-gradient(112deg,#082b26_0%,#0d4f49_34%,#146c64_60%,#1e9188_100%)]' />
      <div className='absolute inset-0 opacity-[0.18] bg-[linear-gradient(rgba(255,255,255,0.16)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.12)_1px,transparent_1px)] bg-[size:72px_72px]' />

      <div className='hero-photo-premium absolute inset-y-0 right-0 w-full md:w-[76%]'>
        <motion.img
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.12, ease: 'easeOut' }}
          className='absolute inset-0 h-full w-full object-cover object-[61%_center] saturate-[1.08] contrast-[1.03]'
          src={assets.header_img}
          alt=''
        />
        <div className='absolute inset-0 bg-[linear-gradient(90deg,#082b26_0%,rgba(8,43,38,0.96)_22%,rgba(8,43,38,0.54)_49%,rgba(8,43,38,0.18)_72%,rgba(8,43,38,0.04)_100%)]' />
        <div className='absolute inset-0 bg-[linear-gradient(180deg,rgba(8,43,38,0.14)_0%,transparent_38%,rgba(8,43,38,0.62)_100%)]' />
      </div>

      <svg className='absolute right-8 top-8 hidden h-52 w-52 text-white/[0.14] md:block' viewBox='0 0 260 260' fill='none'>
        <circle cx='130' cy='130' r='128' stroke='currentColor' />
        <circle cx='130' cy='130' r='92' stroke='currentColor' />
        <path d='M0 130h260M130 0v260' stroke='currentColor' strokeOpacity='0.34' />
      </svg>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className='relative z-10 flex min-h-[560px] flex-col items-start justify-center gap-5 py-12 md:min-h-[560px] md:w-[57%] md:py-12'
      >
        <div className='inline-flex items-center gap-2 rounded-full bg-white/[0.12] px-3.5 py-2 text-xs font-semibold uppercase text-white ring-1 ring-white/[0.18] backdrop-blur-xl'>
          <HiBadgeCheck className='text-accent-light text-base' />
          Trusted private care network
        </div>

        <div className='space-y-4'>
          <h1 className='font-display max-w-3xl text-4xl leading-[1.06] text-white sm:text-5xl lg:text-6xl text-balance'>
            Premium healthcare appointments, without the waiting room.
          </h1>
          <p className='max-w-xl text-base leading-7 text-white/[0.84]'>
            Choose verified specialists, compare availability, and reserve a trusted visit in minutes.
          </p>
        </div>

        <div className='flex flex-wrap items-center gap-3'>
          <a href='#speciality' className='group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-primary-dark shadow-[0_18px_34px_-22px_rgba(255,255,255,0.75)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_44px_-24px_rgba(255,255,255,0.9)]'>
            Book Appointment
            <FiArrowRight className='transition-transform duration-300 group-hover:translate-x-1' />
          </a>
          <div className='inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2.5 text-sm font-medium text-white ring-1 ring-white/16 backdrop-blur-xl'>
            <FiCalendar className='text-accent-light' />
            Same-day slots
          </div>
        </div>

        <div className='mt-1 grid w-full max-w-lg grid-cols-3 overflow-hidden rounded-lg border border-white/[0.14] bg-white/[0.075] backdrop-blur-xl'>
          {stats.map((item) => (
            <div key={item.label} className='border-r border-white/[0.12] px-4 py-3.5 text-white last:border-r-0'>
              <p className='font-display text-2xl leading-none'>{item.value}</p>
              <p className='mt-1 text-xs text-white/65'>{item.label}</p>
            </div>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.65, delay: 0.28, ease: 'easeOut' }}
        className='pointer-events-none absolute bottom-7 right-6 z-10 hidden w-[17rem] rounded-lg border border-white/[0.55] bg-white/[0.88] p-4 text-ink shadow-[0_26px_70px_-38px_rgba(11,43,38,0.8)] backdrop-blur-xl md:block lg:bottom-8 lg:right-8'
      >
        <div className='flex items-center justify-between gap-4'>
          <div>
            <p className='text-xs font-semibold uppercase text-muted'>{nextBookingSlot.caption}</p>
            <p className='mt-1 font-display text-2xl leading-none'>{nextBookingSlot.title}</p>
          </div>
          <div className='grid h-11 w-11 place-items-center rounded-lg bg-bg-tint text-primary'>
            <FiClock />
          </div>
        </div>
        <div className='mt-4 flex items-center justify-between border-t border-ink/10 pt-4'>
          <div className='flex -space-x-2'>
            <img className='h-8 w-8 rounded-full border-2 border-white object-cover' src={assets.group_profiles} alt='' />
            <span className='grid h-8 w-8 place-items-center rounded-full border-2 border-white bg-primary text-xs font-bold text-white'>+</span>
          </div>
          <div className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold ${nextBookingSlot.isOpen ? 'bg-primary/10 text-primary-dark' : 'bg-red-50 text-red-600'}`}>
            <span className={`h-2 w-2 rounded-full ${nextBookingSlot.isOpen ? 'bg-primary' : 'bg-red-500'}`} />
            {availabilityLabel}
          </div>
        </div>
      </motion.div>

      <div className='pointer-events-none absolute right-[31%] top-10 z-10 hidden rounded-lg border border-white/[0.22] bg-white/[0.12] px-4 py-3 text-sm text-white shadow-[0_18px_42px_-28px_rgba(0,0,0,0.7)] backdrop-blur-xl lg:flex items-center gap-3'>
        <FiShield className='text-accent-light' />
        Verified clinicians
      </div>
    </section>
  )
}

export default Header
