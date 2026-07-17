import mongoose from 'mongoose'

const adminSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    otp: { type: String, default: null },
    otpExpiry: { type: Date, default: null }
})

export default mongoose.models.admin || mongoose.model('admin', adminSchema)
