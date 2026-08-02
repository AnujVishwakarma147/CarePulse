import mongoose from 'mongoose'

const adminSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    otp: { type: String, default: null },
    otpExpiry: { type: Date, default: null },
    otpAttempts: { type: Number, default: 0 },
    resetNonce: { type: String, default: null },
    tokenVersion: { type: Number, default: 0 }
})

export default mongoose.models.admin || mongoose.model('admin', adminSchema)
