import React, { useState, useContext, useEffect } from "react";
import { AppContext } from "../context/AppContext";
import axios from 'axios'
import { toast } from 'react-toastify'
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from 'motion/react'
import { FiUser, FiMail, FiLock, FiArrowRight } from 'react-icons/fi'
import { HiBadgeCheck } from 'react-icons/hi'
import { FcGoogle } from 'react-icons/fc'

const Login = () => {

  const { backendUrl, token, setToken } = useContext(AppContext)
  const navigate = useNavigate()

  const [state, setState] = useState("Sign Up");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const onSubmitHandler = async (event) => {
    event.preventDefault();

    try {

      if (state === 'Sign Up') {

        const { data } = await axios.post(backendUrl + '/api/user/register', { name, password, email })
        if (data.success) {
          localStorage.setItem('token', data.token)
          setToken(data.token)
        } else {
          toast.error(data.message)
        }

      } else {

        const { data } = await axios.post(backendUrl + '/api/user/login', { password, email })
        if (data.success) {
          localStorage.setItem('token', data.token)
          setToken(data.token)
        } else {
          toast.error(data.message)
        }

      }

    } catch (error) {
      toast.error(error.message)
    }

  }

  const handleGoogleLogin = () => {
    // Redirects to your backend's Google OAuth entry point.
    // Wire this up to match your actual backend route, e.g. Passport.js or Google Identity Services.
    window.location.href = backendUrl + '/api/auth/google'
  }

  useEffect(() => {
    if (token) {
      navigate('/')
    }
  }, [token])

  return (
    <div className="min-h-[85vh] flex items-center justify-center relative overflow-hidden">

      {/* ambient decorative rings */}
      <svg className='absolute -top-24 -right-24 opacity-[0.06] pointer-events-none' width="360" height="360" viewBox="0 0 360 360" fill="none">
        <circle cx="180" cy="180" r="179" stroke="var(--color-primary)" strokeWidth="1" />
        <circle cx="180" cy="180" r="130" stroke="var(--color-primary)" strokeWidth="1" />
      </svg>

      <motion.form
        key={state}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        onSubmit={onSubmitHandler}
        className="flex flex-col gap-4 items-start p-8 sm:p-10 min-w-85 sm:min-w-104 bg-white border border-ink/5 rounded-3xl text-sm card-shadow relative z-10"
      >
        <span className='flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-primary bg-bg-tint px-3 py-1 rounded-full'>
          <HiBadgeCheck /> Prescripto Account
        </span>

        <p className="font-display text-2xl text-ink mt-1">
          {state === "Sign Up" ? "Create your account" : "Log in to your account"}
        </p>
        <p className='text-muted -mt-2'>Please {state === "Sign Up" ? "sign up" : "log in"} to book an appointment</p>

        <AnimatePresence>
          {state === "Sign Up" && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="w-full overflow-hidden"
            >
              <p className='text-ink/70 font-medium mb-1.5'>Full Name</p>
              <div className='flex items-center gap-2 border border-ink/15 rounded-xl px-3.5 py-2.5 focus-within:border-primary transition-colors'>
                <FiUser className='text-muted shrink-0' />
                <input
                  className="w-full outline-none text-ink"
                  type="text"
                  placeholder='Jane Doe'
                  onChange={(e) => setName(e.target.value)}
                  value={name}
                  required
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="w-full">
          <p className='text-ink/70 font-medium mb-1.5'>Email</p>
          <div className='flex items-center gap-2 border border-ink/15 rounded-xl px-3.5 py-2.5 focus-within:border-primary transition-colors'>
            <FiMail className='text-muted shrink-0' />
            <input
              className="w-full outline-none text-ink"
              type="email"
              placeholder='you@example.com'
              onChange={(e) => setEmail(e.target.value)}
              value={email}
              required
            />
          </div>
        </div>

        <div className="w-full">
          <p className='text-ink/70 font-medium mb-1.5'>Password</p>
          <div className='flex items-center gap-2 border border-ink/15 rounded-xl px-3.5 py-2.5 focus-within:border-primary transition-colors'>
            <FiLock className='text-muted shrink-0' />
            <input
              className="w-full outline-none text-ink"
              type="password"
              placeholder='••••••••'
              onChange={(e) => setPassword(e.target.value)}
              value={password}
              required
            />
          </div>
        </div>

        <button
          type="submit"
          className="group flex items-center justify-center gap-2 bg-primary text-white w-full py-3 rounded-full text-base font-semibold mt-2 hover:bg-primary-dark hover:shadow-lg hover:shadow-primary/20 transition-all duration-300"
        >
          {state === "Sign Up" ? "Create Account" : "Login"}
          <FiArrowRight className='transition-transform duration-300 group-hover:translate-x-1' />
        </button>

        <div className='flex items-center gap-3 w-full my-1'>
          <div className='h-px flex-1 bg-ink/10' />
          <span className='text-xs text-muted font-mono uppercase tracking-widest'>or</span>
          <div className='h-px flex-1 bg-ink/10' />
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          className="flex items-center justify-center gap-3 w-full py-3 rounded-full text-sm font-medium border border-ink/15 text-ink/80 hover:border-primary/40 hover:bg-bg-tint transition-all duration-300"
        >
          <FcGoogle className='text-lg' />
          Continue with Google
        </button>

        {state === "Sign Up"
          ?
          <p className='text-muted'>Already have an account?{" "}
            <span onClick={() => setState("Login")} className="text-primary font-medium cursor-pointer hover:underline"> Login here</span>
          </p>
          :
          <p className='text-muted'>Don't have an account?{" "}
            <span onClick={() => setState("Sign Up")} className="text-primary font-medium cursor-pointer hover:underline"> Sign up here</span>
          </p>
        }
      </motion.form>
    </div>
  );
};

export default Login;