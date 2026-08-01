import React, { useContext, useEffect, useState } from "react";
import { AppContext } from "../context/AppContextValue";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "axios";
import { motion } from "motion/react";
import { FiPhone, FiMapPin, FiCalendar, FiUser, FiArrowRight } from "react-icons/fi";
import { HiBadgeCheck } from "react-icons/hi";
import Avatar from "../components/Avatar";

const CompleteProfile = () => {
  const { token, userData, loadUserProfileData, backendUrl } = useContext(AppContext);
  const navigate = useNavigate();

  const [phone, setPhone] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [gender, setGender] = useState("Male");
  const [dob, setDob] = useState("");
  const [loading, setLoading] = useState(false);

  // If someone lands here without being logged in, send them to login instead
  useEffect(() => {
    if (!token) {
      navigate('/login', { replace: true });
    }
  }, [navigate, token]);

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("name", userData?.name || "");
      formData.append("phone", phone);
      formData.append("address", JSON.stringify({ line1, line2 }));
      formData.append("gender", gender);
      formData.append("dob", dob);

      const { data } = await axios.post(backendUrl + '/api/user/update-profile', formData, { headers: { token } });

      if (data.success) {
        toast.success("Profile completed");
        await loadUserProfileData();
        navigate('/');
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Connection error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-stretch">
      <div className="w-full grid grid-cols-1 lg:grid-cols-[1fr_1.3fr] rounded-3xl overflow-hidden card-shadow my-8">

        {/* ---------- left: progress / context panel ---------- */}
        <div className="hidden lg:flex flex-col justify-center gap-10 relative overflow-hidden bg-linear-to-br from-primary-dark via-primary to-primary-light px-14 py-16">
          <svg className="absolute -bottom-16 -left-16 opacity-10 pointer-events-none" width="280" height="280" viewBox="0 0 280 280" fill="none">
            <circle cx="140" cy="140" r="139" stroke="white" strokeWidth="1" />
          </svg>

          <div className="relative z-10 flex items-center gap-3">
            <Avatar name={userData?.name} email={userData?.email} image={userData?.image} size="w-12 h-12" className="ring-2 ring-white/30" />
            <div>
              <p className="text-white font-medium">{userData?.name}</p>
              <p className="text-white/60 text-sm">{userData?.email}</p>
            </div>
          </div>

          <div className="relative z-10 flex flex-col gap-6">
            <p className="font-display text-3xl text-white leading-snug text-balance">
              One last step before <span className="italic font-light">booking</span>.
            </p>
            <p className="text-white/70 text-sm leading-6 max-w-80">
              A few details help your doctor's office reach you and keep your records accurate — this only takes a minute.
            </p>
          </div>

          <div className="relative z-10 flex items-center gap-3 text-xs text-white/60 font-mono uppercase tracking-widest">
            <span className="text-white">Google Sign-In</span>
            <div className="w-6 h-px bg-white/30" />
            <span className="text-white">Contact details</span>
            <div className="w-6 h-px bg-white/20" />
            <span>Ready to book</span>
          </div>
        </div>

        {/* ---------- right: form ---------- */}
        <div className="flex items-center justify-center bg-white px-6 sm:px-12 py-14">
          <motion.form
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            onSubmit={onSubmitHandler}
            className="flex flex-col gap-5 w-full max-w-md"
          >
            <span className='flex items-center gap-2 font-mono text-[11px] uppercase text-primary bg-bg-tint px-3 py-1 rounded-full w-fit'>
              <HiBadgeCheck /> Complete your profile
            </span>

            <p className="font-display text-2xl text-ink">Contact details</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className='text-ink/70 mb-1.5 text-sm'>Phone <span className="text-primary">*</span></p>
                <div className='flex items-center gap-2 border border-ink/15 rounded-xl px-3.5 py-2.5 focus-within:border-primary/50 transition-colors'>
                  <FiPhone className='text-muted' />
                  <input className="w-full outline-none" type="tel" placeholder="98765 43210" onChange={(e) => setPhone(e.target.value)} value={phone} required />
                </div>
              </div>

              <div>
                <p className='text-ink/70 mb-1.5 text-sm'>Date of birth <span className="text-primary">*</span></p>
                <div className='flex items-center gap-2 border border-ink/15 rounded-xl px-3.5 py-2.5 focus-within:border-primary/50 transition-colors'>
                  <FiCalendar className='text-muted' />
                  <input className="w-full outline-none" type="date" onChange={(e) => setDob(e.target.value)} value={dob} required />
                </div>
              </div>
            </div>

            <div>
              <p className='text-ink/70 mb-1.5 text-sm'>Address line 1 <span className="text-primary">*</span></p>
              <div className='flex items-center gap-2 border border-ink/15 rounded-xl px-3.5 py-2.5 focus-within:border-primary/50 transition-colors'>
                <FiMapPin className='text-muted' />
                <input className="w-full outline-none" type="text" placeholder="Street name and number" onChange={(e) => setLine1(e.target.value)} value={line1} required />
              </div>
            </div>

            <div>
              <p className='text-ink/70 mb-1.5 text-sm'>Address line 2</p>
              <div className='flex items-center gap-2 border border-ink/15 rounded-xl px-3.5 py-2.5 focus-within:border-primary/50 transition-colors'>
                <FiMapPin className='text-muted' />
                <input className="w-full outline-none" type="text" placeholder="Apartment, suite, unit, etc. (optional)" onChange={(e) => setLine2(e.target.value)} value={line2} />
              </div>
            </div>

            <div>
              <p className='text-ink/70 mb-1.5 text-sm'>Gender <span className="text-primary">*</span></p>
              <div className='flex items-center gap-2 border border-ink/15 rounded-xl px-3.5 py-2.5 focus-within:border-primary/50 transition-colors'>
                <FiUser className='text-muted' />
                <select className="w-full outline-none bg-transparent" value={gender} onChange={(e) => setGender(e.target.value)}>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="group flex items-center justify-center gap-2 bg-primary text-white w-full py-3 rounded-full font-semibold mt-2 hover:bg-primary-dark disabled:opacity-60 transition-colors"
            >
              {loading ? 'Saving...' : 'Complete Profile'}
              {!loading && <FiArrowRight className='transition-transform duration-300 group-hover:translate-x-1' />}
            </button>

            <p className='text-muted text-sm text-center cursor-pointer' onClick={() => navigate('/')}>
              Skip for now
            </p>
          </motion.form>
        </div>
      </div>
    </div>
  );
};

export default CompleteProfile;
