import nodemailer from 'nodemailer'
import appointmentModel from '../models/appointmentModel.js'
import { broadcastDataChange } from './realtime.js'
import { getAppointmentStartTime } from './appointmentTiming.js'

const APPOINTMENT_DURATION_MS = 30 * 60 * 1000

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS }
})

export const getAppointmentEndTime = (slotDate, slotTime) => {
    const startTime = getAppointmentStartTime(slotDate, slotTime)
    return startTime ? startTime + APPOINTMENT_DURATION_MS : null
}

const sendCompletionEmail = async (appointment, recipient) => {
    const isUser = recipient === 'user'
    const recipientData = isUser ? appointment.userData : appointment.docData
    const otherName = isUser ? appointment.docData.name : appointment.userData.name
    if (!recipientData?.email) throw new Error(`${recipient} email is missing`)

    await transporter.sendMail({
        from: process.env.MAIL_USER,
        to: recipientData.email,
        subject: 'Appointment Completed - CarePulse',
        text: `Hello ${recipientData.name},\n\nThe appointment with ${otherName} scheduled for ${appointment.slotDate} at ${appointment.slotTime} has been completed.\n\nThank you,\nCarePulse`
    })
}

export const notifyAppointmentCompletion = async (appointment) => {
    const jobs = []

    if (!appointment.userCompletionEmailSent) {
        jobs.push(sendCompletionEmail(appointment, 'user')
            .then(() => appointmentModel.findByIdAndUpdate(appointment._id, { userCompletionEmailSent: true }))
            .catch(error => console.error(`User completion email failed for ${appointment._id}:`, error.message)))
    }

    if (!appointment.doctorCompletionEmailSent) {
        jobs.push(sendCompletionEmail(appointment, 'doctor')
            .then(() => appointmentModel.findByIdAndUpdate(appointment._id, { doctorCompletionEmailSent: true }))
            .catch(error => console.error(`Doctor completion email failed for ${appointment._id}:`, error.message)))
    }

    await Promise.all(jobs)
}

export const completeExpiredAppointments = async () => {
    const now = Date.now()
    const appointments = await appointmentModel.find({
        status: { $in: ['Confirmed', 'Completed'] },
        cancelled: false,
        payment: true,
        $or: [
            { isCompleted: { $ne: true } },
            { userCompletionEmailSent: { $ne: true } },
            { doctorCompletionEmailSent: { $ne: true } }
        ]
    })

    for (const appointment of appointments) {
        const endTime = getAppointmentEndTime(appointment.slotDate, appointment.slotTime)
        if (!endTime || endTime > now) continue

        if (!appointment.isCompleted) {
            appointment.isCompleted = true
            appointment.status = 'Completed'
            appointment.completedAt = now
            appointment.activeSlotKey = null
            await appointment.save()
            broadcastDataChange({ path: '/cron/appointment-completed', appointmentId: appointment._id })
        }
        await notifyAppointmentCompletion(appointment)
    }
}
