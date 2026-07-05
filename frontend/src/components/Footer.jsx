import React from 'react'
import { motion } from 'motion/react';
import { FiPhone, FiMail, FiMapPin, FiArrowUpRight } from 'react-icons/fi';
import { FaInstagram, FaFacebookF, FaLinkedinIn, FaStethoscope } from 'react-icons/fa';
import PulseDivider from './PulseDivider';

const Footer = () => {
  return (
    <div className='w-screen ml-[calc(-50vw+50%)] mr-[calc(-50vw+50%)] px-4 sm:px-[10%] mt-32 bg-primary text-white'>
      <div className='pt-10'>
        <PulseDivider />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6 }}
        className='flex flex-col sm:grid grid-cols-[3fr_1fr_1fr] gap-14 my-14 text-sm'
      >
        {/* ----left sec---- */}
        <div>
          <div className='flex items-center gap-3 mb-5'>
            <div className='w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center'>
              <FaStethoscope className='text-accent-light text-lg' />
            </div>
            <span className='font-display text-xl text-white'>Prescripto</span>
          </div>
          <p className='w-full md:w-2/3 text-white/60 leading-6'>
            A concierge platform connecting you with verified, board-certified doctors — so booking care feels as easy as booking a table.
          </p>
          <div className='flex items-center gap-3 mt-6'>
            {[FaInstagram, FaFacebookF, FaLinkedinIn].map((Icon, i) => (
              <a key={i} href="#" className='w-9 h-9 flex items-center justify-center rounded-full bg-white/10 text-white hover:bg-accent hover:text-primary-dark transition-colors duration-300'>
                <Icon size={14} />
              </a>
            ))}
          </div>
        </div>

        {/* ----center sec---- */}
        <div>
          <p className='font-display text-lg mb-5 text-white'>Company</p>
          <ul className='flex flex-col gap-3 text-white/60'>
            {['Home', 'About us', 'Delivery', 'Privacy policy'].map((l) => (
              <li key={l} className='flex items-center gap-1.5 hover:text-accent-light transition-colors cursor-pointer w-fit group'>
                {l} <FiArrowUpRight className='opacity-0 group-hover:opacity-100 transition-opacity text-xs' />
              </li>
            ))}
          </ul>
        </div>

        {/* ----right sec---- */}
        <div>
          <p className='font-display text-lg mb-5 text-white'>Get in touch</p>
          <ul className='flex flex-col gap-3 text-white/60'>
            <li className='flex items-center gap-2'><FiPhone className='text-accent-light' /> +0-000-000-000</li>
            <li className='flex items-center gap-2'><FiMail className='text-accent-light' /> greatstackdev@gmail.com</li>
            <li className='flex items-center gap-2'><FiMapPin className='text-accent-light' /> Available worldwide</li>
          </ul>
        </div>
      </motion.div>

      {/* ---------Copyright Text--------- */}
      <div className='border-t border-white/10'>
        <p className='py-6 text-xs text-center text-white/50 font-mono tracking-wide'>© 2026 PRESCRIPTO — ALL RIGHTS RESERVED</p>
      </div>
    </div>
  )
}

export default Footer;