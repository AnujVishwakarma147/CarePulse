import nodemailer from 'nodemailer'
import razorpay from 'razorpay'
import appointmentModel from '../models/appointmentModel.js'

const razorpayInstance = new razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
})

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS
    }
})

const getPaidOrder = async (appointment) => {
    if (appointment.razorpayOrderId) {
        return razorpayInstance.orders.fetch(appointment.razorpayOrderId)
    }

    const orders = await razorpayInstance.orders.all({
        receipt: appointment._id.toString(),
        count: 10
    })

    return orders.items?.find(order => order.status === 'paid') || null
}

const getCapturedPayment = async (appointment, order) => {
    if (appointment.razorpayPaymentId) {
        const payment = await razorpayInstance.payments.fetch(appointment.razorpayPaymentId)
        if (order?.id && payment.order_id !== order.id) {
            throw new Error('Stored payment does not belong to this appointment order')
        }
        return payment
    }

    if (!order?.id) return null

    const payments = await razorpayInstance.orders.fetchPayments(order.id)
    return payments.items?.find(payment => ['captured', 'refunded'].includes(payment.status)) || null
}

export const refundAppointmentPayment = async (appointment, cancelledBy = appointment.cancelledBy || 'system') => {
    if (!appointment.payment) return { status: 'not_required', amount: 0 }

    const order = await getPaidOrder(appointment)
    const payment = await getCapturedPayment(appointment, order)
    if (!payment) {
        throw new Error('Razorpay payment could not be found for this appointment')
    }

    const refundAmountInPaise = Math.round(Number(appointment.amount) * 100)
    const alreadyRefundedInPaise = Number(payment.amount_refunded || 0)
    const remainingAmountInPaise = Math.max(0, refundAmountInPaise - alreadyRefundedInPaise)

    if (remainingAmountInPaise === 0 || payment.status === 'refunded') {
        await appointmentModel.findByIdAndUpdate(appointment._id, {
            razorpayOrderId: order?.id || payment.order_id,
            razorpayPaymentId: payment.id,
            refundStatus: 'processed',
            refundAmount: refundAmountInPaise / 100,
            refundedAt: Date.now(),
            refundFailureReason: null
        })
        return { status: 'processed', amount: refundAmountInPaise / 100 }
    }

    const refund = await razorpayInstance.payments.refund(payment.id, {
        amount: remainingAmountInPaise,
        speed: 'normal',
        receipt: `refund_${appointment._id}`,
        notes: {
            appointmentId: appointment._id.toString(),
            cancelledBy
        }
    })

    const refundStatus = refund.status || 'pending'
    await appointmentModel.findByIdAndUpdate(appointment._id, {
        razorpayOrderId: order?.id || payment.order_id,
        razorpayPaymentId: payment.id,
        refundStatus,
        refundId: refund.id,
        refundAmount: refundAmountInPaise / 100,
        refundRequestedAt: Date.now(),
        refundedAt: refundStatus === 'processed' ? Date.now() : null,
        refundFailureReason: null
    })

    return {
        status: refundStatus,
        amount: refundAmountInPaise / 100,
        refundId: refund.id
    }
}

export const notifyAppointmentCancellation = async (appointment, refundResult, cancelledBy = appointment.cancelledBy || 'CarePulse') => {
    if (appointment.cancellationEmailSent) return true
    if (!appointment.userData?.email) return false

    const refundMessage = refundResult.status === 'processed'
        ? `Your refund of ₹${refundResult.amount} has been processed to the original payment method.`
        : refundResult.status === 'pending'
            ? `Your refund of ₹${refundResult.amount} has been initiated to the original payment method. Your bank may take additional time to reflect it.`
            : refundResult.status === 'failed'
                ? `We could not initiate your automatic refund of ₹${refundResult.amount}. The refund requires manual review; please contact CarePulse support.`
                : 'No online payment was collected for this appointment, so no refund is required.'

    await transporter.sendMail({
        from: process.env.MAIL_USER,
        to: appointment.userData.email,
        subject: 'Appointment Cancelled - CarePulse',
        text: `Hello ${appointment.userData.name},\n\nYour appointment with ${appointment.docData.name} scheduled for ${appointment.slotDate} at ${appointment.slotTime} has been cancelled by ${cancelledBy === 'user' ? 'you' : cancelledBy === 'doctor' ? 'the doctor' : 'CarePulse support'}.\n\n${refundMessage}\n\nCarePulse`
    })

    await appointmentModel.findByIdAndUpdate(appointment._id, { cancellationEmailSent: true })
    return true
}
