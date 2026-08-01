import React, { useContext, useEffect } from 'react'
import { AdminContext } from '../../context/AdminContextValue'
import { motion } from 'motion/react'

const DoctorsList = () => {
  const { doctors, aToken, getAllDoctors, changeAvailability } = useContext(AdminContext)

  useEffect(() => {
    if (aToken) {
      getAllDoctors()
    }
  }, [aToken, getAllDoctors])

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="m-5 md:m-8 w-full max-w-6xl"
    >
      <div className="mb-6">
        <p className="text-xs font-mono font-medium tracking-widest text-primary uppercase mb-1">Directory</p>
        <h1 className="text-2xl font-display text-ink">All Doctors</h1>
      </div>

      <div className="flex flex-nowrap gap-5 overflow-x-auto pt-2 pb-4">
        {doctors && doctors.map((item, index) => {
          if (!item) return null;

          return (
            <motion.div
              whileHover={{ y: -5 }}
              className="w-64 shrink-0 border border-ink/5 rounded-2xl overflow-hidden bg-white card-shadow hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 flex flex-col"
              key={index}
            >
              <div className='bg-bg-tint overflow-hidden'>
                <img className="w-full h-64 object-cover object-top hover:scale-105 transition-transform duration-500" src={item.image} alt={item.name} />
              </div>

              <div className="p-5 flex flex-col flex-1">
                <p className="text-ink font-display text-lg">{item.name}</p>
                <p className="text-muted text-sm mb-4">{item.speciality}</p>

                <div className="flex items-center justify-between mt-auto pt-4 border-t border-ink/5">
                  <span className={`text-sm font-semibold flex items-center gap-1.5 ${item?.available ? 'text-green-600' : 'text-red-500'}`}>
                    <span className={`w-2 h-2 rounded-full ${item?.available ? 'bg-green-500' : 'bg-red-500'}`}></span>
                    {item?.available ? 'Available' : 'Unavailable'}
                  </span>

                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={item?.available || false}
                      onChange={() => changeAvailability(item._id)}
                    />
                    <div className="w-9 h-5 bg-red-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-ink/10 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-green-500"></div>
                  </label>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}

export default DoctorsList
