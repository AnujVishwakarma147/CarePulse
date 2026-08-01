import React, { useContext, useEffect, useState } from 'react'
import { AppContext } from '../context/AppContextValue'
import { useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { HiBadgeCheck } from 'react-icons/hi'
import { FiArrowRight } from 'react-icons/fi'

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } }
}
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
}

const RelatedDoctors = ({ docId, speciality }) => {

  const { doctors } = useContext(AppContext)
  const navigate = useNavigate()
  const [relDoc, setRelDocs] = useState([])

  useEffect(() => {
    if (doctors.length > 0 && speciality) {
      const doctorsData = doctors.filter((doc) => doc.speciality === speciality && doc._id !== docId)
      setRelDocs(doctorsData)
    }
  }, [doctors, speciality, docId])

  return (
    <div className="flex flex-col items-center gap-4 py-20 text-ink">
      <span className='font-mono text-xs uppercase tracking-widest text-primary'>Related</span>
      <h1 className="font-display text-3xl md:text-4xl text-balance">More specialists nearby</h1>
      <p className="sm:w-1/3 text-center text-sm text-muted">Other trusted doctors in the same speciality.</p>

      <motion.div
        variants={container}
        initial='hidden'
        whileInView='show'
        viewport={{ once: true, amount: 0.2 }}
        className="grid w-full grid-cols-1 items-start gap-5 px-3 pt-8 sm:grid-cols-2 sm:px-0 lg:grid-cols-4 xl:grid-cols-5"
      >
        {relDoc.slice(0, 5).map((it, index) => (
          <motion.div
            variants={item}
            onClick={() => { navigate(`/appointment/${it._id}`); scrollTo(0, 0) }}
            className="group overflow-hidden rounded-2xl border border-ink/5 bg-white cursor-pointer card-shadow transition-all duration-500 hover:-translate-y-2"
            key={index}
          >
            <div className="relative h-48 overflow-hidden bg-bg-tint">
              <img className="h-full w-full object-cover object-[center_10%] transition-transform duration-500 group-hover:scale-105" src={it.image} alt={it.name} />
              <div className={`absolute top-3 right-3 flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1 rounded-full ${it.available !== false ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${it.available !== false ? 'bg-white' : 'bg-white/60'}`}></span>
                {it.available !== false ? 'Available' : 'Booked'}
              </div>
            </div>
            <div className="p-3.5">
              <div className='flex items-center gap-1.5 text-primary'>
                <HiBadgeCheck />
                <p className="truncate font-display text-base font-medium text-ink">{it.name}</p>
              </div>
              <p className="text-muted text-sm">{it.speciality}</p>
            </div>
          </motion.div>
        ))}
      </motion.div>

      <button onClick={() => { navigate('/doctors'); scrollTo(0, 0) }} className="group flex items-center gap-2 bg-bg-tint text-ink px-10 py-3.5 rounded-full mt-8 font-medium hover:bg-primary hover:text-white transition-all duration-300">
        View all doctors
        <FiArrowRight className='transition-transform duration-300 group-hover:translate-x-1' />
      </button>
    </div>
  );

}

export default RelatedDoctors
