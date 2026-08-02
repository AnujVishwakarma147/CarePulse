import appointmentModel, { APPOINTMENT_STATUS } from '../models/appointmentModel.js'
import doctorModel from '../models/doctorModel.js'
import { getAppointmentEndTime, notifyAppointmentCompletion } from './appointmentCompletion.js'
import { getPaymentDeadline } from './appointmentTiming.js'
import { notifyAppointmentCancellation, refundAppointmentPayment } from './appointmentRefund.js'
import { canCancelAppointment, canCompleteAppointment, canConfirmAppointment } from './appointmentRules.js'

export class AppointmentError extends Error {
    constructor(message, statusCode = 400) {
        super(message)
        this.name = 'AppointmentError'
        this.statusCode = statusCode
    }
}

const assertActorOwnsAppointment = (appointment, actor) => {
    if (actor.role === 'user' && String(appointment.userId) !== String(actor.id)) {
        throw new AppointmentError('You cannot manage this appointment', 403)
    }
    if (actor.role === 'doctor' && String(appointment.docId) !== String(actor.id)) {
        throw new AppointmentError('You cannot manage this appointment', 403)
    }
    if (!['user', 'doctor', 'admin', 'system'].includes(actor.role)) {
        throw new AppointmentError('Invalid appointment actor', 403)
    }
}

export const releaseDoctorSlot = async appointment => {
    if (!appointment?.docId || !appointment?.slotDate || !appointment?.slotTime) return
    await doctorModel.updateOne(
        { _id: appointment.docId },
        { $pull: { [`slots_booked.${appointment.slotDate}`]: appointment.slotTime } }
    )
}

export const confirmAppointment = async ({ appointmentId, doctorId }) => {
    const appointment = await appointmentModel.findById(appointmentId)
    if (!appointment) throw new AppointmentError('Appointment not found', 404)
    assertActorOwnsAppointment(appointment, { role: 'doctor', id: doctorId })
    if (!canConfirmAppointment(appointment)) {
        throw new AppointmentError('Only a pending appointment can be confirmed', 409)
    }

    const confirmedAt = Date.now()
    const timing = getPaymentDeadline(appointment.slotDate, appointment.slotTime, confirmedAt)
    if (!timing) throw new AppointmentError('Appointment is too close or has already started', 409)

    const updated = await appointmentModel.findOneAndUpdate(
        { _id: appointmentId, docId: doctorId, status: APPOINTMENT_STATUS.PENDING, cancelled: false },
        {
            $set: {
                status: APPOINTMENT_STATUS.AWAITING_PAYMENT,
                confirmedAt,
                paymentDueAt: timing.paymentDueAt,
                paymentWindowMinutes: timing.paymentWindowMinutes
            }
        },
        { returnDocument: 'after', runValidators: true }
    )
    if (!updated) throw new AppointmentError('Appointment state changed. Please refresh and try again', 409)
    return { appointment: updated, timing }
}

export const completeAppointment = async ({ appointmentId, doctorId, now = Date.now() }) => {
    const appointment = await appointmentModel.findById(appointmentId)
    if (!appointment) throw new AppointmentError('Appointment not found', 404)
    assertActorOwnsAppointment(appointment, { role: 'doctor', id: doctorId })
    if (!canCompleteAppointment(appointment)) {
        throw new AppointmentError('Only a paid, confirmed appointment can be completed', 409)
    }

    const endTime = getAppointmentEndTime(appointment.slotDate, appointment.slotTime)
    if (!endTime || endTime > now) {
        throw new AppointmentError('Appointment can be completed after its scheduled end time', 409)
    }

    const updated = await appointmentModel.findOneAndUpdate(
        {
            _id: appointmentId,
            docId: doctorId,
            status: APPOINTMENT_STATUS.CONFIRMED,
            payment: true,
            cancelled: false,
            isCompleted: false
        },
        {
            $set: {
                isCompleted: true,
                status: APPOINTMENT_STATUS.COMPLETED,
                completedAt: now,
                activeSlotKey: null
            }
        },
        { returnDocument: 'after', runValidators: true }
    )
    if (!updated) throw new AppointmentError('Appointment state changed. Please refresh and try again', 409)
    await releaseDoctorSlot(updated)
    notifyAppointmentCompletion(updated).catch(error => {
        console.error('Completion notification failed:', error.message)
    })
    return updated
}

export const cancelAppointment = async ({ appointmentId, actor }) => {
    const existing = await appointmentModel.findById(appointmentId)
    if (!existing) throw new AppointmentError('Appointment not found', 404)
    assertActorOwnsAppointment(existing, actor)
    if (existing.isCompleted || existing.status === APPOINTMENT_STATUS.COMPLETED) {
        throw new AppointmentError('A completed appointment cannot be cancelled', 409)
    }
    if (existing.cancelled || existing.status === APPOINTMENT_STATUS.CANCELLED) {
        return { appointment: existing, refund: { status: existing.refundStatus, amount: existing.refundAmount }, alreadyCancelled: true }
    }
    if (!canCancelAppointment(existing)) throw new AppointmentError('Appointment cannot be cancelled in its current state', 409)

    const appointment = await appointmentModel.findOneAndUpdate(
        { _id: appointmentId, cancelled: false, isCompleted: false },
        {
            $set: {
                cancelled: true,
                status: APPOINTMENT_STATUS.CANCELLED,
                cancelledAt: Date.now(),
                cancelledBy: actor.role,
                activeSlotKey: null,
                refundStatus: existing.payment ? 'processing' : 'not_required'
            }
        },
        { returnDocument: 'after', runValidators: true }
    )
    if (!appointment) {
        const current = await appointmentModel.findById(appointmentId)
        return { appointment: current, refund: { status: current?.refundStatus || 'not_required', amount: current?.refundAmount || 0 }, alreadyCancelled: true }
    }

    await releaseDoctorSlot(appointment)
    let refund = { status: 'not_required', amount: 0 }
    if (appointment.payment) {
        try {
            refund = await refundAppointmentPayment(appointment, actor.role)
        } catch (error) {
            refund = { status: 'failed', amount: appointment.amount }
            await appointmentModel.findByIdAndUpdate(appointmentId, {
                refundStatus: 'failed',
                refundFailureReason: error.message
            })
            console.error(`Refund failed for appointment ${appointmentId}:`, error.message)
        }
    }

    try {
        await notifyAppointmentCancellation(appointment, refund, actor.role)
    } catch (error) {
        console.error(`Cancellation email failed for appointment ${appointmentId}:`, error.message)
    }
    return { appointment, refund, alreadyCancelled: false }
}
