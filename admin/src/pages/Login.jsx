import React, { useContext, useState } from 'react'
import { AdminContext } from '../context/AdminContext'
import { DoctorContext } from '../context/DoctorContext'
import axios from 'axios'
import { toast } from 'react-toastify'
import { motion } from 'framer-motion'
import { FiMail, FiLock, FiArrowRight, FiShield, FiUser, FiEye, FiEyeOff } from 'react-icons/fi'

const Field = ({ icon, label, children }) => (
  <div className="flex-1 flex flex-col gap-1.5 w-full">
    <p className="text-sm font-medium text-slate-600">{label}</p>
    <div className="relative">
      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">{icon}</span>
      {children}
    </div>
  </div>
)

const inputCls = "w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-xl bg-slate-50/50 text-slate-800 placeholder:text-slate-400 outline-none focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all duration-200"

const Login = () => {
  const [state, setState] = useState('Admin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false) 
  
  const { setAToken, backendUrl } = useContext(AdminContext)
  const { setDToken } = useContext(DoctorContext)

  const onSubmitHandler = async (event) => {
    event.preventDefault()
    try {
      if (state === 'Admin') {
        const { data } = await axios.post(backendUrl + '/api/admin/login', { email, password })
        if (data.success) {
          localStorage.setItem('aToken', data.token)
          setAToken(data.token);
        } else {
          toast.error(data.message)
        }
      } else {
        const { data } = await axios.post(backendUrl + '/api/doctor/login', { email, password })
        if (data.success) {
          localStorage.setItem('dToken', data.token)
          setDToken(data.token);
        } else {
          toast.error(data.message)
        }
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  return (
    <div className='min-h-[80vh] flex items-center justify-center p-5 z-10'>
      <motion.form 
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        onSubmit={onSubmitHandler} 
        className='flex flex-col gap-6 m-auto items-start p-8 sm:p-10 min-w-85 sm:min-w-96 bg-white border border-slate-100 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)]'
      >
        <div className='w-full text-center mb-2'>
          <div className='w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 text-primary text-xl'>
            {state === 'Admin' ? <FiShield /> : <FiUser />}
          </div>
          <p className='text-2xl font-semibold text-slate-800'>
            <span className='text-primary'>{state}</span> Login
          </p>
          <p className='text-sm text-slate-500 mt-1'>Please sign in to continue</p>
        </div>

        <Field icon={<FiMail />} label="Email Address">
          <input onChange={(e) => setEmail(e.target.value)} value={email} className={inputCls} type="email" placeholder="admin@prescripto.com" required />
        </Field>

        <div className="flex-1 flex flex-col gap-1.5 w-full">
          <p className="text-sm font-medium text-slate-600">Password</p>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"><FiLock /></span>
            <input 
              onChange={(e) => setPassword(e.target.value)} 
              value={password} 
              className={inputCls} 
              type={showPassword ? "text" : "password"} 
              placeholder="••••••••" 
              required 
            />
            <span 
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer hover:text-slate-600 transition-colors"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FiEyeOff /> : <FiEye />}
            </span>
          </div>
        </div>

        <motion.button 
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          className='flex items-center justify-center gap-2 bg-primary hover:bg-blue-700 text-white w-full py-3 rounded-xl text-base font-medium transition-colors shadow-[0_4px_14px_0_rgba(95,111,255,0.39)]'
        >
          Login <FiArrowRight />
        </motion.button>

        <div className='w-full text-center mt-2'>
          {state === 'Admin' ? (
            <p className='text-sm text-slate-500'>Doctor Login? <span className='text-primary font-medium hover:underline cursor-pointer transition-all' onClick={() => setState('Doctor')}>Click here</span></p>
          ) : (
            <p className='text-sm text-slate-500'>Admin Login? <span className='text-primary font-medium hover:underline cursor-pointer transition-all' onClick={() => setState('Admin')}>Click here</span></p>
          )}
        </div>
      </motion.form>
    </div>
  )
}

export default Login