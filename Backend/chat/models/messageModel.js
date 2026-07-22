import mongoose from 'mongoose'

const messageSchema = new mongoose.Schema({
    conversationId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    senderRole: { type: String, enum: ['user', 'doctor', 'admin'], required: true },
    senderId: { type: String, required: true },
    text: { type: String, required: true, maxlength: 2000 },
    readBy: { type: [String], default: [] }
}, { timestamps: true })

messageSchema.index({ conversationId: 1, createdAt: 1 })

export default mongoose.models.chatMessage || mongoose.model('chatMessage', messageSchema)
