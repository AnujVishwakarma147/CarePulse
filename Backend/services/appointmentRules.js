import { APPOINTMENT_STATUS } from '../models/appointmentModel.js'

export const canConfirmAppointment = appointment => Boolean(
    appointment &&
    !appointment.cancelled &&
    !appointment.isCompleted &&
    appointment.status === APPOINTMENT_STATUS.PENDING
)

export const canCompleteAppointment = appointment => Boolean(
    appointment &&
    !appointment.cancelled &&
    !appointment.isCompleted &&
    appointment.payment &&
    appointment.status === APPOINTMENT_STATUS.CONFIRMED
)

export const canCancelAppointment = appointment => Boolean(
    appointment &&
    !appointment.cancelled &&
    !appointment.isCompleted &&
    appointment.status !== APPOINTMENT_STATUS.COMPLETED &&
    appointment.status !== APPOINTMENT_STATUS.CANCELLED
)
