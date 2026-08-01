import doctorModel from "../models/doctorModel.js"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import appointmentModel from "../models/appointmentModel.js"
import nodemailer from 'nodemailer' // Mail bhejne ke liye add kiya
import { v2 as cloudinary } from 'cloudinary'
import sharp from 'sharp'
import { notifyAppointmentCompletion } from '../services/appointmentCompletion.js'
import { hydrateAppointments } from '../services/hydrateAppointments.js'
import { getPaymentDeadline } from '../services/appointmentTiming.js'
import { notifyDoctorCancellation, refundAppointmentPayment } from '../services/appointmentRefund.js'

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
        const doctors = await doctorModel.find({}).select(['-password', '-email'])
        res.json({ success: true, doctors })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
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
            const token = jwt.sign({ id: doctor._id }, process.env.JWT_SECRET)
            res.json({ success: true, token })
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

        const appointmentData = await appointmentModel.findById(appointmentId)

        if (appointmentData && appointmentData.docId === docId && !appointmentData.cancelled) {
            const confirmedAt = Date.now()
            const paymentTiming = getPaymentDeadline(appointmentData.slotDate, appointmentData.slotTime, confirmedAt)
            if (!paymentTiming) {
                return res.json({ success: false, message: 'Appointment is too close or has already started' })
            }

            await appointmentModel.findByIdAndUpdate(appointmentId, { 
                status: 'Confirmed', 
                confirmedAt,
                paymentDueAt: paymentTiming.paymentDueAt,
                paymentWindowMinutes: paymentTiming.paymentWindowMinutes
            })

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
        } else {
            res.json({ success: false, message: 'Confirmation Failed' })
        }
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to mark appointment as completed
const appointmentComplete = async (req, res) => {
    try {
        const { appointmentId } = req.body
        const docId = req.docId
        const appointmentData = await appointmentModel.findById(appointmentId)

        if(appointmentData && appointmentData.docId === docId){
            appointmentData.isCompleted = true
            appointmentData.status = 'Completed'
            appointmentData.completedAt = Date.now()
            await appointmentData.save()
            res.json({ success: true, message: 'Appointment completed' })

            notifyAppointmentCompletion(appointmentData).catch(error => {
                console.error('Completion notification failed:', error.message)
            })
        } else {
            res.json({ success: false, message: 'Mark Failed' })
        }
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to cancel appointment
const appointmentCancel = async (req, res) => {
    try {
        const { appointmentId } = req.body
        const docId = req.docId
        const existingAppointment = await appointmentModel.findById(appointmentId)

        if (!existingAppointment || existingAppointment.docId !== docId) {
            return res.json({ success: false, message: 'Cancellation Failed' })
        }

        if (existingAppointment.cancelled) {
            return res.json({
                success: true,
                message: 'Appointment is already cancelled',
                refundStatus: existingAppointment.refundStatus
            })
        }

        const appointmentData = await appointmentModel.findOneAndUpdate(
            { _id: appointmentId, docId, cancelled: false },
            {
                $set: {
                    cancelled: true,
                    status: 'Cancelled',
                    cancelledAt: Date.now(),
                    cancelledBy: 'doctor',
                    refundStatus: existingAppointment.payment ? 'processing' : 'not_required'
                }
            },
            { new: true }
        )

        if (!appointmentData) {
            return res.json({ success: true, message: 'Appointment is already cancelled' })
        }

        const docData = await doctorModel.findById(docId)
        const slotsBooked = docData?.slots_booked || {}
        if (slotsBooked[appointmentData.slotDate]) {
            slotsBooked[appointmentData.slotDate] = slotsBooked[appointmentData.slotDate]
                .filter(slot => slot !== appointmentData.slotTime)
            await doctorModel.findByIdAndUpdate(docId, { slots_booked: slotsBooked })
        }

        let refundResult = { status: 'not_required', amount: 0 }
        if (appointmentData.payment) {
            try {
                refundResult = await refundAppointmentPayment(appointmentData)
            } catch (refundError) {
                refundResult = { status: 'failed', amount: appointmentData.amount }
                await appointmentModel.findByIdAndUpdate(appointmentId, {
                    refundStatus: 'failed',
                    refundFailureReason: refundError.message
                })
                console.error(`Refund failed for appointment ${appointmentId}:`, refundError.message)
            }
        }

        let emailSent = false
        try {
            emailSent = await notifyDoctorCancellation(appointmentData, refundResult)
        } catch (emailError) {
            console.error(`Cancellation email failed for appointment ${appointmentId}:`, emailError.message)
        }

        const message = refundResult.status === 'processed'
            ? 'Appointment cancelled and refund processed'
            : refundResult.status === 'pending'
                ? 'Appointment cancelled and refund initiated'
                : refundResult.status === 'failed'
                    ? 'Appointment cancelled. Refund needs manual review'
                    : 'Appointment cancelled and patient notified'

        res.json({ success: true, message, refundStatus: refundResult.status, emailSent })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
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
    try {
        const docId = req.docId
        const { fees, address, available } = req.body
        const updateData = {
            fees: Number(fees),
            address: typeof address === 'string' ? JSON.parse(address) : address,
            available: available === true || available === 'true'
        }

        if (req.file) {
            const imageUpload = await uploadCompressedDoctorImage(req.file.path)
            updateData.image = imageUpload.secure_url
        }

        await doctorModel.findByIdAndUpdate(docId, updateData, { runValidators: true })
        res.json({ success: true, message: 'Profile Updated' })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// Naye function 'appointmentConfirm' ko yahan export kiya hai
export { changeAvailablity, doctorList, loginDoctor, appointmentsDoctor, appointmentCancel, appointmentComplete, doctorDashboard, doctorProfile, updateDoctorProfile, appointmentConfirm }
