import React from 'react'
import { assets } from '../assets/assets';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { FiArrowRight } from 'react-icons/fi';

const Banner = () => {

  const navigate = useNavigate()

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className='relative overflow-hidden flex bg-linear-to-br from-primary-dark via-primary to-primary-light rounded-3xl px-6 sm:px-10 md:px-14 lg:px-16 my-24 md:mx-10'
    >
      <svg className='absolute -bottom-16 -left-16 opacity-10 pointer-events-none' width="280" height="280" viewBox="0 0 280 280" fill="none">
        <circle cx="140" cy="140" r="139" stroke="white" strokeWidth="1" />
      </svg>

      {/* ----left side---- */}
      <div className='flex-1 py-10 sm:py-12 md:py-16 lg:py-20 lg:pl-5 relative z-10 flex flex-col justify-center'>
        <div className='font-display text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-white text-balance'>
          <p>Book your appointment</p>
          <p className='mt-2 italic font-light'>with 100+ trusted doctors</p>
        </div>
        <button onClick={() => { navigate('/login'); scrollTo(0, 0) }} className='group flex items-center gap-2 bg-white text-sm sm:text-base text-primary-dark font-semibold px-8 py-3.5 rounded-full mt-7 w-fit hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300'>
          Create account
          <FiArrowRight className='transition-transform duration-300 group-hover:translate-x-1' />
        </button>
      </div>

      {/* ----right side---- */}
      <div className='hidden md:flex md:w-1/2 lg:w-92.5 items-end justify-end relative z-10'>
        <img className='w-full h-auto max-h-90 lg:max-h-105 object-contain object-bottom' src={assets.appointment_img} alt="" />
      </div>

    </motion.div>
  )
}

export default Banner;