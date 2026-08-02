import mongoose from 'mongoose'

const authExchangeSchema = new mongoose.Schema({
    codeHash: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    expiresAt: { type: Date, required: true, expires: 0 }
}, { timestamps: true })

export default mongoose.models.authExchange || mongoose.model('authExchange', authExchangeSchema)
