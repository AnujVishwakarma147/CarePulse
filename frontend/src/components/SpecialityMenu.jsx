import React from 'react'
import { specialityData } from '../assets/assets';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { FiArrowRight, FiShield } from 'react-icons/fi';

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
    <section className='relative w-screen ml-[calc(-50vw+50%)] mr-[calc(-50vw+50%)] overflow-hidden bg-[linear-gradient(180deg,#f8fbfa_0%,#eef6f3_100%)] py-14 text-ink md:py-16' id='speciality'>
      <div className='absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-primary/20 to-transparent' />
      <div className='absolute -left-24 top-14 h-64 w-64 rounded-full bg-primary/8 blur-3xl' />
      <div className='absolute -right-20 bottom-12 h-72 w-72 rounded-full bg-accent/10 blur-3xl' />

      <div className='relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='flex flex-col gap-5 md:flex-row md:items-end md:justify-between'>
          <div>
            <div className='inline-flex items-center gap-2 rounded-full border border-primary/10 bg-white/70 px-3.5 py-2 text-xs font-semibold uppercase tracking-widest text-primary shadow-sm'>
              <FiShield className='text-accent' />
              Specialities
            </div>
            <h1 className='mt-4 max-w-2xl font-display text-3xl leading-tight text-ink md:text-4xl'>Find care by speciality</h1>
            <p className='mt-3 max-w-2xl text-sm leading-6 text-muted'>Browse verified departments, compare specialists, and move straight into appointment slots.</p>
          </div>

          <div className='hidden rounded-lg border border-ink/10 bg-white/75 px-4 py-3 shadow-[0_18px_50px_-34px_rgba(11,43,38,0.5)] backdrop-blur md:block'>
            <p className='font-display text-2xl leading-none text-primary'>{specialityData.length}</p>
            <p className='mt-1 text-xs font-semibold uppercase tracking-widest text-muted'>Care categories</p>
          </div>
        </div>

        <motion.div
          variants={container}
          initial='hidden'
          whileInView='show'
          viewport={{ once: true, amount: 0.2 }}
          className='mt-8 flex gap-3.5 overflow-x-auto pb-4 pr-8'
        >
          {specialityData.map((it, index) => (
            <motion.div variants={item} key={it.speciality}>
              <Link onClick={() => scrollTo(0, 0)} className='group relative flex h-40 w-36 shrink-0 flex-col justify-between overflow-hidden rounded-lg border border-white bg-white/82 p-3.5 shadow-[0_18px_48px_-38px_rgba(11,43,38,0.7)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:bg-white hover:shadow-[0_24px_60px_-40px_rgba(11,43,38,0.85)]' to={`/doctors/${it.speciality}`}>
                <div className='absolute inset-x-0 top-0 h-1 bg-linear-to-r from-primary via-accent to-primary-light opacity-0 transition-opacity duration-300 group-hover:opacity-100' />
                <div className='flex h-14 w-14 items-center justify-center rounded-lg bg-bg-tint ring-1 ring-primary/8 transition-all duration-300 group-hover:bg-primary group-hover:ring-primary'>
                  <img className='w-8 transition-all duration-300 group-hover:scale-110 group-hover:brightness-0 group-hover:invert' src={it.image} alt="" />
                </div>
                <div>
                  <p className='min-h-9 text-[13px] font-semibold leading-4 text-ink transition-colors group-hover:text-primary'>{it.speciality}</p>
                  <div className='mt-3 flex items-center gap-2 text-xs font-medium text-muted group-hover:text-primary'>
                    Browse <FiArrowRight className='transition-transform duration-300 group-hover:translate-x-1' />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>

        <div className='mt-6 h-px w-full bg-linear-to-r from-transparent via-primary/15 to-transparent' />
      </div>
    </section>
  )
}

export default SpecialityMenu;
