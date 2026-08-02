import mongoose from 'mongoose'

const conversationSchema = new mongoose.Schema({
    type: { type: String, enum: ['user-doctor', 'doctor-admin'], required: true },
    userId: { type: String, default: null },
    doctorId: { type: String, required: true },
    adminId: { type: String, default: null },
    adminEmail: { type: String, default: null },
    lastMessage: { type: String, default: '' },
    lastMessageAt: { type: Number, default: null }
}, { timestamps: true })

conversationSchema.index({ type: 1, userId: 1, doctorId: 1, adminId: 1 }, { unique: true })

export default mongoose.models.chatConversation || mongoose.model('chatConversation', conversationSchema)
