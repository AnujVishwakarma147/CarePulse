import mongoose from 'mongoose'

const webhookEventSchema = new mongoose.Schema({
    provider: { type: String, required: true, default: 'razorpay' },
    eventId: { type: String, required: true },
    eventType: { type: String, required: true },
    status: { type: String, enum: ['processing', 'processed', 'failed'], default: 'processing' },
    failureReason: { type: String, default: null },
    processedAt: { type: Date, default: null }
}, { timestamps: true })

webhookEventSchema.index({ provider: 1, eventId: 1 }, { unique: true })

export default mongoose.models.webhookEvent || mongoose.model('webhookEvent', webhookEventSchema)
