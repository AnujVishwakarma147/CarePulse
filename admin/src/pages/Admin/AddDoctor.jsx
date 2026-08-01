import React, { useContext, useState } from 'react'
import { motion } from 'motion/react'
import {
  FiUser, FiMail, FiLock, FiClock,
  FiBookOpen, FiMapPin, FiFileText, FiUploadCloud, FiArrowRight
} from 'react-icons/fi'
import { AdminContext } from '../../context/AdminContextValue'
import { toast } from 'react-toastify'
import axios from 'axios'

const Field = ({ icon, label, children }) => (
  <div className="flex-1 flex flex-col gap-1.5">
    <p className="text-sm font-medium text-ink/70">{label}</p>
    <div className="relative">
      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">{icon}</span>
      {children}
    </div>
  </div>
)

const inputCls =
  "w-full pl-10 pr-3 py-2.5 border border-ink/15 rounded-xl bg-bg-tint/50 text-ink placeholder:text-muted outline-none focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all duration-200"

const AddDoctor = () => {

  const [docImg, setDocImg] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [experience, setExperience] = useState('1 Year')
  const [fees, setFees] = useState('')
  const [about, setAbout] = useState('')
  const [speciality, setSpeciality] = useState('General physician')
  const [degree, setDegree] = useState('')
  const [address1, setAddress1] = useState('')
  const [address2, setAddress2] = useState('')

  const { backendUrl, aToken } = useContext(AdminContext)

  const handleDoctorImage = (event) => {
    const file = event.target.files?.[0]
    if (file && file.size > 10 * 1024 * 1024) {
      toast.error('Image size zyada hai. Please 10 MB se kam size ki image upload karein.')
      event.target.value = ''
      setDocImg(false)
      return
    }
    setDocImg(file || false)
  }

  const onSubmitHandler = async (event) => {
    event.preventDefault()

    try {
      if (!docImg) {
        return toast.error('Image not selected')
      }

      const formData = new FormData()

      formData.append('image', docImg)
      formData.append('name', name)
      formData.append('email', email)
      formData.append('password', password)
      formData.append('experience', experience)
      formData.append('fees', Number(fees))
      formData.append('about', about)
      formData.append('speciality', speciality)
      formData.append('degree', degree)
      formData.append('address', JSON.stringify({ line1: address1, line2: address2 }))

      const { data } = await axios.post(backendUrl + '/api/admin/add-doctor', formData, { headers: { aToken } })
      if (data.success) {
        toast.success(data.message)
        setDocImg(false)
        setName('')
        setPassword('')
        setEmail('')
        setAddress1('')
        setAddress2('')
        setDegree('')
        setAbout('')
        setFees('')
      } else {
        toast.error(data.message)
      }

    } catch (error) {
      toast.error(error.message)
      console.log(error)
    }
  }

  return (
    <form onSubmit={onSubmitHandler} className="m-5 md:m-8 w-full max-w-4xl">

      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-5"
      >
        <p className="text-xs font-mono font-medium tracking-widest text-primary uppercase">Directory</p>
        <h1 className="text-2xl font-display text-ink mt-1">Add Doctor</h1>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08 }}
        className="bg-white px-6 py-8 md:px-10 md:py-10 border border-ink/5 rounded-2xl card-shadow w-full max-h-[80vh] overflow-y-auto"
      >
        <div className="flex items-center gap-5 mb-8 pb-8 border-b border-ink/5">
          <label htmlFor="doc-img" className="cursor-pointer group">
            <div className="relative w-20 h-20 rounded-2xl bg-bg-tint grid place-items-center overflow-hidden ring-1 ring-ink/10 group-hover:ring-primary/40 transition-all duration-200">
              {docImg ? (
                <img className="w-full h-full object-cover" src={URL.createObjectURL(docImg)} alt="" />
              ) : (
                <FiUploadCloud className="text-2xl text-primary" />
              )}
            </div>
          </label>
          <input onChange={handleDoctorImage} type="file" id="doc-img" accept="image/jpeg,image/png,image/webp" hidden />
          <div>
            <p className="text-ink font-medium">Upload doctor picture</p>
            <p className="text-muted text-sm">PNG or JPG, square image looks best</p>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row items-start gap-10">
          {/* ------left side------- */}
          <div className="w-full lg:flex-1 flex flex-col gap-5">

            <Field icon={<FiUser />} label="Doctor Name">
              <input onChange={(e) => setName(e.target.value)} value={name} className={inputCls} type="text" placeholder="Name" required />
            </Field>

            <Field icon={<FiMail />} label="Doctor Email">
              <input onChange={(e) => setEmail(e.target.value)} value={email} className={inputCls} type="email" placeholder="Email" required />
            </Field>

            <Field icon={<FiLock />} label="Doctor Password">
              <input onChange={(e) => setPassword(e.target.value)} value={password} className={inputCls} type="password" placeholder="Password" required />
            </Field>

            <Field icon={<FiClock />} label="Experience">
              <select onChange={(e) => setExperience(e.target.value)} value={experience} className={`${inputCls} appearance-none`}>
                <option value="1 Year">1 Year</option>
                <option value="2 Year">2 Year</option>
                <option value="3 Year">3 Year</option>
                <option value="4 Year">4 Year</option>
                <option value="5 Year">5 Year</option>
                <option value="6 Year">6 Year</option>
                <option value="7 Year">7 Year</option>
                <option value="8 Year">8 Year</option>
                <option value="9 Year">9 Year</option>
                <option value="10 Year">10 Year</option>
              </select>
            </Field>

            <Field icon={<span className="font-semibold">₹</span>} label="Fees">
              <input onChange={(e) => setFees(e.target.value)} value={fees} className={inputCls} type="number" placeholder="Consultation fee" required />
            </Field>

          </div>
          {/* -----right-side------- */}
          <div className="w-full lg:flex-1 flex flex-col gap-5">

            <div className="flex-1 flex flex-col gap-1.5">
              <p className="text-sm font-medium text-ink/70">Speciality</p>
              <select onChange={(e) => setSpeciality(e.target.value)} value={speciality} className="w-full px-3.5 py-2.5 border border-ink/15 rounded-xl bg-bg-tint/50 text-ink outline-none focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all duration-200">
                <option value="General physician">General physician</option>
                <option value="Gynecologist">Gynecologist</option>
                <option value="Dermatologist">Dermatologist</option>
                <option value="Pediatricians">Pediatricians</option>
                <option value="Neurologist">Neurologist</option>
                <option value="Gastroenterologist">Gastroenterologist</option>
                <option value="Eye Specialist">Eye Specialist</option>
                <option value="Cardiologist">Cardiologist</option>
                <option value="Dentist">Dentist</option>
                <option value="ENT Specialist">ENT Specialist</option>
                <option value="Orthopedic Surgeon">Orthopedic Surgeon</option>
                <option value="Psychiatrist">Psychiatrist</option>
                <option value="Urologist">Urologist</option>
              </select>
            </div>

            <Field icon={<FiBookOpen />} label="Education">
              <input onChange={(e) => setDegree(e.target.value)} value={degree} className={inputCls} type="text" placeholder="Education" required />
            </Field>

            <div className="flex-1 flex flex-col gap-1.5">
              <p className="text-sm font-medium text-ink/70">Address</p>
              <div className="flex flex-col gap-2.5">
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"><FiMapPin /></span>
                  <input onChange={(e) => setAddress1(e.target.value)} value={address1} className={inputCls} type="text" placeholder="Address line 1" required />
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"><FiMapPin /></span>
                  <input onChange={(e) => setAddress2(e.target.value)} value={address2} className={inputCls} type="text" placeholder="Address line 2" required />
                </div>
              </div>
            </div>

          </div>
        </div>

        <div className="mt-6">
          <p className="text-sm font-medium text-ink/70 mb-1.5 flex items-center gap-1.5"><FiFileText /> About Doctor</p>
          <textarea
            onChange={(e) => setAbout(e.target.value)}
            value={about}
            className="w-full px-4 py-3 border border-ink/15 rounded-xl bg-bg-tint/50 outline-none focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all duration-200 resize-none"
            placeholder="Write a short bio about the doctor"
            rows={5}
            required
          />
        </div>

        <motion.button
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark px-8 py-3 mt-6 text-white font-medium rounded-full transition-colors duration-200 shadow-lg shadow-primary/20"
        >
          Add Doctor <FiArrowRight />
        </motion.button>

      </motion.div>
    </form>
  )
}

export default AddDoctor
