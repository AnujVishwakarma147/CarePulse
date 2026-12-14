import React, { useState, useContext, useEffect, useRef } from "react";
import { AppContext } from "../context/AppContextValue";
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from 'motion/react';
import { FiUser, FiMail, FiLock, FiArrowRight, FiClock, FiShield, FiCalendar, FiKey, FiEye, FiEyeOff } from 'react-icons/fi';
import { HiBadgeCheck } from 'react-icons/hi';
import { FcGoogle } from 'react-icons/fc';

const highlights = [
  {
    icon: HiBadgeCheck,
    title: 'Managed specialists',
    desc: 'Doctor profiles are created and managed through role-protected admin access.'
  },
  {
    icon: FiClock,
    title: 'Book in minutes',
    desc: 'Pick a slot that works and confirm instantly — no phone calls, no waiting rooms.'
  },
  {
    icon: FiShield,
    title: 'Your data, protected',
    desc: 'Passwords are hashed and account data is protected by authenticated API access.'
  },
  {
    icon: FiCalendar,
    title: 'Manage anywhere',
    desc: 'Reschedule, cancel, or review past visits from any device, any time.'
  }
];

const authModes = ['Login', 'Sign Up'];

const Login = () => {
  const { backendUrl, setToken } = useContext(AppContext);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const googleCallbackHandledRef = useRef(false);

  // 'Sign Up' | 'Login' | 'Forgot' | 'Reset'
  const [state, setState] = useState(searchParams.get('mode') === 'login' ? 'Login' : 'Sign Up');

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [resetEmail, setResetEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [otpCooldown, setOtpCooldown] = useState(0);

  // State to toggle password visibility
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (otpCooldown <= 0) return;
    const timer = setInterval(() => setOtpCooldown(prev => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [otpCooldown]);

  useEffect(() => {
    const mode = searchParams.get('mode');
    if (mode === 'login') {
      setState('Login');
    } else if (mode === 'signup') {
      setState('Sign Up');
    }
  }, [searchParams]);

  // Exchange the short-lived, one-time Google callback code for a session token.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const googleCode = params.get('code');
    const googleError = params.get('error');

    if (googleCode) {
      if (googleCallbackHandledRef.current) return;
      googleCallbackHandledRef.current = true;

      // Remove the one-time code immediately so StrictMode or a rerender
      // cannot submit the same exchange request again.
      navigate('/login?mode=login', { replace: true });

      axios.post(`${backendUrl}/api/auth/google/exchange`, { code: googleCode })
        .then(({ data }) => {
          if (!data.success) throw new Error(data.message)
          localStorage.setItem('userSession', 'active')
          setToken('cookie')
          toast.success('Logged in with Google')
          navigate('/', { replace: true })
        })
        .catch(error => {
          toast.error(error.response?.data?.message || error.message || 'Google login failed')
        })
    } else if (googleError) {
      if (googleCallbackHandledRef.current) return;
      googleCallbackHandledRef.current = true;
      toast.error('Google login failed. Please try again.');
      navigate('/login?mode=login', { replace: true });
    }
  }, [backendUrl, navigate, setToken]);

  const setAuthMode = (mode) => {
    setState(mode);
    setOtp("");
    setNewPassword("");
    setConfirmPassword("");
    setResetToken("");
    setResetEmail("");
    setSearchParams({ mode: mode === 'Login' ? 'login' : 'signup' }, { replace: true });
  };

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      if (state === 'Sign Up') {
        const { data } = await axios.post(`${backendUrl}/api/user/register`, { name, password, email });
        if (data.success) {
          localStorage.setItem('userSession', 'active');
          setToken('cookie');
          toast.success("Account created!");
          navigate('/');
        } else {
          toast.error(data.message);
        }

      } else if (state === 'Login') {
        const { data } = await axios.post(`${backendUrl}/api/user/login`, { password, email });
        if (data.success) {
          localStorage.setItem('userSession', 'active');
          setToken('cookie');
          toast.success("Logged in successfully");
          navigate('/');
        } else if (data.code === 'PASSWORD_SETUP_REQUIRED') {
          setState('Forgot');
          setOtp("");
          setResetToken("");
          setResetEmail("");
          toast.info("Verify your email to set a password for this Google account.");
        } else {
          toast.error(data.message);
        }

      } else if (state === 'Forgot') {
        if (otpCooldown > 0) {
          setLoading(false);
          return
        }
        const { data } = await axios.post(`${backendUrl}/api/password-reset/user/request`, { email });
        if (data.success) {
          toast.success("OTP sent to your email — valid for 10 minutes");
          setResetEmail(email);
          setState('Reset');
          setOtpCooldown(30);
        } else {
          toast.error(data.message);
        }

      } else if (state === 'Reset') {
        if (newPassword !== confirmPassword) {
          toast.error("Passwords do not match");
          setLoading(false);
          return
        }

        if (!resetToken) {
          // Step 1 of Reset: verify the OTP first to get a reset token
          const { data } = await axios.post(`${backendUrl}/api/password-reset/user/verify`, { email: resetEmail, otp });
          if (data.success) {
            setResetToken(data.resetToken);
            toast.success("OTP verified — now set your new password");
          } else {
            toast.error(data.message);
          }
        } else {
          // Step 2 of Reset: actually change the password
          const { data } = await axios.post(
            `${backendUrl}/api/password-reset/user/reset`,
            { email: resetEmail, newPassword, confirmPassword, resetToken }
          );
          if (data.success) {
            toast.success("Password changed — please log in");
            setAuthMode('Login');
            setPassword("");
            setOtp("");
            setNewPassword("");
            setConfirmPassword("");
            setResetToken("");
          } else {
            toast.error(data.message);
          }
        }
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Connection error");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = `${backendUrl}/api/auth/google`;
  };

  const titles = {
    'Sign Up': 'Create your account',
    'Login': 'Log in to your account',
    'Forgot': 'Reset your password',
    'Reset': resetToken ? 'Choose a new password' : 'Enter the OTP we sent you'
  };

  const buttonLabels = {
    'Sign Up': 'Create Account',
    'Login': 'Login',
    'Forgot': 'Send OTP',
    'Reset': resetToken ? 'Reset Password' : 'Verify OTP'
  };

  return (
    <div className="min-h-[85vh] flex items-stretch">
      <div className="w-full grid grid-cols-1 lg:grid-cols-2 rounded-3xl overflow-hidden card-shadow my-8">

        {/* ---------- left panel: brand + trust highlights ---------- */}
        <div className="hidden lg:flex flex-col justify-center gap-10 relative overflow-hidden bg-linear-to-br from-primary-dark via-primary to-primary-light px-14 py-16">
          <svg className="absolute -top-16 -right-16 opacity-10 pointer-events-none" width="280" height="280" viewBox="0 0 280 280" fill="none">
            <circle cx="140" cy="140" r="139" stroke="white" strokeWidth="1" />
          </svg>

          <div className="relative z-10 flex items-center gap-2">
            <span className="font-display text-2xl text-white tracking-tight">CarePulse</span>
          </div>

          <div className="relative z-10 flex flex-col gap-8">
            <p className="font-display text-3xl text-white leading-snug text-balance">
              Care that fits <span className="italic font-light">your</span> schedule.
            </p>

            <div className="flex flex-col gap-6">
              {highlights.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex items-start gap-4">
                  <div className="w-10 h-10 shrink-0 rounded-xl bg-white/10 flex items-center justify-center">
                    <Icon className="text-accent-light text-lg" />
                  </div>
                  <div>
                    <p className="text-white font-medium">{title}</p>
                    <p className="text-white/60 text-sm mt-0.5 leading-5">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ---------- right panel: form ---------- */}
        <div className="flex items-center justify-center bg-white px-6 sm:px-12 py-14">
          <form onSubmit={onSubmitHandler} className="flex flex-col gap-4 w-full max-w-90">

            <span className='flex items-center gap-2 font-mono text-[11px] uppercase text-primary bg-bg-tint px-3 py-1 rounded-full w-fit'>
              <HiBadgeCheck /> CarePulse Account
            </span>

            {(state === "Sign Up" || state === "Login") && (
              <div className="grid grid-cols-2 rounded-full border border-ink/10 bg-bg-tint p-1">
                {authModes.map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setAuthMode(mode)}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${state === mode
                      ? 'bg-white text-primary card-shadow'
                      : 'text-muted hover:text-primary'
                      }`}
                  >
                    {mode === 'Sign Up' ? 'Create Account' : 'Login'}
                  </button>
                ))}
              </div>
            )}

            <AnimatePresence mode="wait">
              <motion.p
                key={state}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.15 }}
                className="font-display text-2xl text-ink"
              >
                {titles[state]}
              </motion.p>
            </AnimatePresence>

            {state === "Forgot" && (
              <p className="-mt-2 text-sm text-muted">
                Enter your account email and we’ll send a verification code so you can set a password and sign in either way.
              </p>
            )}

            {state === "Sign Up" && (
              <div className="w-full">
                <p className='text-ink/70 mb-1.5 text-sm'>Full Name</p>
                <div className='flex items-center gap-2 border border-ink/15 rounded-xl px-3.5 py-2.5 focus-within:border-primary/50 transition-colors'>
                  <FiUser className='text-muted' />
                  <input className="w-full outline-none" type="text" onChange={(e) => setName(e.target.value)} value={name} required />
                </div>
              </div>
            )}

            {(state === "Sign Up" || state === "Login" || state === "Forgot") && (
              <div className="w-full">
                <p className='text-ink/70 mb-1.5 text-sm'>Email</p>
                <div className='flex items-center gap-2 border border-ink/15 rounded-xl px-3.5 py-2.5 focus-within:border-primary/50 transition-colors'>
                  <FiMail className='text-muted' />
                  <input className="w-full outline-none" type="email" onChange={(e) => setEmail(e.target.value)} value={email} required />
                </div>
              </div>
            )}

            {(state === "Sign Up" || state === "Login") && (
              <div className="w-full">
                <div className="flex items-center justify-between mb-1.5">
                  <p className='text-ink/70 text-sm'>Password</p>
                  {state === "Login" && (
                    <button
                      type="button"
                      onClick={() => setState('Forgot')}
                      className="text-xs text-primary hover:text-primary-dark font-medium"
                    >
                      Forgot your password?
                    </button>
                  )}
                </div>
                {/* Updated Password Field with Toggle */}
                <div className='flex items-center gap-2 border border-ink/15 rounded-xl px-3.5 py-2.5 focus-within:border-primary/50 transition-colors'>
                  <FiLock className='text-muted' />
                  <input className="w-full outline-none" type={showPassword ? "text" : "password"} onChange={(e) => setPassword(e.target.value)} value={password} required />
                  <button 
                    type="button" 
                    onClick={() => setShowPassword(!showPassword)} 
                    className="text-muted hover:text-ink transition-colors focus:outline-none"
                  >
                    {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                  </button>
                </div>
              </div>
            )}

            {state === "Reset" && !resetToken && (
              <div className="w-full">
                <p className='text-ink/70 mb-1.5 text-sm'>OTP sent to {resetEmail}</p>
                <div className='flex items-center gap-2 border border-ink/15 rounded-xl px-3.5 py-2.5 focus-within:border-primary/50 transition-colors'>
                  <FiKey className='text-muted' />
                  <input className="w-full outline-none tracking-widest" type="text" inputMode="numeric" maxLength={6} onChange={(e) => setOtp(e.target.value)} value={otp} required />
                </div>
              </div>
            )}

            {state === "Reset" && resetToken && (
              <>
                <div className="w-full">
                  <p className='text-ink/70 mb-1.5 text-sm'>New Password</p>
                  {/* Updated New Password Field with Toggle */}
                  <div className='flex items-center gap-2 border border-ink/15 rounded-xl px-3.5 py-2.5 focus-within:border-primary/50 transition-colors'>
                    <FiLock className='text-muted' />
                    <input className="w-full outline-none" type={showPassword ? "text" : "password"} onChange={(e) => setNewPassword(e.target.value)} value={newPassword} required />
                    <button 
                      type="button" 
                      onClick={() => setShowPassword(!showPassword)} 
                      className="text-muted hover:text-ink transition-colors focus:outline-none"
                    >
                      {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                    </button>
                  </div>
                </div>
                <div className="w-full">
                  <p className='text-ink/70 mb-1.5 text-sm'>Confirm Password</p>
                  {/* Updated Confirm Password Field with Toggle */}
                  <div className='flex items-center gap-2 border border-ink/15 rounded-xl px-3.5 py-2.5 focus-within:border-primary/50 transition-colors'>
                    <FiLock className='text-muted' />
                    <input className="w-full outline-none" type={showPassword ? "text" : "password"} onChange={(e) => setConfirmPassword(e.target.value)} value={confirmPassword} required />
                    <button 
                      type="button" 
                      onClick={() => setShowPassword(!showPassword)} 
                      className="text-muted hover:text-ink transition-colors focus:outline-none"
                    >
                      {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                    </button>
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading || (state === 'Forgot' && otpCooldown > 0)}
              className="group flex items-center justify-center gap-2 bg-primary text-white w-full py-3 rounded-full font-semibold mt-2 hover:bg-primary-dark disabled:opacity-60 transition-colors"
            >
              {loading
                ? 'Please wait...'
                : (state === 'Forgot' && otpCooldown > 0)
                  ? `Resend in ${otpCooldown}s`
                  : buttonLabels[state]}
              {!loading && !(state === 'Forgot' && otpCooldown > 0) && <FiArrowRight className='transition-transform duration-300 group-hover:translate-x-1' />}
            </button>

            {(state === "Sign Up" || state === "Login") && (
              <>
                <div className="flex items-center gap-3 text-xs text-muted my-1">
                  <div className="h-px flex-1 bg-ink/10" />
                  or
                  <div className="h-px flex-1 bg-ink/10" />
                </div>

                <button type="button" onClick={handleGoogleLogin} className="flex items-center justify-center gap-3 w-full py-3 rounded-full border border-ink/15 hover:bg-gray-50 transition-colors">
                  <FcGoogle /> Continue with Google
                </button>
              </>
            )}

            <p className='text-muted text-sm text-center mt-1'>
              {state === "Sign Up" && (
                <span className="cursor-pointer" onClick={() => setAuthMode("Login")}>Already have an account? <span className="text-primary font-medium">Login here</span></span>
              )}
              {state === "Login" && (
                <span className="cursor-pointer" onClick={() => setAuthMode("Sign Up")}>Don't have an account? <span className="text-primary font-medium">Sign up here</span></span>
              )}
              {(state === "Forgot" || state === "Reset") && (
                <span className="cursor-pointer" onClick={() => setAuthMode("Login")}>Back to <span className="text-primary font-medium">Login</span></span>
              )}
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
