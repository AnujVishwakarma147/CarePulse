import React, { useContext, useEffect, useMemo, useState } from 'react'
import { FiSearch } from 'react-icons/fi'
import { AdminContext } from '../../context/AdminContextValue'
import { motion } from 'motion/react'

const DoctorsList = () => {
  const { doctors, aToken, backendUrl, getAllDoctors, changeAvailability } = useContext(AdminContext)
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (aToken) {
      getAllDoctors()
    }
  }, [aToken, getAllDoctors])

  const filteredDoctors = useMemo(() => doctors.filter(doctor =>
    `${doctor.name} ${doctor.speciality}`.toLowerCase().includes(search.trim().toLowerCase())
  ), [doctors, search])

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="m-5 md:m-8 w-full max-w-6xl"
    >
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
        <p className="text-xs font-mono font-medium tracking-widest text-primary uppercase mb-1">Directory</p>
        <h1 className="text-2xl font-display text-ink">All Doctors</h1>
        </div>
        <label className="relative block w-full sm:max-w-sm">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search doctor or speciality" className="w-full rounded-xl border border-ink/10 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-primary/40" />
        </label>
      </div>

      <div className="grid grid-cols-1 gap-5 pt-2 pb-4 sm:grid-cols-2 xl:grid-cols-3">
        {filteredDoctors.map((item) => {
          if (!item) return null;

          return (
            <motion.div
              whileHover={{ y: -5 }}
              className="w-full min-w-0 border border-ink/5 rounded-2xl overflow-hidden bg-white card-shadow hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 flex flex-col"
              key={item._id}
            >
              <div className='flex h-64 items-center justify-center overflow-hidden bg-bg-tint'>
                <img loading="lazy" decoding="async" className="h-full w-full object-cover object-[center_18%]" src={`${backendUrl}/api/doctor/${item._id}/image`} alt={item.name} />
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
        {!filteredDoctors.length && <p className="col-span-full rounded-xl border border-dashed border-ink/15 p-8 text-center text-sm text-muted">No doctors match this search.</p>}
      </div>
    </motion.div>
  )
}

export default DoctorsList
