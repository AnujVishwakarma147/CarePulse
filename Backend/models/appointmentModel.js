import mongoose from "mongoose";

export const APPOINTMENT_STATUS = Object.freeze({
    PENDING: 'Pending',
    AWAITING_PAYMENT: 'Awaiting Payment',
    CONFIRMED: 'Confirmed',
    COMPLETED: 'Completed',
    CANCELLED: 'Cancelled'
})

const appointmentSchema = new mongoose.Schema({
    userId:{ type: String, required: true },
    docId:{ type: String, required: true },
    slotDate:{ type: String, required: true },
    slotTime:{ type: String, required: true },
    scheduledAt: { type: Date, default: null },
    // Only active appointments have a slot key. A partial unique index makes
    // concurrent bookings for the same doctor/time fail atomically.
    activeSlotKey: { type: String, default: null },
    userData:{ type: Object, required: true },
    docData:{ type: Object, required: true },
    amount:{ type: Number, required: true },
    date :{ type: Number, required: true },
    cancelled:{ type: Boolean, default: false },
    cancelledAt: { type: Number, default: null },
    cancelledBy: { type: String, default: null },
    payment:{type:Boolean, default: false},
    razorpayOrderId: { type: String, default: null },
    razorpayPaymentId: { type: String, default: null },
    paymentOrderLockToken: { type: String, default: null },
    paymentOrderLockUntil: { type: Date, default: null },
    refundStatus: {
        type: String,
        enum: ['not_required', 'processing', 'pending', 'processed', 'failed'],
        default: 'not_required'
    },
    refundId: { type: String, default: null },
    refundAmount: { type: Number, default: 0 },
    refundRequestedAt: { type: Number, default: null },
    refundedAt: { type: Number, default: null },
    refundFailureReason: { type: String, default: null },
    cancellationEmailSent: { type: Boolean, default: false },
    isCompleted:{type:Boolean, default: false},
    completedAt: { type: Number, default: null },
    userCompletionEmailSent: { type: Boolean, default: false },
    doctorCompletionEmailSent: { type: Boolean, default: false },
    status: {
        type: String,
        enum: Object.values(APPOINTMENT_STATUS),
        default: APPOINTMENT_STATUS.PENDING
    },
    confirmedAt: { type: Number, default: null },
    specialApprovalRequired: { type: Boolean, default: false },
    paymentDueAt: { type: Number, default: null },
    paymentWindowMinutes: { type: Number, default: null }
}, { timestamps: true })

appointmentSchema.index(
    { activeSlotKey: 1 },
    { unique: true, partialFilterExpression: { activeSlotKey: { $type: 'string' } } }
)
appointmentSchema.index({ userId: 1, date: -1 })
appointmentSchema.index({ docId: 1, scheduledAt: 1 })
appointmentSchema.index({ status: 1, paymentDueAt: 1 })

const appointmentModel = mongoose.models.appointment || mongoose.model('appointments', appointmentSchema)
export default appointmentModel;
