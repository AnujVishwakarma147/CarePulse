import React, { useCallback, useContext, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AppContext } from '../context/AppContextValue'
import { motion } from 'motion/react'
import { HiBadgeCheck, HiFilter } from 'react-icons/hi'

const specialities = [
  'General physician',
  'Gynecologist',
  'Dermatologist',
  'Pediatricians',
  'Neurologist',
  'Gastroenterologist',
  'Eye Specialist',
  'Cardiologist',
  'Dentist',
  'ENT Specialist',
  'Orthopedic Surgeon',
  'Psychiatrist',
  'Urologist',
]

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } }
}
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
}

const Doctors = () => {

  const { speciality } = useParams()

  const [filterDoc, setFilterDoc] = useState([])
  const [showFilter, setShowFilter] = useState(false)
  const navigate = useNavigate()
  const { doctors, doctorsError, getDoctorsData } = useContext(AppContext)

  const applyFilter = useCallback(() => {
    if (speciality) {
      setFilterDoc(doctors.filter(doc => doc.speciality === speciality))
    } else {
      setFilterDoc(doctors)
    }
  }, [doctors, speciality])

  useEffect(() => {
    applyFilter()
  }, [applyFilter])

  return (
    <div className='py-10'>
      <span className='font-mono text-xs uppercase tracking-widest text-primary'>Directory</span>
      <h1 className='font-display text-3xl md:text-4xl text-ink mt-2'>Browse our specialists</h1>
      <p className='text-muted mt-2'>Filter by speciality to find the right doctor for your visit.</p>

      <div className='flex flex-col sm:flex-row items-start gap-6 mt-8'>

        <button
          className={`flex items-center gap-2 py-2 px-4 rounded-full text-sm font-medium border transition-all sm:hidden ${showFilter ? 'bg-primary text-white border-primary' : 'border-ink/15 text-ink/70'}`}
          onClick={() => setShowFilter(prev => !prev)}
        >
          <HiFilter /> Filters
        </button>

        <div className={`flex-col gap-3 text-sm min-w-56 ${showFilter ? 'flex' : 'hidden sm:flex'}`}>
              <p
                onClick={() => navigate('/doctors')}
                className={`w-[94vw] sm:w-auto px-4 py-2.5 rounded-xl border transition-all cursor-pointer font-medium ${!speciality ? 'bg-primary text-white border-primary' : 'border-ink/10 text-ink/70 hover:border-primary/40 hover:text-primary'}`}
              >
                All Doctors
              </p>
              {specialities.map((s) => (
                <p
                  key={s}
                  onClick={() => speciality === s ? navigate('/doctors') : navigate(`/doctors/${s}`)}
                  className={`w-[94vw] sm:w-auto px-4 py-2.5 rounded-xl border transition-all cursor-pointer font-medium ${speciality === s ? 'bg-primary text-white border-primary' : 'border-ink/10 text-ink/70 hover:border-primary/40 hover:text-primary'}`}
                >
                  {s}
                </p>
              ))}
        </div>

        <motion.div
          variants={container}
          initial='hidden'
          animate='show'
          className='w-full grid grid-cols-auto auto-rows-fr gap-5 gap-y-8'
        >
          {filterDoc.map((it, index) => {
            const isAvailable = it.available !== false
            return (
            <motion.div
              variants={item}
              onClick={() => navigate(`/appointment/${it._id}`)}
              className="h-full bg-white border border-ink/5 rounded-2xl overflow-hidden cursor-pointer card-shadow hover:-translate-y-2 transition-all duration-500 group flex flex-col"
              key={index}
            >
              <div className="relative h-48 bg-bg-tint overflow-hidden shrink-0">
                <img className="w-full h-full object-cover object-[center_10%] group-hover:scale-105 transition-transform duration-500" src={it.image} alt={it.name} />
                <div className={`absolute top-3 right-3 flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1 rounded-full ${isAvailable ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${isAvailable ? 'bg-white' : 'bg-white/60'}`}></span>
                  {isAvailable ? 'Available' : 'Booked'}
                </div>
              </div>
              <div className="h-16 px-4 py-2 flex flex-col justify-center">
                <div className='flex items-center gap-1.5 text-primary min-w-0'>
                  <HiBadgeCheck className='shrink-0' />
                  <p className="text-ink text-lg font-medium font-display truncate">{it.name}</p>
                </div>
                <p className="text-muted text-sm">{it.speciality}</p>
              </div>
            </motion.div>
            )
          })}
          {doctorsError && <div className='col-span-full rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-700'><p>{doctorsError}</p><button type='button' onClick={getDoctorsData} className='mt-4 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white'>Retry</button></div>}
          {!doctorsError && !filterDoc.length && <p className='col-span-full rounded-2xl border border-dashed border-ink/15 p-8 text-center text-muted'>No doctors found for this speciality.</p>}
        </motion.div>
      </div>
    </div>
  )
}

export default Doctors;
