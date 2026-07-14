import { useContext, useState } from "react";
import { AppContext } from "../context/AppContext";
import { toast } from "react-toastify";
import axios from "axios";
import { motion } from "motion/react";
import { FiUpload, FiMail, FiPhone, FiMapPin, FiEdit2, FiCheck, FiUser, FiCalendar } from "react-icons/fi";
import Avatar from "../components/Avatar";

const MyProfile = () => {

  const { userData, setUserData, token, backendUrl, loadUserProfileData } = useContext(AppContext)

  const [isEdit, setIsEdit] = useState(false);
  const [image, setImage] = useState(false)

  const updateUserProfileData = async () => {
    try {

      const formData = new FormData();
      formData.append("name", userData.name);
      formData.append("phone", userData.phone);
      formData.append("address", JSON.stringify(userData.address));
      formData.append("gender", userData.gender);
      formData.append("dob", userData.dob);
      image && formData.append("image", image);

      const { data } = await axios.post(backendUrl + '/api/user/update-profile', formData, { headers: { token } })
      if (data.success) {
        toast.success(data.message)
        await loadUserProfileData()
        setIsEdit(false)
        setImage(false)
      } else {
        toast.error(data.message)
      }

    } catch (error) {
      console.log(error);
      toast.error(error.message)
    }
  }

  return userData && (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-2xl mx-auto py-10"
    >
      <div className="bg-white border border-ink/5 rounded-3xl card-shadow p-8 sm:p-10">

        {/* ----avatar + name---- */}
        <div className="flex flex-col items-center text-center gap-4 pb-8 border-b border-ink/10">
          {
            isEdit
              ? <label htmlFor="image" className="cursor-pointer group">
                <div className="relative w-32 h-32">
                  {(image || userData.image)
                    ? <img className="w-32 h-32 rounded-full object-cover ring-4 ring-bg-tint group-hover:opacity-75 transition-opacity" src={image ? URL.createObjectURL(image) : userData.image} alt="" />
                    : <Avatar name={userData.name} size="w-32 h-32" textSize="text-4xl" className="ring-4 ring-bg-tint group-hover:opacity-75 transition-opacity" />
                  }
                  <div className="absolute inset-0 flex items-center justify-center bg-ink/0 group-hover:bg-ink/20 rounded-full transition-colors">
                    <FiUpload className="text-white opacity-0 group-hover:opacity-100 text-xl transition-opacity" />
                  </div>
                </div>
                <input onChange={(e) => setImage(e.target.files[0])} type="file" id="image" hidden />
              </label>
              : <Avatar name={userData.name} image={userData.image} size="w-32 h-32" textSize="text-4xl" className="ring-4 ring-bg-tint" />
          }

          {
            isEdit
              ? <input
                className="font-display text-2xl text-ink text-center border-b-2 border-primary/30 focus:border-primary outline-none bg-transparent px-2 py-1"
                type="text"
                value={userData.name}
                onChange={(e) => setUserData(prev => ({ ...prev, name: e.target.value }))}
              />
              : <p className="font-display text-2xl text-ink">{userData.name}</p>
          }
          <span className="font-mono text-xs uppercase tracking-widest text-primary bg-bg-tint px-3 py-1 rounded-full">Patient Account</span>
        </div>

        {/* ----contact info---- */}
        <div className="pt-8">
          <p className="font-mono text-xs uppercase tracking-widest text-muted mb-4">Contact Information</p>

          <div className="flex flex-col gap-4 text-sm">
            <div className="flex items-center gap-3">
              <FiMail className="text-primary shrink-0" />
              <p className="text-ink">{userData.email}</p>
            </div>

            <div className="flex items-center gap-3">
              <FiPhone className="text-primary shrink-0" />
              {
                isEdit
                  ? <input className="bg-bg-tint rounded-lg px-3 py-1.5 flex-1 outline-none focus:ring-2 focus:ring-primary/30" type="text" value={userData.phone} onChange={(e) => setUserData(prev => ({ ...prev, phone: e.target.value }))} />
                  : <p className="text-ink">{userData.phone}</p>
              }
            </div>

            <div className="flex items-start gap-3">
              <FiMapPin className="text-primary shrink-0 mt-1" />
              {
                isEdit
                  ? <div className="flex flex-col gap-2 flex-1">
                    <input className="bg-bg-tint rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-primary/30" type="text" value={userData.address.line1} onChange={(e) => setUserData(prev => ({ ...prev, address: { ...prev.address, line1: e.target.value } }))} />
                    <input className="bg-bg-tint rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-primary/30" type="text" value={userData.address.line2} onChange={(e) => setUserData(prev => ({ ...prev, address: { ...prev.address, line2: e.target.value } }))} />
                  </div>
                  : <p className="text-ink">{userData.address.line1}<br />{userData.address.line2}</p>
              }
            </div>
          </div>
        </div>

        {/* ----basic info---- */}
        <div className="pt-8 mt-8 border-t border-ink/10">
          <p className="font-mono text-xs uppercase tracking-widest text-muted mb-4">Basic Information</p>

          <div className="flex flex-col gap-4 text-sm">
            <div className="flex items-center gap-3">
              <FiUser className="text-primary shrink-0" />
              {
                isEdit
                  ? <select className="bg-bg-tint rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-primary/30" value={userData.gender} onChange={(e) => setUserData(prev => ({ ...prev, gender: e.target.value }))}>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                  : <p className="text-ink">{userData.gender}</p>
              }
            </div>

            <div className="flex items-center gap-3">
              <FiCalendar className="text-primary shrink-0" />
              {
                isEdit
                  ? <input className="bg-bg-tint rounded-lg px-3 py-1.5 outline-none focus:ring-2 focus:ring-primary/30" type="date" value={userData.dob} onChange={(e) => setUserData(prev => ({ ...prev, dob: e.target.value }))} />
                  : <p className="text-ink">{userData.dob}</p>
              }
            </div>
          </div>
        </div>

        {/* ----action button---- */}
        <div className="pt-8 mt-8 border-t border-ink/10 flex justify-center">
          {
            isEdit
              ? <button
                className="group flex items-center gap-2 bg-primary text-white px-8 py-3 rounded-full font-medium hover:bg-primary-dark hover:shadow-lg hover:shadow-primary/20 transition-all duration-300"
                onClick={updateUserProfileData}
              >
                <FiCheck /> Save information
              </button>
              : <button
                className="group flex items-center gap-2 border border-primary text-primary px-8 py-3 rounded-full font-medium hover:bg-primary hover:text-white transition-all duration-300"
                onClick={() => setIsEdit(true)}
              >
                <FiEdit2 /> Edit profile
              </button>
          }
        </div>
      </div>
    </motion.div>
  );
};

export default MyProfile;