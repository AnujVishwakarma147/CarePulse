import React, { useContext, useEffect, useState } from 'react'
import { DoctorContext } from '../../context/DoctorContextValue'
import { AppContext } from '../../context/AppContextValue'
import axios from 'axios'
import { toast } from 'react-toastify'
import { motion } from 'motion/react'
import { FiEdit2, FiCheck, FiMapPin, FiDollarSign, FiInfo, FiStar, FiCamera } from 'react-icons/fi'

const DoctorProfile = () => {
  const { dToken, profileData, setProfileData, getProfileData, backendUrl } = useContext(DoctorContext)
  const { currency } = useContext(AppContext)
  const [isEdit, setIsEdit] = useState(false)
  const [profileImage, setProfileImage] = useState(null)

  const handleProfileImage = (event) => {
    const file = event.target.files?.[0]
    if (file && file.size > 10 * 1024 * 1024) {
      toast.error('Image size zyada hai. Please 10 MB se kam size ki image upload karein.')
      event.target.value = ''
      setProfileImage(null)
      return
    }
    setProfileImage(file || null)
  }

  const updateProfile = async () => {
    try {
      const updateData = new FormData()
      updateData.append('address', JSON.stringify(profileData.address))
      updateData.append('fees', profileData.fees)
      updateData.append('available', profileData.available)
      if (profileImage) updateData.append('image', profileImage)

      const { data } = await axios.post(backendUrl + '/api/doctor/update-profile', updateData, { headers: { dToken } })
      if (data.success) {
        toast.success(data.message)
        setProfileImage(null)
        setIsEdit(false)
        getProfileData()
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  useEffect(() => {
    if (dToken) getProfileData()
  }, [dToken, getProfileData])

  const inputStyle = "w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 text-slate-800 outline-none focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all"

  return profileData && (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className='m-5 md:m-8 w-full max-w-4xl'
    >
      <div className='flex flex-col md:flex-row gap-6'>
        
        {/* Profile Image Card */}
        <div className='shrink-0'>
          <div className='relative w-full sm:w-64 h-auto aspect-square rounded-2xl overflow-hidden bg-primary/5 border border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)]'>
            <img className='w-full h-full object-cover object-[center_18%]' src={profileImage ? URL.createObjectURL(profileImage) : profileData.image} alt="Doctor Profile" />
            {isEdit && (
              <label htmlFor='doctor-profile-image' className='absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-950/45 text-white cursor-pointer opacity-0 hover:opacity-100 transition-opacity'>
                <FiCamera className='text-3xl' />
                <span className='text-sm font-semibold'>Change photo</span>
              </label>
            )}
            <input
              id='doctor-profile-image'
              type='file'
              accept='image/jpeg,image/png,image/webp'
              hidden
              onChange={handleProfileImage}
            />
          </div>
          
          <div className='mt-4 flex items-center justify-center gap-2 bg-white px-4 py-2.5 border border-slate-100 rounded-xl shadow-sm'>
            <input 
              onChange={() => isEdit && setProfileData(prev => ({ ...prev, available: !prev.available }))} 
              checked={profileData.available} 
              type="checkbox" 
              className='w-4 h-4 accent-primary cursor-pointer' 
              disabled={!isEdit}
            />
            <label className={`font-medium ${profileData.available ? 'text-green-600' : 'text-slate-400'}`}>
              {profileData.available ? 'Currently Available' : 'Not Available'}
            </label>
          </div>
        </div>

        {/* Profile Info Card */}
        <div className='flex-1 border border-slate-100 rounded-2xl p-6 md:p-8 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]'>
          
          <div className='flex justify-between items-start mb-2'>
            <h1 className='flex items-center gap-2 text-3xl font-bold text-slate-800'>{profileData.name}</h1>
            <button 
              onClick={isEdit ? updateProfile : () => setIsEdit(true)} 
              className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-medium transition-all ${
                isEdit ? 'bg-green-600 text-white hover:bg-green-700 shadow-md shadow-green-600/20' : 'bg-primary text-white hover:bg-blue-700 shadow-md shadow-primary/20'
              }`}
            >
              {isEdit ? <><FiCheck /> Save</> : <><FiEdit2 /> Edit</>}
            </button>
          </div>

          <div className='flex items-center gap-2 mt-1 text-slate-600 font-medium'>
            <p>{profileData.degree} - {profileData.speciality}</p>
            <span className='px-3 py-1 bg-slate-100 text-slate-700 text-xs rounded-full border border-slate-200 flex items-center gap-1'>
              <FiStar className='text-amber-500' /> {profileData.experience}
            </span>
          </div>

          <div className='mt-8'>
            <p className='flex items-center gap-2 text-sm font-semibold text-slate-800 mb-2 uppercase tracking-wide'><FiInfo className='text-primary'/> About</p>
            <p className='text-sm text-slate-600 leading-relaxed max-w-2xl'>
              {profileData.about}
            </p>
          </div>

          <div className='grid sm:grid-cols-2 gap-6 mt-8 pt-8 border-t border-slate-100'>
            <div>
              <p className='flex items-center gap-2 text-sm font-semibold text-slate-800 mb-3 uppercase tracking-wide'><FiDollarSign className='text-green-600'/> Appointment Fee</p>
              <div className='flex items-center gap-1 text-slate-800 font-medium text-lg'>
                {currency} 
                {isEdit ? (
                  <input type="number" onChange={(e) => setProfileData(prev => ({ ...prev, fees: e.target.value }))} value={profileData.fees} className={`${inputStyle} max-w-30 ml-2`} />
                ) : (
                  <span className='text-2xl font-bold'>{profileData.fees}</span>
                )}
              </div>
            </div>

            <div>
              <p className='flex items-center gap-2 text-sm font-semibold text-slate-800 mb-3 uppercase tracking-wide'><FiMapPin className='text-red-500'/> Clinic Address</p>
              <div className='text-sm text-slate-600 flex flex-col gap-2'>
                {isEdit ? (
                  <>
                    <input type="text" onChange={(e) => setProfileData(prev => ({ ...prev, address: { ...prev.address, line1: e.target.value } }))} value={profileData.address.line1} className={inputStyle} placeholder="Address Line 1" />
                    <input type="text" onChange={(e) => setProfileData(prev => ({ ...prev, address: { ...prev.address, line2: e.target.value } }))} value={profileData.address.line2} className={inputStyle} placeholder="Address Line 2" />
                  </>
                ) : (
                  <>
                    <p>{profileData.address.line1}</p>
                    <p>{profileData.address.line2}</p>
                  </>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
    </motion.div>
  )
}

export default DoctorProfile
