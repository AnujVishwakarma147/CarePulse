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
      className='relative mx-auto my-18 w-full max-w-[92rem] overflow-hidden rounded-3xl bg-primary-dark px-6 shadow-[0_28px_78px_-58px_rgba(11,43,38,0.95)] ring-1 ring-white/40 sm:px-9 md:px-12 lg:px-16'
    >
      <div className='absolute inset-0 bg-[linear-gradient(115deg,#082f2a_0%,#126b62_54%,#239b8f_100%)]' />
      <div className='absolute -left-[7.5rem] bottom-[-3rem] h-[19rem] w-[19rem] rounded-full border border-white/10' />
      <div className='absolute left-[4.5rem] top-16 hidden h-[7.5rem] w-[7.5rem] rounded-full border border-white/10 md:block' />
      <div className='absolute right-0 top-0 h-full w-1/2 bg-[radial-gradient(circle_at_58%_36%,rgba(244,197,80,0.13),transparent_34%)]' />

      <div className='relative z-10 grid min-h-[360px] items-center gap-8 md:grid-cols-[1.16fr_0.84fr]'>
        <div className='py-12 sm:py-14 lg:py-16'>
          <div className='max-w-4xl font-body text-4xl font-semibold leading-tight tracking-normal text-white sm:text-5xl lg:text-[3.15rem] text-balance'>
            <p>Book Appointment</p>
            <p className='font-semibold'>With 100+ Trusted Doctors</p>
          </div>

          <p className='mt-6 max-w-xl text-base leading-7 text-white/76'>
            Create your patient account and start booking care faster.
          </p>

          <button onClick={() => { navigate('/login?mode=signup'); scrollTo(0, 0) }} className='group mt-9 inline-flex w-fit items-center gap-3 rounded-full bg-white px-8 py-3.5 text-base font-semibold text-primary-dark shadow-[0_24px_50px_-30px_rgba(255,255,255,0.85)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_28px_58px_-30px_rgba(255,255,255,1)]'>
            Create account
            <FiArrowRight className='transition-transform duration-300 group-hover:translate-x-1' />
          </button>
        </div>

        <div className='relative hidden h-full items-end justify-end md:flex'>
          <img className='relative z-10 h-full max-h-[410px] w-full object-contain object-bottom drop-shadow-[0_24px_34px_rgba(0,0,0,0.18)]' src={assets.appointment_img} alt="" />
        </div>
      </div>

    </motion.div>
  )
}

export default Banner;
