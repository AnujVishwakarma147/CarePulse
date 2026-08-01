import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema({
    userId:{ type: String, required: true },
    docId:{ type: String, required: true },
    slotDate:{ type: String, required: true },
    slotTime:{ type: String, required: true },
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
    refundStatus: { type: String, default: 'not_required' },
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
    status: { type: String, default: 'Pending' }, 
    confirmedAt: { type: Number, default: null },
    specialApprovalRequired: { type: Boolean, default: false },
    paymentDueAt: { type: Number, default: null },
    paymentWindowMinutes: { type: Number, default: null }
})

const appointmentModel = mongoose.models.appointment || mongoose.model('appointments', appointmentSchema)
export default appointmentModel;
