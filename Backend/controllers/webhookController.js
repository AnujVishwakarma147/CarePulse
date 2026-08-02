import crypto from 'crypto'
import appointmentModel, { APPOINTMENT_STATUS } from '../models/appointmentModel.js'
import webhookEventModel from '../models/webhookEventModel.js'
import { verifyWebhookSignature } from '../services/paymentSecurity.js'

const eventIdentity = (req, rawBody) =>
    req.get('x-razorpay-event-id') || crypto.createHash('sha256').update(rawBody).digest('hex')

const processPaymentCaptured = async payment => {
    if (!payment?.order_id || !payment?.id) return
    const appointment = await appointmentModel.findOne({ razorpayOrderId: payment.order_id })
    if (!appointment || appointment.cancelled) return
    const expectedAmount = Math.round(Number(appointment.amount) * 100)
    const expectedCurrency = String(process.env.CURRENCY || 'INR').toUpperCase()
    if (
        Number(payment.amount) !== expectedAmount ||
        payment.currency !== expectedCurrency ||
        payment.status !== 'captured'
    ) throw new Error('Webhook payment does not match the stored appointment')

    await appointmentModel.updateOne(
        { _id: appointment._id, payment: false, cancelled: false },
        {
            $set: {
                payment: true,
                status: APPOINTMENT_STATUS.CONFIRMED,
                razorpayPaymentId: payment.id,
                refundStatus: 'not_required'
            }
        }
    )
}

const processRefund = async (refund, status) => {
    if (!refund?.payment_id) return
    await appointmentModel.updateOne(
        { razorpayPaymentId: refund.payment_id },
        {
            $set: {
                refundStatus: status,
                refundId: refund.id || null,
                refundAmount: Number(refund.amount || 0) / 100,
                refundedAt: status === 'processed' ? Date.now() : null,
                refundFailureReason: status === 'failed' ? 'Razorpay reported a failed refund' : null
            }
        }
    )
}

export const razorpayWebhook = async (req, res) => {
    const rawBody = req.body
    if (!verifyWebhookSignature(rawBody, req.get('x-razorpay-signature'), process.env.RAZORPAY_WEBHOOK_SECRET)) {
        return res.status(400).json({ success: false, message: 'Invalid webhook signature' })
    }

    let payload
    try {
        payload = JSON.parse(rawBody.toString('utf8'))
    } catch {
        return res.status(400).json({ success: false, message: 'Invalid webhook payload' })
    }

    const eventId = eventIdentity(req, rawBody)
    let eventRecord
    try {
        eventRecord = await webhookEventModel.create({ eventId, eventType: payload.event })
    } catch (error) {
        if (error?.code !== 11000) throw error
        eventRecord = await webhookEventModel.findOne({ provider: 'razorpay', eventId })
        if (eventRecord?.status === 'processed') return res.json({ success: true, duplicate: true })
        if (eventRecord?.status === 'processing') return res.status(202).json({ success: true, processing: true })
        eventRecord.status = 'processing'
        eventRecord.failureReason = null
        await eventRecord.save()
    }

    try {
        if (payload.event === 'payment.captured') {
            await processPaymentCaptured(payload.payload?.payment?.entity)
        } else if (payload.event === 'refund.processed') {
            await processRefund(payload.payload?.refund?.entity, 'processed')
        } else if (payload.event === 'refund.failed') {
            await processRefund(payload.payload?.refund?.entity, 'failed')
        }
        eventRecord.status = 'processed'
        eventRecord.processedAt = new Date()
        await eventRecord.save()
        return res.json({ success: true })
    } catch (error) {
        eventRecord.status = 'failed'
        eventRecord.failureReason = error.message
        await eventRecord.save()
        console.error(`Razorpay webhook ${eventId} failed:`, error.message)
        return res.status(500).json({ success: false, message: 'Webhook processing failed' })
    }
}
