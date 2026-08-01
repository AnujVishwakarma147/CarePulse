import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContextValue";
import { motion } from "motion/react";
import { HiBadgeCheck } from "react-icons/hi";
import { FiArrowRight, FiMapPin, FiStar } from "react-icons/fi";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } }
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

const TopDoctors = () => {

  const navigate = useNavigate();

  const { doctors, currencySymbol } = useContext(AppContext)
  const featuredDoctors = doctors.slice(0, 8)

  return (
    <section className="relative py-14 text-ink md:py-16">
      <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <span className='font-mono text-xs uppercase tracking-widest text-primary'>Our network</span>
          <h1 className="mt-3 font-display text-3xl leading-tight md:text-4xl text-balance">Top doctors to book</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted">A curated list of trusted doctors with fast availability and verified profiles.</p>
        </div>
        <button onClick={() => { navigate('/doctors'); scrollTo(0, 0) }} className="group inline-flex w-fit items-center gap-2 rounded-full border border-ink/10 bg-white px-5 py-2.5 text-sm font-semibold text-ink shadow-sm transition-all duration-300 hover:border-primary/30 hover:text-primary hover:shadow-[0_18px_42px_-30px_rgba(11,43,38,0.45)]">
          View all doctors
          <FiArrowRight className='transition-transform duration-300 group-hover:translate-x-1' />
        </button>
      </div>

      <motion.div
        variants={container}
        initial='hidden'
        whileInView='show'
        viewport={{ once: true, amount: 0.1 }}
        className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
      >
        {featuredDoctors.map((it, index) => {
          const isAvailable = it.available !== false

          return (
          <motion.div
            variants={item}
            onClick={() => { navigate(`/appointment/${it._id}`); scrollTo(0, 0) }}
            className="group cursor-pointer overflow-hidden rounded-lg border border-ink/8 bg-white shadow-[0_20px_58px_-44px_rgba(11,43,38,0.9)] transition-all duration-500 hover:-translate-y-1 hover:border-primary/20 hover:shadow-[0_28px_72px_-48px_rgba(11,43,38,1)]"
            key={it._id || index}
          >
            <div className="relative aspect-[5/3.6] overflow-hidden bg-bg-tint">
              <img className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105" src={it.image} alt="" />
              <div className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-primary-dark/70 to-transparent" />
              <div className={`absolute top-3 right-3 flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${isAvailable ? 'bg-white/90 text-primary-dark' : 'bg-red-50 text-red-600'}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${isAvailable ? 'bg-primary' : 'bg-red-500'}`}></span>
                {isAvailable ? 'Available' : 'Booked'}
              </div>
              <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-primary-dark backdrop-blur">
                <FiStar className="fill-accent-light text-accent-light" />
                4.9
              </div>
            </div>
            <div className="p-3.5">
              <div className='flex items-start justify-between gap-3'>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-primary">
                <HiBadgeCheck />
                    <p className="truncate font-display text-base font-medium text-ink">{it.name}</p>
                  </div>
                  <p className="mt-1 text-xs text-muted">{it.speciality}</p>
                </div>
                <p className="shrink-0 font-display text-base text-primary">{currencySymbol}{it.fees}</p>
              </div>
              <div className="mt-3 flex items-center gap-2 border-t border-ink/8 pt-3 text-xs text-muted">
                <FiMapPin className="text-primary" />
                <span className="truncate">{it.address?.line2 || 'Clinic visit'}</span>
              </div>
            </div>
          </motion.div>
          )
        })}
      </motion.div>
    </section>
  );
};

export default TopDoctors;
