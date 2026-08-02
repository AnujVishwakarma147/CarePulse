import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import userModel from '../models/userModel.js'
import doctorModel from '../models/doctorModel.js'
import adminModel from '../models/adminModel.js'
import { sendOtpMail } from '../emailVerify/sendOtpMail.js'
import { createOtp, createResetNonce, hashSecret, secretsMatch } from '../services/passwordSecurity.js'

const RESET_ROLES = Object.freeze({ user: userModel, doctor: doctorModel, admin: adminModel })
const GENERIC_REQUEST_MESSAGE = 'If the account exists, an OTP has been sent.'
const normalizeEmail = email => String(email || '').trim().toLowerCase()

const getAccount = async (role, email) => {
    const Model = RESET_ROLES[role]
    return Model ? Model.findOne({ email }) : null
}

export const requestPasswordReset = async (req, res) => {
    const role = req.params.role?.toLowerCase()
    const email = normalizeEmail(req.body.email)
    if (!RESET_ROLES[role] || !email) {
        return res.status(400).json({ success: false, message: 'Valid role and email are required' })
    }

    try {
        const account = await getAccount(role, email)
        if (account) {
            const otp = createOtp()
            account.otp = hashSecret(otp)
            account.otpExpiry = new Date(Date.now() + 10 * 60 * 1000)
            account.otpAttempts = 0
            account.resetNonce = null
            await account.save()
            await sendOtpMail(email, otp)
        }
    } catch (error) {
        // Do not reveal whether an email exists or whether mail delivery failed.
        console.error('Password reset request failed:', error.message)
    }

    return res.json({ success: true, message: GENERIC_REQUEST_MESSAGE })
}

export const verifyPasswordResetOtp = async (req, res) => {
    try {
        const role = req.params.role?.toLowerCase()
        const email = normalizeEmail(req.body.email)
        const otp = String(req.body.otp || '').trim()
        const account = await getAccount(role, email)

        if (!account?.otp || !account.otpExpiry) {
            return res.status(400).json({ success: false, message: 'Invalid or expired OTP' })
        }
        if (account.otpExpiry < new Date()) {
            account.otp = null
            account.otpExpiry = null
            await account.save()
            return res.status(400).json({ success: false, message: 'Invalid or expired OTP' })
        }
        if ((account.otpAttempts || 0) >= 5) {
            return res.status(429).json({ success: false, message: 'Too many invalid OTP attempts. Request a new OTP.' })
        }
        if (!secretsMatch(otp, account.otp)) {
            account.otpAttempts = (account.otpAttempts || 0) + 1
            await account.save()
            return res.status(400).json({ success: false, message: 'Invalid or expired OTP' })
        }

        const nonce = createResetNonce()
        account.otp = null
        account.otpExpiry = null
        account.otpAttempts = 0
        account.resetNonce = hashSecret(nonce)
        await account.save()

        const resetToken = jwt.sign(
            { sub: account._id.toString(), role, purpose: 'password-reset', nonce },
            process.env.JWT_SECRET,
            { expiresIn: '10m' }
        )
        return res.json({ success: true, message: 'OTP verified', resetToken })
    } catch (error) {
        console.error('OTP verification failed:', error.message)
        return res.status(400).json({ success: false, message: 'Unable to verify OTP' })
    }
}

export const resetPassword = async (req, res) => {
    try {
        const role = req.params.role?.toLowerCase()
        const email = normalizeEmail(req.body.email)
        const { newPassword, confirmPassword, resetToken } = req.body

        if (!RESET_ROLES[role]) return res.status(400).json({ success: false, message: 'Invalid account role' })
        if (!newPassword || newPassword.length < 8) return res.status(400).json({ success: false, message: 'Password must be at least 8 characters' })
        if (!/[a-z]/i.test(newPassword) || !/\d/.test(newPassword)) {
            return res.status(400).json({ success: false, message: 'Password must include a letter and a number' })
        }
        if (newPassword !== confirmPassword) return res.status(400).json({ success: false, message: 'Passwords do not match' })

        const decoded = jwt.verify(resetToken, process.env.JWT_SECRET)
        const account = await getAccount(role, email)
        if (
            decoded.purpose !== 'password-reset' ||
            decoded.role !== role ||
            decoded.sub !== account?._id.toString() ||
            !secretsMatch(decoded.nonce, account?.resetNonce)
        ) {
            return res.status(400).json({ success: false, message: 'Invalid reset session' })
        }

        account.password = await bcrypt.hash(newPassword, 10)
        account.resetNonce = null
        account.tokenVersion = (account.tokenVersion || 0) + 1
        await account.save()
        return res.json({ success: true, message: 'Password changed successfully. Please sign in again.' })
    } catch (error) {
        return res.status(400).json({ success: false, message: 'Reset session expired. Please start again.' })
    }
}
