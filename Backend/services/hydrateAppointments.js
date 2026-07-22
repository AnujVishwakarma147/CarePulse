import doctorModel from '../models/doctorModel.js'
import userModel from '../models/userModel.js'

export const hydrateAppointments = async (appointments) => {
    if (!appointments.length) return []

    const userIds = [...new Set(appointments.map(item => item.userId).filter(Boolean))]
    const doctorIds = [...new Set(appointments.map(item => item.docId).filter(Boolean))]

    const [users, doctors] = await Promise.all([
        userModel.find({ _id: { $in: userIds } }).select('-password -token -otp -otpExpiry').lean(),
        doctorModel.find({ _id: { $in: doctorIds } }).select('-password').lean()
    ])

    const usersById = new Map(users.map(user => [user._id.toString(), user]))
    const doctorsById = new Map(doctors.map(doctor => [doctor._id.toString(), doctor]))

    return appointments.map(item => {
        const appointment = typeof item.toObject === 'function' ? item.toObject() : item
        const currentUser = usersById.get(String(appointment.userId))
        const currentDoctor = doctorsById.get(String(appointment.docId))

        return {
            ...appointment,
            userData: currentUser ? { ...appointment.userData, ...currentUser } : appointment.userData,
            docData: currentDoctor ? { ...appointment.docData, ...currentDoctor } : appointment.docData
        }
    })
}
