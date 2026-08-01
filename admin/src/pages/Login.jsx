import React, { useContext, useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AdminContext } from '../context/AdminContextValue'
import { DoctorContext } from '../context/DoctorContextValue'
import axios from 'axios'
import { toast } from 'react-toastify'
import { motion } from 'motion/react'
import { FiMail, FiLock, FiArrowRight, FiShield, FiUser, FiEye, FiEyeOff, FiKey } from 'react-icons/fi'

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
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const pathRole = pathname.startsWith('/doctor') ? 'Doctor' : 'Admin'
  const [state, setState] = useState(pathRole)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false) 
  const [mode, setMode] = useState('login')
  const [otp, setOtp] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [loading, setLoading] = useState(false)
  
  const { setAToken, backendUrl } = useContext(AdminContext)
  const { setDToken } = useContext(DoctorContext)

  useEffect(() => {
    setState(pathRole)
    setMode('login')
    setEmail('')
    setPassword('')
    setOtp('')
    setConfirmPassword('')
    setResetToken('')
  }, [pathRole])

  const onSubmitHandler = async (event) => {
    event.preventDefault()
    const cleanEmail = email.trim().toLowerCase()
    const cleanPassword = password.trim()

    try {
      setLoading(true)
      const role = state.toLowerCase()

      if (mode === 'request') {
        const { data } = await axios.post(`${backendUrl}/api/password-reset/${role}/request`, { email: cleanEmail })
        if (data.success) {
          toast.success(data.message)
          setMode('verify')
        } else toast.error(data.message)
        return
      }

      if (mode === 'verify') {
        const { data } = await axios.post(`${backendUrl}/api/password-reset/${role}/verify`, { email: cleanEmail, otp })
        if (data.success) {
          toast.success(data.message)
          setResetToken(data.resetToken)
          setMode('reset')
        } else toast.error(data.message)
        return
      }

      if (mode === 'reset') {
        const { data } = await axios.post(`${backendUrl}/api/password-reset/${role}/reset`, {
          email: cleanEmail,
          newPassword: cleanPassword,
          confirmPassword: confirmPassword.trim(),
          resetToken
        })
        if (data.success) {
          toast.success(data.message)
          setMode('login')
          setPassword('')
          setConfirmPassword('')
          setOtp('')
        } else toast.error(data.message)
        return
      }

      if (state === 'Admin') {
        const { data } = await axios.post(backendUrl + '/api/admin/login', { email: cleanEmail, password: cleanPassword })
        if (data.success) {
          sessionStorage.removeItem('dToken')
          setDToken('')
          sessionStorage.setItem('aToken', data.token)
          setAToken(data.token);
          navigate('/admin-dashboard', { replace: true })
        } else {
          toast.error(data.message)
        }
      } else {
        const { data } = await axios.post(backendUrl + '/api/doctor/login', { email: cleanEmail, password: cleanPassword })
        if (data.success) {
          sessionStorage.removeItem('aToken')
          setAToken('')
          sessionStorage.setItem('dToken', data.token)
          setDToken(data.token);
          navigate('/doctor-dashboard', { replace: true })
        } else {
          toast.error(data.message)
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message)
    } finally {
      setLoading(false)
    }
  }

  const switchRole = (nextRole) => {
    navigate(nextRole === 'Doctor' ? '/doctor-login' : '/admin-login', { replace: true })
    setState(nextRole)
    setMode('login')
    setEmail('')
    setPassword('')
    setOtp('')
    setConfirmPassword('')
    setResetToken('')
  }

  const modeTitle = mode === 'login' ? 'Login' : mode === 'request' ? 'Forgot Password' : mode === 'verify' ? 'Verify OTP' : 'New Password'
  const buttonText = mode === 'login' ? 'Login' : mode === 'request' ? 'Send OTP' : mode === 'verify' ? 'Verify OTP' : 'Change Password'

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
            <span className='text-primary'>{state}</span> {modeTitle}
          </p>
          <p className='text-sm text-slate-500 mt-1'>{mode === 'login' ? 'Please sign in to continue' : mode === 'request' ? 'OTP will be sent to your registered email' : mode === 'verify' ? 'Enter the 6-digit OTP from your email' : 'Create a strong new password'}</p>
        </div>

        <Field icon={<FiMail />} label="Email Address">
          <input onChange={(e) => setEmail(e.target.value)} value={email} className={inputCls} type="email" placeholder={state === 'Admin' ? 'admin@CarePulse.com' : 'doctor@example.com'} required disabled={mode === 'verify' || mode === 'reset'} />
        </Field>

        {mode === 'verify' && (
          <Field icon={<FiKey />} label="6-digit OTP">
            <input onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} value={otp} className={inputCls} inputMode="numeric" placeholder="000000" minLength={6} required />
          </Field>
        )}

        {(mode === 'login' || mode === 'reset') && (
        <div className="flex-1 flex flex-col gap-1.5 w-full">
          <p className="text-sm font-medium text-slate-600">{mode === 'reset' ? 'New Password' : 'Password'}</p>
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
        )}

        {mode === 'reset' && (
          <Field icon={<FiLock />} label="Confirm Password">
            <input onChange={(e) => setConfirmPassword(e.target.value)} value={confirmPassword} className={inputCls} type="password" placeholder="••••••••" minLength={8} required />
          </Field>
        )}

        {mode === 'login' && (
          <button type='button' onClick={() => setMode('request')} className='self-end -mt-4 text-sm font-medium text-primary hover:underline'>Forgot password?</button>
        )}

        <motion.button 
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          disabled={loading}
          className='flex items-center justify-center gap-2 bg-primary hover:bg-blue-700 text-white w-full py-3 rounded-xl text-base font-medium transition-colors shadow-[0_4px_14px_0_rgba(95,111,255,0.39)] disabled:opacity-60'
        >
          {loading ? 'Please wait...' : buttonText} <FiArrowRight />
        </motion.button>

        <div className='w-full text-center mt-2'>
          {mode !== 'login' ? (
            <p className='text-sm text-slate-500'>Remember your password? <span className='text-primary font-medium hover:underline cursor-pointer' onClick={() => setMode('login')}>Back to login</span></p>
          ) : state === 'Admin' ? (
            <p className='text-sm text-slate-500'>Doctor Login? <span className='text-primary font-medium hover:underline cursor-pointer transition-all' onClick={() => switchRole('Doctor')}>Click here</span></p>
          ) : (
            <p className='text-sm text-slate-500'>Admin Login? <span className='text-primary font-medium hover:underline cursor-pointer transition-all' onClick={() => switchRole('Admin')}>Click here</span></p>
          )}
        </div>
      </motion.form>
    </div>
  )
}

export default Login
