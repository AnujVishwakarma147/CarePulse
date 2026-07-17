import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import doctorModel from '../models/doctorModel.js'
import adminModel from '../models/adminModel.js'
import { sendOtpMail } from '../emailVerify/sendOtpMail.js'

const normalizeEmail = (email) => email?.trim().toLowerCase()

const getAccount = async (role, email, createAdmin = false) => {
    if (role === 'doctor') return doctorModel.findOne({ email })

    if (role === 'admin') {
        let admin = await adminModel.findOne({ email })
        const envEmail = normalizeEmail(process.env.ADMIN_EMAIL)

        if (!admin && createAdmin && email === envEmail) {
            const password = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10)
            admin = await adminModel.create({ email, password })
        }
        return admin
    }

    return null
}

export const requestPasswordReset = async (req, res) => {
    try {
        const role = req.params.role?.toLowerCase()
        const email = normalizeEmail(req.body.email)
        if (!['doctor', 'admin'].includes(role) || !email) {
            return res.json({ success: false, message: 'Valid role and email are required' })
        }

        const account = await getAccount(role, email, true)
        if (!account) return res.json({ success: false, message: `${role === 'admin' ? 'Admin' : 'Doctor'} account not found` })

        const otp = Math.floor(100000 + Math.random() * 900000).toString()
        account.otp = otp
        account.otpExpiry = new Date(Date.now() + 10 * 60 * 1000)
        await account.save()
        await sendOtpMail(email, otp)

        res.json({ success: true, message: 'OTP sent to your email' })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: 'Unable to send OTP. Please try again.' })
    }
}

export const verifyPasswordResetOtp = async (req, res) => {
    try {
        const role = req.params.role?.toLowerCase()
        const email = normalizeEmail(req.body.email)
        const otp = req.body.otp?.trim()
        const account = await getAccount(role, email)

        if (!account || !account.otp || !account.otpExpiry) return res.json({ success: false, message: 'Request a new OTP' })
        if (account.otpExpiry < new Date()) return res.json({ success: false, message: 'OTP expired. Request a new OTP' })
        if (account.otp !== otp) return res.json({ success: false, message: 'Invalid OTP' })

        account.otp = null
        account.otpExpiry = null
        await account.save()

        const resetToken = jwt.sign({ email, role, purpose: 'password-reset' }, process.env.JWT_SECRET, { expiresIn: '10m' })
        res.json({ success: true, message: 'OTP verified', resetToken })
    } catch (error) {
        res.json({ success: false, message: 'Unable to verify OTP' })
    }
}

export const resetPassword = async (req, res) => {
    try {
        const role = req.params.role?.toLowerCase()
        const email = normalizeEmail(req.body.email)
        const { newPassword, confirmPassword, resetToken } = req.body

        if (!newPassword || newPassword.length < 8) return res.json({ success: false, message: 'Password must be at least 8 characters' })
        if (newPassword !== confirmPassword) return res.json({ success: false, message: 'Passwords do not match' })

        const decoded = jwt.verify(resetToken, process.env.JWT_SECRET)
        if (decoded.purpose !== 'password-reset' || decoded.email !== email || decoded.role !== role) {
            return res.json({ success: false, message: 'Invalid reset session' })
        }

        const account = await getAccount(role, email)
        if (!account) return res.json({ success: false, message: 'Account not found' })
        account.password = await bcrypt.hash(newPassword, 10)
        await account.save()
        res.json({ success: true, message: 'Password changed successfully' })
    } catch (error) {
        res.json({ success: false, message: 'Reset session expired. Please start again.' })
    }
}
