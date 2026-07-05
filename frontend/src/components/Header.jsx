import React from 'react'
import { assets } from '../assets/assets'
import { motion } from 'motion/react'
import { FiArrowRight } from 'react-icons/fi'
import { HiBadgeCheck } from 'react-icons/hi'

const Header = () => {
  return (
    <div className='relative overflow-hidden flex flex-col md:flex-row flex-wrap bg-linear-to-br from-primary-dark via-primary to-primary-light rounded-3xl px-6 md:px-10 lg:px-20'>
      {/* decorative rings — quiet, medical monitor echo */}
      <svg className='absolute -top-12 -right-12 opacity-20 pointer-events-none hidden sm:block' width="320" height="320" viewBox="0 0 320 320" fill="none">
        <circle cx="160" cy="160" r="159" stroke="white" strokeWidth="1" />
        <circle cx="160" cy="160" r="119" stroke="white" strokeWidth="1" />
      </svg>

      {/* ----Left Side */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className='md:w-1/2 flex flex-col items-start justify-center gap-5 py-12 m-auto md:py-[7vw] relative z-10'
      >
        <span className='flex items-center gap-2 bg-white/15 text-white text-xs font-mono uppercase tracking-widest px-4 py-1.5 rounded-full'>
          <HiBadgeCheck className='text-accent-light text-base' /> Trusted by 25,000+ patients
        </span>

        <p className='font-display text-4xl md:text-5xl lg:text-6xl text-white leading-[1.1] text-balance'>
          Book appointments with doctors you can <span className='italic font-light'>actually</span> trust.
        </p>

        <div className='flex flex-col md:flex-row items-start md:items-center gap-3 text-white/90 text-sm font-light'>
          <img className='w-28' src={assets.group_profiles} alt="" />
          <p>Browse verified specialists and lock in a visit <br className='hidden sm:block' />
            in under two minutes.</p>
        </div>

        <a href="#speciality" className='group flex items-center gap-2 bg-white px-7 py-3.5 rounded-full text-primary-dark text-sm font-semibold shadow-lg shadow-black/10 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300'>
          Book Appointment
          <FiArrowRight className='transition-transform duration-300 group-hover:translate-x-1' />
        </a>
      </motion.div>

      {/* ----right Side */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, delay: 0.15, ease: 'easeOut' }}
        className='md:w-1/2 relative z-10'
      >
        <img className='w-full md:absolute bottom-0 h-auto rounded-2xl' src={assets.header_img} alt="" />

        <div className='hidden md:flex animate-float-slow absolute top-8 -left-6 items-center gap-3 bg-white rounded-2xl px-5 py-4 card-shadow'>
          <img className='w-10 h-10 rounded-full border-2 border-white object-cover' src={assets.group_profiles} alt="" />
          <div>
            <p className='font-display text-lg text-ink leading-none'>4.9 / 5</p>
            <p className='text-xs text-muted font-mono mt-1'>from verified visits</p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default Header;