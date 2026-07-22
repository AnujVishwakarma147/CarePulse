import mongoose from 'mongoose'

const conversationSchema = new mongoose.Schema({
    type: { type: String, enum: ['user-doctor', 'doctor-admin'], required: true },
    userId: { type: String, default: null },
    doctorId: { type: String, required: true },
    adminEmail: { type: String, default: null },
    lastMessage: { type: String, default: '' },
    lastMessageAt: { type: Number, default: Date.now }
}, { timestamps: true })

conversationSchema.index({ type: 1, userId: 1, doctorId: 1, adminEmail: 1 }, { unique: true })

export default mongoose.models.chatConversation || mongoose.model('chatConversation', conversationSchema)
