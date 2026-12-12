import doctorModel from "../models/doctorModel.js"
import bcrypt from "bcrypt"
import fs from 'fs'
import appointmentModel from "../models/appointmentModel.js"
import nodemailer from 'nodemailer' // Mail bhejne ke liye add kiya
import { v2 as cloudinary } from 'cloudinary'
import sharp from 'sharp'
import { hydrateAppointments } from '../services/hydrateAppointments.js'
import {
    cancelAppointment as cancelAppointmentTransition,
    completeAppointment,
    confirmAppointment
} from '../services/appointmentService.js'
import { issueAuthToken } from '../services/authToken.js'
import { clearSessionCookie, setSessionCookie } from '../services/sessionCookie.js'
import { uniqueDoctorProfiles } from '../services/uniqueDoctorProfiles.js'
import { fileURLToPath } from 'node:url'

const uploadCompressedDoctorImage = async (imagePath) => {
    const imageBuffer = await sharp(imagePath)
        .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 85 })
        .toBuffer()

    return new Promise((resolve, reject) => {
        const upload = cloudinary.uploader.upload_stream(
            { resource_type: 'image', folder: 'CarePulse/doctors' },
            (error, result) => error ? reject(error) : resolve(result)
        )
        upload.end(imageBuffer)
    })
}

// Email Transporter Setup
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS
    }
});

const isBcryptHash = (value) => /^\$2[aby]\$\d{2}\$/.test(value || '')

const verifyDoctorPassword = async (doctor, password) => {
    if (isBcryptHash(doctor.password)) {
        return bcrypt.compare(password, doctor.password)
    }

    if (doctor.password === password) {
        const salt = await bcrypt.genSalt(10)
        doctor.password = await bcrypt.hash(password, salt)
        await doctor.save()
        return true
    }

    return false
}

