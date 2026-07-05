import React from 'react'
import { assets } from '../assets/assets'
import { motion } from 'motion/react'
import { FiMapPin, FiPhone, FiMail, FiArrowRight } from 'react-icons/fi'

const Contact = () => {
  return (
    <div className='py-8'>

      <div className='text-center'>
        <span className='font-mono text-xs uppercase tracking-widest text-primary'>Get in touch</span>
        <p className='font-display text-3xl md:text-4xl text-ink mt-2'>Contact <span className='italic font-light'>Us</span></p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6 }}
        className='my-14 flex flex-col md:flex-row items-center gap-12 mb-28 text-sm'
      >
        <img className='w-full md:max-w-90 rounded-2xl card-shadow' src={assets.contact_image} alt="" />

        <div className='flex flex-col justify-center items-start gap-8 md:w-2/4'>

          <div className='flex flex-col gap-4 w-full'>
            <p className='font-display text-lg text-ink'>Our Office</p>
            <div className='flex items-start gap-3 text-muted'>
              <FiMapPin className='text-primary text-lg mt-0.5 shrink-0' />
              <p>00000 Willms Station<br />Suite 000, Washington, USA</p>
            </div>
            <div className='flex items-center gap-3 text-muted'>
              <FiPhone className='text-primary text-lg shrink-0' />
              <p>(000) 000-0000</p>
            </div>
            <div className='flex items-center gap-3 text-muted'>
              <FiMail className='text-primary text-lg shrink-0' />
              <p>greatstackdev@gmail.com</p>
            </div>
          </div>

          <div className='w-full h-px bg-ink/10' />

          <div className='flex flex-col gap-3 w-full'>
            <p className='font-display text-lg text-ink'>Careers at Prescripto</p>
            <p className='text-muted'>Learn more about our teams and job openings.</p>
            <button className='group flex items-center gap-2 w-fit bg-primary text-white px-8 py-3.5 rounded-full font-medium mt-2 hover:bg-primary-dark hover:shadow-lg hover:shadow-primary/20 transition-all duration-300'>
              Explore Jobs
              <FiArrowRight className='transition-transform duration-300 group-hover:translate-x-1' />
            </button>
          </div>

        </div>
      </motion.div>
    </div>
  )
}
export default Contact