import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String }, 
    image: { type: String, default: "" },
    address: { type: Object, default: { line1: '', line2: '' } },
    gender: { type: String, default: "Not Selected" },
    dob: { type: String, default: "Not Selected" },
    phone: { type: String, default: "000000000" },
    googleId: { type: String, default: null },
    isLoggedIn: { type: Boolean, default: false },
    otp: { type: String, default: null },
    otpExpiry: { type: Date, default: null },
    otpAttempts: { type: Number, default: 0 },
    resetNonce: { type: String, default: null },
    tokenVersion: { type: Number, default: 0 }
});

const userModel = mongoose.models.user || mongoose.model('user', userSchema);
export default userModel;
