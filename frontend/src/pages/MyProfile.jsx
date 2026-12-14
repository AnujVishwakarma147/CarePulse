import { useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContextValue";
import { toast } from "react-toastify";
import axios from "axios";
import { motion } from "motion/react";
import {
  FiCalendar,
  FiCamera,
  FiCheck,
  FiChevronRight,
  FiEdit2,
  FiMail,
  FiMapPin,
  FiLock,
  FiPhone,
  FiSearch,
  FiShield,
  FiUpload,
  FiUser,
  FiX,
} from "react-icons/fi";
import Avatar from "../components/Avatar";

const inputClass =
  "w-full rounded-md border border-ink/15 bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-primary/60 focus:ring-4 focus:ring-primary/10";

const emptyText = <span className="text-muted">Not added</span>;

const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const isUnsetValue = (value) => !value || value === "Not Selected" || value === "000000000";

const normalizeValue = (value) => (isUnsetValue(value) ? "" : value);

const completionWidthClasses = ["w-0", "w-1/6", "w-1/3", "w-1/2", "w-2/3", "w-5/6", "w-full"];

const padNumber = (value) => String(value).padStart(2, "0");

const getTodayIsoDate = () => {
  const today = new Date();
  return `${today.getFullYear()}-${padNumber(today.getMonth() + 1)}-${padNumber(today.getDate())}`;
};

const buildIsoDate = (yearValue, monthValue, dayValue) => {
  const year = Number(yearValue);
  const month = Number(monthValue);
  const day = Number(dayValue);

  if (!year || !month || !day || month > 12) return "";

  const date = new Date(year, month - 1, day);
  const isValidDate =
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day;

  if (!isValidDate) return "";

  const isoDate = `${year}-${padNumber(month)}-${padNumber(day)}`;
  return isoDate <= getTodayIsoDate() ? isoDate : "";
};

const parseDobText = (value) => {
  const trimmedValue = normalizeValue(value).trim();
  if (!trimmedValue) return "";

  const isoMatch = trimmedValue.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoMatch) return buildIsoDate(isoMatch[1], isoMatch[2], isoMatch[3]);

  const manualMatch = trimmedValue.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (manualMatch) return buildIsoDate(manualMatch[3], manualMatch[2], manualMatch[1]);

  return "";
};

const formatDobTyping = (value) => {
  const digits = value.replace(/\D/g, "").slice(0, 8);

  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
};

const toDobInputValue = (value) => {
  const isoDate = parseDobText(value);
  if (!isoDate) return normalizeValue(value);

  const [year, month, day] = isoDate.split("-");
  return `${day}/${month}/${year}`;
};

const createProfileDraft = (profile) => ({
  ...profile,
  name: profile?.name || "",
  phone: normalizeValue(profile?.phone),
  gender: normalizeValue(profile?.gender),
  dob: normalizeValue(profile?.dob),
  address: {
    line1: profile?.address?.line1 || "",
    line2: profile?.address?.line2 || "",
  },
});

const formatDate = (value) => {
  if (isUnsetValue(value)) return null;

  const isoDate = parseDobText(value);
  if (!isoDate) return value;

  const [year, month, day] = isoDate.split("-");
  const monthLabel = monthNames[Number(month) - 1];

  if (!year || !monthLabel || !day) return value;
  return `${day} ${monthLabel} ${year}`;
};

const ProfileRow = ({ icon: Icon, label, children }) => (
  <div className="grid gap-2 border-b border-ink/10 px-5 py-5 last:border-b-0 sm:grid-cols-[180px_1fr] sm:items-start sm:px-6">
    <div className="flex items-center gap-2 text-sm font-semibold text-ink">
      <Icon className="text-primary" />
      <span>{label}</span>
    </div>
    <div className="min-w-0 text-sm text-ink">{children}</div>
  </div>
);

