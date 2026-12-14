import validator from 'validator'
import bcrypt from 'bcrypt'
import crypto from 'crypto'
import fs from 'fs'
import sharp from 'sharp'
import userModel from '../models/userModel.js'
import {v2 as cloudinary} from 'cloudinary'
import doctorModel from '../models/doctorModel.js'
import appointmentModel, { APPOINTMENT_STATUS } from '../models/appointmentModel.js'
import razorpay from 'razorpay'
import nodemailer from 'nodemailer' 
import { hydrateAppointments } from '../services/hydrateAppointments.js'
import { getAppointmentStartTime, requiresSpecialApproval } from '../services/appointmentTiming.js'
import { cancelAppointment as cancelAppointmentTransition } from '../services/appointmentService.js'
import { issueAuthToken } from '../services/authToken.js'
import { toPaise, verifyRazorpaySignature } from '../services/paymentSecurity.js'
import authExchangeModel from '../models/authExchangeModel.js'
import { clearSessionCookie, setSessionCookie } from '../services/sessionCookie.js'
import { scheduleBackgroundTask } from '../services/backgroundTasks.js'

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS
    }
});

// API to register user
const registerUser = async (req, res) => {
    try {
        const { name, password } = req.body
        const email = req.body.email?.trim().toLowerCase()

        if (!name || !password || !email) {
            return res.json({ success: false, message: 'Missing Details' })
        }

        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: 'Enter a valid email' })
        }

        if (password.length < 8 || !/[a-z]/i.test(password) || !/\d/.test(password)) {
            return res.json({ success: false, message: 'Password must be at least 8 characters and include a letter and number' })
        }

        const existingUser = await userModel.findOne({ email })
        if (existingUser) {
            return res.json({ success: false, message: 'User already exists' })
        }

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password, salt)

        const userData = {
            name: name.trim(),
            email,
            password: hashedPassword
        }

        const newUser = new userModel(userData)
        await newUser.save()

        const token = issueAuthToken(newUser, 'user', process.env.JWT_EXPIRES_IN || '7d')
        setSessionCookie(res, 'user', token)
        res.json({ success: true, authenticated: true, message: "Account created successfully" })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API for user login
