import React from 'react'
import { specialityData } from '../assets/assets';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import PulseDivider from './PulseDivider';

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } }
}
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0 }
}

const SpecialityMenu = () => {
  return (
    <div className='flex flex-col items-center gap-4 py-20 text-ink' id='speciality'>
      <span className='font-mono text-xs uppercase tracking-widest text-primary'>Specialities</span>
      <h1 className='font-display text-3xl md:text-4xl text-balance text-center'>Find the right specialist</h1>
      <p className='sm:w-1/3 text-center text-sm text-muted'>Browse our extensive list of trusted doctors and schedule your visit hassle-free.</p>

      <motion.div
        variants={container}
        initial='hidden'
        whileInView='show'
        viewport={{ once: true, amount: 0.2 }}
        className='flex sm:justify-center gap-5 pt-8 w-full overflow-scroll'
      >
        {specialityData.map((it, index) => (
          <motion.div variants={item} key={index}>
            <Link onClick={() => scrollTo(0, 0)} className='flex flex-col items-center gap-3 text-xs cursor-pointer shrink-0 group' to={`/doctors/${it.speciality}`}>
              <div className='w-20 h-20 sm:w-28 sm:h-28 rounded-2xl bg-bg-tint flex items-center justify-center group-hover:bg-primary/10 group-hover:-translate-y-2 transition-all duration-300 card-shadow'>
                <img className='w-10 sm:w-14' src={it.image} alt="" />
              </div>
              <p className='font-medium text-ink/80 group-hover:text-primary transition-colors'>{it.speciality}</p>
            </Link>
          </motion.div>
        ))}
      </motion.div>

      <PulseDivider className='mt-8' />
    </div>
  )
}

export default SpecialityMenu;