const SidebarAction = ({ icon: Icon, label, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex w-full items-center justify-between gap-3 border-b border-ink/10 px-4 py-3 text-left text-sm font-semibold text-ink transition hover:bg-bg-tint last:border-b-0"
  >
    <span className="flex min-w-0 items-center gap-3">
      <Icon className="shrink-0 text-primary" />
      <span className="truncate">{label}</span>
    </span>
    <FiChevronRight className="shrink-0 text-muted" />
  </button>
);

const MyProfile = () => {
  const { userData, setUserData, token, backendUrl, loadUserProfileData } = useContext(AppContext);
  const navigate = useNavigate();

  const [isEdit, setIsEdit] = useState(false);
  const [saving, setSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [image, setImage] = useState(false);

  const handleProfileImage = (event) => {
    const file = event.target.files?.[0];
    if (file && file.size > 10 * 1024 * 1024) {
      toast.error('Image size zyada hai. Please 10 MB se kam size ki image upload karein.');
      event.target.value = '';
      setImage(false);
      return;
    }
    setImage(file || false);
  };
  const [draftData, setDraftData] = useState(null);
  const [dobText, setDobText] = useState("");

  const imagePreview = useMemo(() => (image ? URL.createObjectURL(image) : ""), [image]);
  const activeData = isEdit && draftData ? draftData : userData;
  const address = activeData?.address || {};
  const addressLine1 = normalizeValue(address.line1);
  const addressLine2 = normalizeValue(address.line2);
  const phone = normalizeValue(activeData?.phone);
  const gender = normalizeValue(activeData?.gender);
  const dob = normalizeValue(activeData?.dob);

  const completionChecks = [
    normalizeValue(activeData?.name),
    normalizeValue(activeData?.email),
    phone,
    addressLine1,
    gender,
    dob,
  ];
  const completedFields = completionChecks.filter(Boolean).length;
  const completionPercent = Math.round((completedFields / completionChecks.length) * 100);
  const completionWidthClass = completionWidthClasses[completedFields] || "w-0";
  const memberId = activeData?._id ? `#${activeData._id.slice(-6).toUpperCase()}` : "New";
  const profileStatus = completionPercent === 100 ? "Complete" : "Needs details";

  useEffect(() => {
    if (!isEdit && userData) {
      setDraftData(createProfileDraft(userData));
      setDobText(toDobInputValue(userData.dob));
    }
  }, [isEdit, userData]);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  const startEditing = () => {
    setDraftData(createProfileDraft(userData));
    setDobText(toDobInputValue(userData?.dob));
    setIsEdit(true);
  };

  const cancelEditing = () => {
    setImage(false);
    setDraftData(createProfileDraft(userData));
    setDobText(toDobInputValue(userData?.dob));
    setIsEdit(false);
  };

  const updateDraft = (field, value) => {
    setDraftData((prev) => ({
      ...(prev || createProfileDraft(userData)),
      [field]: value,
    }));
  };

  const updateAddress = (field, value) => {
    setDraftData((prev) => {
      const next = prev || createProfileDraft(userData);
      return {
        ...next,
        address: {
          ...next.address,
          [field]: value,
        },
      };
    });
  };

  const updateDobFromText = (value) => {
    const nextDobText = formatDobTyping(value);
    const parsedDob = parseDobText(nextDobText);

    setDobText(nextDobText);
    updateDraft("dob", parsedDob);
  };

  const updateDobFromPicker = (value) => {
    setDobText(toDobInputValue(value));
    updateDraft("dob", value);
  };

  const updateUserProfileData = async (event) => {
    event.preventDefault();

    if (saving) return;

    const parsedDob = dobText.trim() ? parseDobText(dobText) : "";
    if (dobText.trim() && !parsedDob) {
      toast.error("Please enter a valid DOB in DD/MM/YYYY format");
      return;
    }

    setSaving(true);

    try {
      const profile = draftData || createProfileDraft(userData);
      const formData = new FormData();

      formData.append("name", profile.name || "");
      formData.append("phone", profile.phone || "");
      formData.append("address", JSON.stringify(profile.address || { line1: "", line2: "" }));
      formData.append("gender", profile.gender || "");
      formData.append("dob", parsedDob || "");
      if (image) formData.append("image", image);

      const { data } = await axios.post(`${backendUrl}/api/user/update-profile`, formData, { headers: { token } });

      if (data.success) {
        toast.success(data.message);
        if (data.userData) setUserData(data.userData);
        else await loadUserProfileData();
        setIsEdit(false);
        setImage(false);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setSaving(false);
    }
  };

  const setGoogleAccountPassword = async (event) => {
    event.preventDefault();
    if (passwordSaving) return;
    if (newPassword !== confirmNewPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setPasswordSaving(true);
    try {
      const { data } = await axios.post(
        `${backendUrl}/api/user/set-google-password`,
        { password: newPassword, confirmPassword: confirmNewPassword },
        { headers: { token } }
      );
      if (!data.success) {
        toast.error(data.message);
        return;
      }

      toast.success(data.message);
      setNewPassword("");
      setConfirmNewPassword("");
      await loadUserProfileData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to set a password right now");
    } finally {
      setPasswordSaving(false);
    }
  };

  return (
    userData && (
      <motion.main
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mx-auto max-w-6xl py-8 sm:py-10"
      >
        <div className="mb-6 flex flex-col gap-3 border-b border-ink/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Account</p>
            <h1 className="mt-1 text-2xl font-bold text-ink sm:text-3xl">My Profile</h1>
          </div>
          <button
            type="button"
            onClick={() => navigate("/doctors")}
            className="inline-flex h-10 w-fit items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-white transition hover:bg-primary-dark"
          >
            <FiSearch /> Find doctors
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
          <aside className="space-y-4">
            <section className="rounded-lg border border-ink/10 bg-white p-5 card-shadow">
              <div className="flex flex-col items-center text-center">
                <label
                  htmlFor="profile-image"
                  className={isEdit ? "group relative cursor-pointer" : "relative"}
                  title={isEdit ? "Upload photo" : undefined}
                >
                  <Avatar
                    name={activeData?.name}
                    email={activeData?.email}
                    image={imagePreview || activeData?.image}
                    size="w-24 h-24"
                    textSize="text-3xl"
                    className="ring-4 ring-bg"
                  />
                  {isEdit && (
                    <>
                      <div className="absolute inset-0 flex items-center justify-center rounded-full bg-ink/0 transition group-hover:bg-ink/35">
                        <FiUpload className="text-2xl text-white opacity-0 transition group-hover:opacity-100" />
                      </div>
                      <span className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-primary text-white shadow">
                        <FiCamera />
                      </span>
                      <input
                        onChange={handleProfileImage}
                        type="file"
                        id="profile-image"
                        accept="image/*"
                        hidden
                      />
                    </>
                  )}
                </label>

                <h2 className="mt-4 max-w-full break-words text-xl font-bold text-ink">{activeData?.name || "Your profile"}</h2>
                <p className="mt-1 max-w-full break-words text-sm text-muted">{activeData?.email || "Email not added"}</p>
              </div>

              <div className="mt-5 divide-y divide-ink/10 border-y border-ink/10">
                <div className="flex items-center justify-between gap-3 py-3 text-sm">
                  <span className="text-muted">Patient ID</span>
                  <span className="font-semibold text-ink">{memberId}</span>
                </div>
                <div className="flex items-center justify-between gap-3 py-3 text-sm">
                  <span className="text-muted">Profile status</span>
                  <span className="font-semibold text-primary">{profileStatus}</span>
                </div>
              </div>

              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                  <span className="font-semibold text-ink">Completion</span>
                  <span className="font-bold text-primary">{completionPercent}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-bg-tint">
                  <div className={`h-full rounded-full bg-primary transition-all duration-500 ${completionWidthClass}`} />
                </div>
                <p className="mt-2 text-xs text-muted">
                  {completedFields} of {completionChecks.length} details added
                </p>
              </div>
            </section>

            <section className="overflow-hidden rounded-lg border border-ink/10 bg-white card-shadow">
              <SidebarAction icon={FiUser} label="Profile details" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} />
              <SidebarAction icon={FiCalendar} label="My appointments" onClick={() => navigate("/my-appointments")} />
              <SidebarAction icon={FiShield} label="Account privacy" onClick={() => navigate("/privacy-policy")} />
            </section>
          </aside>

          <form onSubmit={updateUserProfileData} className="rounded-lg border border-ink/10 bg-white card-shadow">
            <div className="flex flex-col gap-4 border-b border-ink/10 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div>
                <h2 className="text-lg font-bold text-ink">Personal information</h2>
                <p className="mt-1 text-sm text-muted">Details used for appointment bookings and confirmations.</p>
              </div>

              {isEdit ? (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={cancelEditing}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-ink/15 px-4 text-sm font-semibold text-ink transition hover:bg-bg"
                  >
                    <FiX /> Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-65"
                  >
                    <FiCheck /> {saving ? "Saving..." : "Save changes"}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={startEditing}
                  className="inline-flex h-10 w-fit items-center justify-center gap-2 rounded-md border border-primary px-4 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white"
                >
                  <FiEdit2 /> Edit profile
                </button>
              )}
            </div>

            <section>
              <ProfileRow icon={FiUser} label="Full name">
                {isEdit ? (
                  <input
                    className={inputClass}
                    type="text"
                    value={activeData?.name || ""}
                    onChange={(event) => updateDraft("name", event.target.value)}
                    placeholder="Your name"
                  />
                ) : (
                  <p className="break-words">{activeData?.name || emptyText}</p>
                )}
              </ProfileRow>

              <ProfileRow icon={FiMail} label="Email address">
                <p className="break-words">{activeData?.email || emptyText}</p>
              </ProfileRow>

              <ProfileRow icon={FiPhone} label="Phone number">
                {isEdit ? (
                  <input
                    className={inputClass}
                    type="tel"
                    value={phone}
                    onChange={(event) => updateDraft("phone", event.target.value)}
                    placeholder="98765 43210"
                  />
                ) : (
                  <p>{phone || emptyText}</p>
                )}
              </ProfileRow>

              <ProfileRow icon={FiMapPin} label="Address">
                {isEdit ? (
                  <div className="grid gap-3">
                    <input
                      className={inputClass}
                      type="text"
                      value={addressLine1}
                      onChange={(event) => updateAddress("line1", event.target.value)}
                      placeholder="Street name and number"
                    />
                    <input
                      className={inputClass}
                      type="text"
                      value={addressLine2}
                      onChange={(event) => updateAddress("line2", event.target.value)}
                      placeholder="Apartment, suite, city"
                    />
                  </div>
                ) : addressLine1 || addressLine2 ? (
                  <p className="leading-6">
                    {addressLine1}
                    {addressLine1 && addressLine2 && <br />}
                    {addressLine2}
                  </p>
                ) : (
                  emptyText
                )}
              </ProfileRow>

              <ProfileRow icon={FiUser} label="Gender">
                {isEdit ? (
                  <select className={inputClass} value={gender} onChange={(event) => updateDraft("gender", event.target.value)}>
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                ) : (
                  <p>{gender || emptyText}</p>
                )}
              </ProfileRow>

              <ProfileRow icon={FiCalendar} label="Date of birth">
                {isEdit ? (
                  <div className="flex gap-2">
                    <input
                      className={inputClass}
                      type="text"
                      inputMode="numeric"
                      value={dobText}
                      onChange={(event) => updateDobFromText(event.target.value)}
                      placeholder="DD/MM/YYYY"
                      maxLength={10}
                      aria-label="Date of birth"
                    />
                    <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-ink/15 bg-white text-primary transition hover:border-primary/60 hover:bg-bg-tint">
                      <FiCalendar />
                      <input
                        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                        type="date"
                        value={parseDobText(dob)}
                        onChange={(event) => updateDobFromPicker(event.target.value)}
                        max={getTodayIsoDate()}
                        aria-label="Select date of birth"
                      />
                    </div>
                  </div>
                ) : (
                  <p>{formatDate(dob) || emptyText}</p>
                )}
              </ProfileRow>
            </section>
          </form>

          {userData.hasGoogleSignIn && !userData.hasPassword && (
            <form onSubmit={setGoogleAccountPassword} className="lg:col-start-2 rounded-lg border border-ink/10 bg-white p-5 card-shadow sm:p-6">
              <div className="mb-4">
                <h2 className="text-lg font-bold text-ink">Set an email and password sign-in</h2>
                <p className="mt-1 text-sm text-muted">
                  Your Google session verifies this account, so you can add a password here without an email code.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5 text-sm text-ink/70">
                  New password
                  <input
                    className={inputClass}
                    type="password"
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    minLength={8}
                    required
                  />
                </label>
                <label className="grid gap-1.5 text-sm text-ink/70">
                  Confirm password
                  <input
                    className={inputClass}
                    type="password"
                    autoComplete="new-password"
                    value={confirmNewPassword}
                    onChange={(event) => setConfirmNewPassword(event.target.value)}
                    minLength={8}
                    required
                  />
                </label>
              </div>
              <p className="mt-2 text-xs text-muted">Use at least 8 characters, with a letter and a number.</p>
              <button
                type="submit"
                disabled={passwordSaving}
                className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-65"
              >
                <FiLock /> {passwordSaving ? "Saving..." : "Set password"}
              </button>
            </form>
          )}
        </div>
      </motion.main>
    )
  );
};

export default MyProfile;
