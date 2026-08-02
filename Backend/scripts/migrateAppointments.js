import 'dotenv/config'
import mongoose from 'mongoose'
import appointmentModel, { APPOINTMENT_STATUS } from '../models/appointmentModel.js'
import { getAppointmentStartTime } from '../services/appointmentTiming.js'

if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI is required.')
    process.exit(1)
}

try {
    await mongoose.connect(process.env.MONGODB_URI)
    const appointments = await appointmentModel.find({}).sort({ date: 1 })
    const claimedSlots = new Set()
    let migrated = 0
    let duplicateSlots = 0

    for (const appointment of appointments) {
        const startTime = getAppointmentStartTime(appointment.slotDate, appointment.slotTime)
        if (!startTime) continue
        const update = { scheduledAt: new Date(startTime) }
        const active = !appointment.cancelled && !appointment.isCompleted &&
            ![APPOINTMENT_STATUS.CANCELLED, APPOINTMENT_STATUS.COMPLETED].includes(appointment.status)
        const key = `${appointment.docId}:${startTime}`

        if (appointment.status === APPOINTMENT_STATUS.CONFIRMED && !appointment.payment) {
            update.status = APPOINTMENT_STATUS.AWAITING_PAYMENT
        }
        if (active && !claimedSlots.has(key)) {
            update.activeSlotKey = key
            claimedSlots.add(key)
        } else if (active) {
            duplicateSlots += 1
            console.warn(`Duplicate active slot requires manual review: ${appointment._id} (${key})`)
        } else {
            update.activeSlotKey = null
        }
        await appointmentModel.updateOne({ _id: appointment._id }, { $set: update })
        migrated += 1
    }
    console.log(`Migrated ${migrated} appointments; ${duplicateSlots} duplicate active slots require review.`)
} catch (error) {
    console.error('Appointment migration failed:', error.message)
    process.exitCode = 1
} finally {
    await mongoose.disconnect()
}