const loginUser = async (req, res) => {
    try {
        const email = req.body.email?.trim().toLowerCase()
        const { password } = req.body
        const user = await userModel.findOne({ email })

        if (!user) {
            return res.json({ success: false, message: 'User does not exist' })
        }
        if (!user.password) {
            return res.json({
                success: false,
                code: 'PASSWORD_SETUP_REQUIRED',
                message: 'This account does not have a password yet. Verify your email to set one, or continue with Google.'
            })
        }

        const isMatch = await bcrypt.compare(password, user.password)
        if (isMatch) {
            const token = issueAuthToken(user, 'user', process.env.JWT_EXPIRES_IN || '7d')
            setSessionCookie(res, 'user', token)
            res.json({ success: true, authenticated: true })
        } else {
            res.json({ success: false, message: 'Invalid credentials' })
        }
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// Let a Google-authenticated patient add password sign-in without relying on email delivery.
const setGoogleAccountPassword = async (req, res) => {
    try {
        const { password, confirmPassword } = req.body
        if (!password || password.length < 8 || !/[a-z]/i.test(password) || !/\d/.test(password)) {
            return res.status(400).json({ success: false, message: 'Password must be at least 8 characters and include a letter and number' })
        }
        if (password !== confirmPassword) {
            return res.status(400).json({ success: false, message: 'Passwords do not match' })
        }

        const user = await userModel.findById(req.userId)
        if (!user) return res.status(404).json({ success: false, message: 'User not found' })
        if (!user.googleId || user.password) {
            return res.status(409).json({ success: false, message: 'Password sign-in is already set up for this account' })
        }

        user.password = await bcrypt.hash(password, 10)
        user.tokenVersion = (user.tokenVersion || 0) + 1
        await user.save()

        const token = issueAuthToken(user, 'user', process.env.JWT_EXPIRES_IN || '7d')
        setSessionCookie(res, 'user', token)
        return res.json({ success: true, message: 'Password sign-in is now enabled for your account' })
    } catch (error) {
        console.error('Google account password setup failed:', error.message)
        return res.status(500).json({ success: false, message: 'Unable to set a password right now' })
    }
}

// API to get user profile data
const getProfile = async (req, res) => {
    try {
        const userId = req.userId
        const userRecord = await userModel.findById(userId).select('+password')
        if (!userRecord) {
            return res.status(404).json({ success: false, message: 'User not found' })
        }
        const userData = userRecord.toObject()
        userData.hasPassword = Boolean(userData.password)
        userData.hasGoogleSignIn = Boolean(userData.googleId)
        delete userData.password
        delete userData.googleId
        res.json({ success: true, userData })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to update user profile
const updateProfile = async (req,res) => {
    const imageFile = req.file
    try {
        const userId = req.userId
        const {name, phone, address, dob , gender} = req.body

        const user = await userModel.findById(userId)
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' })
        }

        const updateData = {}
        if (typeof name === 'string' && name.trim()) updateData.name = name.trim()
        if (typeof phone === 'string') updateData.phone = phone.trim()
        if (typeof dob === 'string') updateData.dob = dob
        if (typeof gender === 'string') updateData.gender = gender
        if (address) {
            updateData.address = typeof address === 'string' ? JSON.parse(address) : address
        }

        if(imageFile){
            await sharp(imageFile.path).metadata()
            const imageUpload = await cloudinary.uploader.upload(imageFile.path,{resource_type:'image'})
            updateData.image = imageUpload.secure_url
        }

        const userData = await userModel
            .findByIdAndUpdate(userId, updateData, { returnDocument: 'after', runValidators: true })
            .select('-password')

        res.json({success:true,message:"Profile Updated",userData})
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    } finally {
        if (imageFile?.path) await fs.promises.unlink(imageFile.path).catch(() => {})
    }
}

// API to book appointment (UPDATED)
const bookAppointment = async (req,res) => {
    try {
        const {userId} = req
        const {docId, slotDate, slotTime} = req.body
        const docData = await doctorModel.findById(docId).select('-password')
        if (!docData) return res.status(404).json({ success: false, message: 'Doctor not found' })

        const approval = requiresSpecialApproval(slotDate, slotTime)
        if (!approval) {
            return res.json({ success: false, message: 'Invalid appointment date or time' })
        }
        if (approval.startTime <= Date.now()) {
            return res.json({ success: false, message: 'This appointment time has already passed' })
        }

        if(!docData.available){
            return res.json({success:false, message:"Doctor is not available"})
        }

        const userData = await userModel.findById(userId).select('-password')
        if (!userData) return res.status(404).json({ success: false, message: 'User not found' })
        const { slots_booked: ignoredSlots, ...safeDoctorData } = docData.toObject()

        const appointmentData = {
            userId, docId, slotDate, slotTime,
            scheduledAt: new Date(approval.startTime),
            activeSlotKey: `${docId}:${approval.startTime}`,
            userData: userData.toObject(), docData: safeDoctorData,
            amount: docData.fees, date: Date.now(),
            status: 'Pending',
            specialApprovalRequired: approval.required
        }

        const newAppointment = new appointmentModel(appointmentData)
        await newAppointment.save()
        
        await doctorModel.findByIdAndUpdate(docId, {
            $addToSet: { [`slots_booked.${slotDate}`]: slotTime }
        })
        
        const bookingMessage = approval.required
            ? 'Appointment is less than 15 minutes away. Special doctor approval requested.'
            : 'Appointment Requested. Doctor will confirm soon.'
        // Vercel must keep the function alive while these emails send.
        const mailOptions = {
            from: process.env.MAIL_USER,
            to: safeDoctorData.email,
            subject: approval.required ? `Urgent Appointment Approval - ${userData.name}` : `New Appointment Request - ${userData.name}`,
            text: `Hello Dr. ${safeDoctorData.name},\n\nYou have a new appointment request from ${userData.name} for ${slotDate} at ${slotTime}.${approval.required ? '\n\nThe appointment starts in less than 15 minutes and requires your special approval.' : ''}\n\nPlease log in to your dashboard to confirm this appointment.`
        }
        const patientMailOptions = {
            from: process.env.MAIL_USER,
            to: userData.email,
            subject: 'Appointment Request Received - CarePulse',
            text: `Hello ${userData.name},\n\nYour appointment request with ${safeDoctorData.name} for ${slotDate} at ${slotTime} has been received. It is pending the doctor's approval. We will email you when the doctor responds; if approved, you can pay from My Appointments.\n\nCarePulse`
        }
        scheduleBackgroundTask(Promise.allSettled([
            transporter.sendMail(mailOptions),
            transporter.sendMail(patientMailOptions)
        ]).then(results => {
            results.forEach((result, index) => {
                if (result.status === 'rejected') {
                    console.error(`${index === 0 ? 'Doctor request' : 'Patient booking'} email failed:`, result.reason?.message)
                }
            })
        }))
        res.json({success:true, message: bookingMessage})
        
    } catch (error) {
        console.log(error)
        if (error?.code === 11000 && error?.keyPattern?.activeSlotKey) {
            return res.status(409).json({ success: false, message: 'This slot was just booked. Please choose another time.' })
        }
        res.status(500).json({ success: false, message: 'Unable to book appointment' })
    }
}

// API to get user appointments
const listAppointment = async (req,res) => {
    try {
        const userId = req.userId
        const appointments = await appointmentModel.find({userId}).sort({cancelled: 1, date:-1})
        res.json({success:true, appointments: await hydrateAppointments(appointments)})
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to cancel appointment
const cancelAppointment = async (req,res) => {
    try {
        const appointmentId = req.body.appointmentId
        const userId = req.userId

        const result = await cancelAppointmentTransition({ appointmentId, actor: { role: 'user', id: userId } })
        const message = result.alreadyCancelled
            ? 'Appointment is already cancelled'
            : result.refund.status === 'failed'
                ? 'Appointment cancelled. Refund needs manual review.'
                : ['pending', 'processed'].includes(result.refund.status)
                    ? 'Appointment cancelled and refund initiated.'
                    : 'Appointment cancelled.'
        res.json({success:true, message, refundStatus: result.refund.status})
        
    } catch (error) {
        console.log(error)
        res.status(error.statusCode || 500).json({ success: false, message: error.message })
    }
}

const razorpayInstance = new razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
})

const paymentRazorpay = async (req,res) => {
    try {
        const { appointmentId} = req.body
        const appointmentData = await appointmentModel.findById(appointmentId)

        if(!appointmentData || appointmentData.cancelled){
            return res.status(404).json({success:false, message:"Appointment cancelled or not found"})
        }
        if (String(appointmentData.userId) !== String(req.userId)) {
            return res.status(403).json({ success: false, message: 'You cannot pay for this appointment' })
        }
        if (appointmentData.payment) {
            return res.json({ success: true, alreadyPaid: true, message: 'Appointment is already paid' })
        }

        if(![APPOINTMENT_STATUS.AWAITING_PAYMENT, APPOINTMENT_STATUS.CONFIRMED].includes(appointmentData.status)) {
            return res.status(409).json({success:false, message:"Please wait for the doctor's confirmation before paying."})
        }

        const appointmentStart = getAppointmentStartTime(appointmentData.slotDate, appointmentData.slotTime)
        if (!appointmentStart || appointmentStart <= Date.now()) {
            return res.status(409).json({success:false, message:"Appointment has already started. Payment is closed."})
        }
        if (appointmentData.paymentDueAt && appointmentData.paymentDueAt <= Date.now()) {
            return res.status(409).json({success:false, message:"Payment deadline has expired."})
        }

        const amount = toPaise(appointmentData.amount)
        const currency = String(process.env.CURRENCY || 'INR').toUpperCase()
        if (appointmentData.razorpayOrderId) {
            try {
                const existingOrder = await razorpayInstance.orders.fetch(appointmentData.razorpayOrderId)
                if (
                    existingOrder.receipt === appointmentId &&
                    Number(existingOrder.amount) === amount &&
                    existingOrder.currency === currency &&
                    ['created', 'attempted', 'paid'].includes(existingOrder.status)
                ) {
                    return res.json({ success: true, order: existingOrder })
                }
            } catch (error) {
                console.warn(`Stored Razorpay order ${appointmentData.razorpayOrderId} could not be reused:`, error.message)
            }
        }

        const lockToken = crypto.randomUUID()
        const now = new Date()
        const lockedAppointment = await appointmentModel.findOneAndUpdate(
            {
                _id: appointmentId,
                userId: req.userId,
                payment: false,
                cancelled: false,
                $or: [
                    { paymentOrderLockUntil: null },
                    { paymentOrderLockUntil: { $lt: now } }
                ]
            },
            {
                $set: {
                    paymentOrderLockToken: lockToken,
                    paymentOrderLockUntil: new Date(now.getTime() + 30 * 1000)
                }
            },
            { returnDocument: 'after' }
        )
        if (!lockedAppointment) {
            return res.status(409).json({ success: false, message: 'Payment order creation is already in progress. Please retry shortly.' })
        }

        const options = {
            amount,
            currency,
            receipt: appointmentId,
            notes: { appointmentId, userId: req.userId }
        }

        try {
            const order = await razorpayInstance.orders.create(options)
            const stored = await appointmentModel.findOneAndUpdate(
                { _id: appointmentId, paymentOrderLockToken: lockToken, payment: false, cancelled: false },
                {
                    $set: { razorpayOrderId: order.id },
                    $unset: { paymentOrderLockToken: 1, paymentOrderLockUntil: 1 }
                },
                { returnDocument: 'after' }
            )
            if (!stored) return res.status(409).json({ success: false, message: 'Appointment state changed while creating the payment order' })
            return res.json({success:true, order})
        } finally {
            await appointmentModel.updateOne(
                { _id: appointmentId, paymentOrderLockToken: lockToken },
                { $unset: { paymentOrderLockToken: 1, paymentOrderLockUntil: 1 } }
            ).catch(() => {})
        }
        
    } catch (error) {
        console.error('Razorpay order creation failed:', {
            code: error?.error?.code || error?.code,
            description: error?.error?.description || error?.message,
            statusCode: error?.statusCode || error?.response?.status,
            appointmentId: req.body?.appointmentId
        })
        res.status(502).json({ success: false, message: 'Payment could not be started. Check the Razorpay configuration or try again shortly.' })
    }
}

const verifyRazorpay = async (req,res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body
        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({ success: false, message: 'Incomplete payment verification data' })
        }
        if (!verifyRazorpaySignature({
            orderId: razorpay_order_id,
            paymentId: razorpay_payment_id,
            signature: razorpay_signature,
            secret: process.env.RAZORPAY_KEY_SECRET
        })) {
            return res.status(400).json({ success: false, message: 'Invalid payment signature' })
        }

        const appointmentData = await appointmentModel.findOne({ razorpayOrderId: razorpay_order_id })
        if (!appointmentData) return res.status(404).json({ success: false, message: 'Payment order not found' })
        if (String(appointmentData.userId) !== String(req.userId)) {
            return res.status(403).json({ success: false, message: 'You cannot verify this payment' })
        }
        if (appointmentData.cancelled) return res.status(409).json({ success: false, message: 'Appointment has been cancelled' })
        if (appointmentData.payment) {
            if (appointmentData.razorpayPaymentId === razorpay_payment_id) {
                return res.json({ success: true, message: 'Payment already verified' })
            }
            return res.status(409).json({ success: false, message: 'A different payment is already attached to this appointment' })
        }

        const [orderInfo, paymentInfo] = await Promise.all([
            razorpayInstance.orders.fetch(razorpay_order_id),
            razorpayInstance.payments.fetch(razorpay_payment_id)
        ])
        const expectedAmount = toPaise(appointmentData.amount)
        const expectedCurrency = String(process.env.CURRENCY || 'INR').toUpperCase()
        const paymentMatches =
            orderInfo.id === appointmentData.razorpayOrderId &&
            orderInfo.receipt === appointmentData._id.toString() &&
            Number(orderInfo.amount) === expectedAmount &&
            orderInfo.currency === expectedCurrency &&
            orderInfo.status === 'paid' &&
            paymentInfo.order_id === orderInfo.id &&
            Number(paymentInfo.amount) === expectedAmount &&
            paymentInfo.currency === expectedCurrency &&
            paymentInfo.status === 'captured'

        if (!paymentMatches) {
            return res.status(400).json({ success: false, message: 'Payment details do not match this appointment' })
        }

        const updated = await appointmentModel.findOneAndUpdate(
            { _id: appointmentData._id, payment: false, cancelled: false, razorpayOrderId: razorpay_order_id },
            {
                $set: {
                    payment: true,
                    status: APPOINTMENT_STATUS.CONFIRMED,
                    razorpayPaymentId: razorpay_payment_id,
                    refundStatus: 'not_required'
                }
            },
            { returnDocument: 'after', runValidators: true }
        )
        if (!updated) return res.status(409).json({ success: false, message: 'Payment was already processed or appointment state changed' })

            {
                const paymentDetails = `Amount: ₹${updated.amount}\nAppointment: ${updated.slotDate} at ${updated.slotTime}\nPayment ID: ${razorpay_payment_id}`

                scheduleBackgroundTask(Promise.allSettled([
                    transporter.sendMail({
                        from: process.env.MAIL_USER,
                        to: updated.userData.email,
                        subject: 'Payment Successful - Appointment Confirmed',
                        text: `Hello ${updated.userData.name},\n\nYour appointment payment has been received successfully.\n\nDoctor: ${updated.docData.name}\n${paymentDetails}\n\nThank you,\nCarePulse`
                    }),
                    transporter.sendMail({
                        from: process.env.MAIL_USER,
                        to: updated.docData.email,
                        subject: 'Patient Payment Received',
                        text: `Hello ${updated.docData.name},\n\nPayment has been completed for the following appointment.\n\nPatient: ${updated.userData.name}\n${paymentDetails}\n\nCarePulse`
                    })
                ]).then((results) => {
                    results.forEach((result, index) => {
                        if (result.status === 'rejected') {
                            console.log(`${index === 0 ? 'User' : 'Doctor'} payment email failed:`, result.reason?.message)
                        }
                    })
                }))
            }
        res.json({success:true, message:"Payment successful"})
        
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

const googleAuthCallback = async (req, res) => {
    try {
        const code = crypto.randomBytes(32).toString('hex')
        const codeHash = crypto.createHash('sha256').update(code).digest('hex')
        await authExchangeModel.create({
            codeHash,
            userId: req.user._id,
            expiresAt: new Date(Date.now() + 2 * 60 * 1000)
        })
        const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173'
        res.redirect(`${clientUrl}/login?code=${encodeURIComponent(code)}`)
    } catch (error) {
        console.error('Google login error:', error)
        const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173'
        res.redirect(`${clientUrl}/login?error=google_failed`)
    }
}

const exchangeGoogleCode = async (req, res) => {
    try {
        const code = String(req.body.code || '')
        const codeHash = crypto.createHash('sha256').update(code).digest('hex')
        const exchange = await authExchangeModel.findOneAndDelete({ codeHash, expiresAt: { $gt: new Date() } })
        if (!exchange) return res.status(400).json({ success: false, message: 'Google sign-in code is invalid or expired' })
        const user = await userModel.findById(exchange.userId)
        if (!user) return res.status(404).json({ success: false, message: 'User not found' })
        setSessionCookie(res, 'user', issueAuthToken(user, 'user', process.env.JWT_EXPIRES_IN || '7d'))
        return res.json({ success: true, authenticated: true })
    } catch (error) {
        return res.status(400).json({ success: false, message: 'Unable to complete Google sign-in' })
    }
}

const logoutUser = (req, res) => {
    clearSessionCookie(res, 'user')
    res.json({ success: true, message: 'Signed out' })
}

export { 
    registerUser, loginUser, getProfile, updateProfile, bookAppointment,
    listAppointment, cancelAppointment, paymentRazorpay, verifyRazorpay,
    googleAuthCallback, exchangeGoogleCode, logoutUser, setGoogleAccountPassword
}