// API to change doctor availability
const changeAvailablity = async (req, res) => {
    try {
        const docId = req.docId;
        const docData = await doctorModel.findById(docId);
        if (!docData) {
            return res.json({ success: false, message: 'Doctor not found' });
        }
        await doctorModel.findByIdAndUpdate(docId, { available: !docData.available });
        res.json({ success: true, message: 'Availablity Changed' });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

// API to get all doctors list
const doctorList = async (req, res) => {
    try {
        // Keep directory responses small: authentication fields and appointment
        // state are not needed by the public doctor cards.
        const records = await doctorModel.find({}).select('-password -email -image -slots_booked -otp -otpExpiry -otpAttempts -resetNonce -tokenVersion').lean()
        const doctors = uniqueDoctorProfiles(records)
        res.json({ success: true, doctors })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// Serve each portrait separately so directory metadata does not transfer dozens
// of embedded base64 images before the browser needs to display them.
const doctorImage = async (req, res) => {
    try {
        const doctor = await doctorModel.findById(req.params.docId).select('image').lean()
        if (!doctor?.image) return res.sendStatus(404)

        if (/^https?:\/\//i.test(doctor.image)) return res.redirect(302, doctor.image)

        const localImage = doctor.image.match(/^(?:local:|.*\/)(doc\d+\.webp)$/i)
        if (localImage) {
            const imagePath = fileURLToPath(new URL(`../../frontend/src/assets/${localImage[1]}`, import.meta.url))
            await fs.promises.access(imagePath)
            return res.sendFile(imagePath, { headers: { 'Cache-Control': 'public, max-age=3600' } })
        }

        const match = doctor.image.match(/^data:(image\/[a-z0-9.+-]+)(?:;[^,]*)?;base64,([a-z0-9+/=\s]+)$/i)
        if (!match) return res.sendStatus(404)

        res.set({ 'Content-Type': match[1], 'Cache-Control': 'public, max-age=3600' })
        return res.send(Buffer.from(match[2].replace(/\s/g, ''), 'base64'))
    } catch (error) {
        console.log(error)
        return res.sendStatus(404)
    }
}

// API for doctor login
const loginDoctor = async (req, res) => {
    try {
        const { email, password } = req.body
        const normalizedEmail = email?.trim().toLowerCase()
        const normalizedPassword = typeof password === 'string' ? password.trim() : ''

        if (!normalizedEmail || !normalizedPassword) {
            return res.json({ success: false, message: 'Invalid credentials' })
        }
        const escapedEmail = normalizedEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        const doctor = await doctorModel.findOne({
            email: { $regex: new RegExp(`^${escapedEmail}$`, 'i') }
        })
        if (!doctor) {
            return res.json({ success: false, message: 'Invalid credentials' })
        }
        const isMatch = await verifyDoctorPassword(doctor, normalizedPassword)
        if (isMatch) {
            const token = issueAuthToken(doctor, 'doctor', process.env.DOCTOR_JWT_EXPIRES_IN || '1d')
            setSessionCookie(res, 'doctor', token)
            res.json({ success: true, authenticated: true })
        } else {
            res.json({ success: false, message: 'Invalid credentials' })
        }
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to get doctor appointments
const appointmentsDoctor = async (req, res) => {
    try {
        const docId = req.docId
        const appointments = await appointmentModel.find({ docId })
        res.json({ success: true, appointments: await hydrateAppointments(appointments) })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// Confirm a pending appointment and start its payment window.
const appointmentConfirm = async (req, res) => {
    try {
        const { appointmentId } = req.body
        const docId = req.docId

        const { appointment: appointmentData, timing: paymentTiming } = await confirmAppointment({ appointmentId, doctorId: docId })

            res.json({ success: true, message: 'Appointment confirmed successfully' })

            // Send the notification in the background so the confirmation UI
            // does not wait for the email provider.
            const mailOptions = {
                from: process.env.MAIL_USER,
                to: appointmentData.userData.email,
                subject: `Appointment Confirmed - Payment Required`,
                text: `Hello ${appointmentData.userData.name},\n\nGood news! ${appointmentData.docData.name} has confirmed your appointment on ${appointmentData.slotDate} at ${appointmentData.slotTime}.\n\nPlease complete the payment within ${paymentTiming.paymentWindowMinutes} minute${paymentTiming.paymentWindowMinutes === 1 ? '' : 's'}. Payment closes before the appointment starts; unpaid appointments are automatically cancelled.\n\nThank you,\nCarePulse`
            }
            transporter.sendMail(mailOptions).catch((emailError) => {
                console.log("Email sending failed to user: ", emailError.message)
            })
    } catch (error) {
        console.log(error)
        res.status(error.statusCode || 500).json({ success: false, message: error.message })
    }
}

// API to mark appointment as completed
const appointmentComplete = async (req, res) => {
    try {
        const { appointmentId } = req.body
        const docId = req.docId
        await completeAppointment({ appointmentId, doctorId: docId })
        res.json({ success: true, message: 'Appointment completed' })
    } catch (error) {
        console.log(error)
        res.status(error.statusCode || 500).json({ success: false, message: error.message })
    }
}

// API to cancel appointment
const appointmentCancel = async (req, res) => {
    try {
        const { appointmentId } = req.body
        const docId = req.docId
        const result = await cancelAppointmentTransition({ appointmentId, actor: { role: 'doctor', id: docId } })
        const refundResult = result.refund

        const message = refundResult.status === 'processed'
            ? 'Appointment cancelled and refund processed'
            : refundResult.status === 'pending'
                ? 'Appointment cancelled and refund initiated'
                : refundResult.status === 'failed'
                    ? 'Appointment cancelled. Refund needs manual review'
                    : 'Appointment cancelled and patient notified'

        res.json({ success: true, message: result.alreadyCancelled ? 'Appointment is already cancelled' : message, refundStatus: refundResult.status })
    } catch (error) {
        console.log(error)
        res.status(error.statusCode || 500).json({ success: false, message: error.message })
    }
}

// API to get doctor dashboard data
const doctorDashboard = async (req, res) => {
    try {
        const docId = req.docId
        const appointments = await appointmentModel.find({ docId })

        let earnings = 0
        appointments.map(item => {
            if(!item.cancelled && (item.isCompleted || item.payment)){
                earnings += item.amount
            }
        })

        let patients = []
        appointments.map((item) => {
            if(!patients.includes(item.userId)){
                patients.push(item.userId)
            }
        })

        const dashData = {
            earnings,
            appointments: appointments.length,
            patients: patients.length,
            latestAppointments: (await hydrateAppointments(appointments)).reverse().slice(0,5)
        }
        res.json({ success: true, dashData })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to get doctor profile
const doctorProfile = async (req, res) => {
    try {
        const docId = req.docId
        const profileData = await doctorModel.findById(docId).select('-password')
        res.json({ success: true, profileData })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to update doctor profile
const updateDoctorProfile = async (req, res) => {
    const imageFile = req.file
    try {
        const docId = req.docId
        const { fees, address, available } = req.body
        const updateData = {
            fees: Number(fees),
            address: typeof address === 'string' ? JSON.parse(address) : address,
            available: available === true || available === 'true'
        }

        if (imageFile) {
            const imageUpload = await uploadCompressedDoctorImage(imageFile.path)
            updateData.image = imageUpload.secure_url
        }

        await doctorModel.findByIdAndUpdate(docId, updateData, { runValidators: true })
        res.json({ success: true, message: 'Profile Updated' })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    } finally {
        if (imageFile?.path) await fs.promises.unlink(imageFile.path).catch(() => {})
    }
}

const logoutDoctor = (req, res) => {
    clearSessionCookie(res, 'doctor')
    res.json({ success: true, message: 'Signed out' })
}

// Naye function 'appointmentConfirm' ko yahan export kiya hai
export { changeAvailablity, doctorList, doctorImage, loginDoctor, logoutDoctor, appointmentsDoctor, appointmentCancel, appointmentComplete, doctorDashboard, doctorProfile, updateDoctorProfile, appointmentConfirm }
