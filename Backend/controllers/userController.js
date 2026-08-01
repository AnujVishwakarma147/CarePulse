import validator from 'validator'
import bcrypt from 'bcrypt'
import userModel from '../models/userModel.js'
import jwt from 'jsonwebtoken'
import {v2 as cloudinary} from 'cloudinary'
import doctorModel from '../models/doctorModel.js'
import appointmentModel from '../models/appointmentModel.js'
import razorpay from 'razorpay'
import { sendOtpMail } from '../emailVerify/sendOtpMail.js'
import nodemailer from 'nodemailer' 
import { hydrateAppointments } from '../services/hydrateAppointments.js'
import { getAppointmentStartTime, requiresSpecialApproval } from '../services/appointmentTiming.js'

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
        const { name, email, password } = req.body

        if (!name || !password || !email) {
            return res.json({ success: false, message: 'Missing Details' })
        }

        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: 'Enter a valid email' })
        }

        if (password.length < 8) {
            return res.json({ success: false, message: 'Enter a strong password' })
        }

        const existingUser = await userModel.findOne({ email })
        if (existingUser) {
            return res.json({ success: false, message: 'User already exists' })
        }

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password, salt)

        const userData = {
            name,
            email,
            password: hashedPassword,
            isVerified: true
        }

        const newUser = new userModel(userData)
        await newUser.save()

        const token = jwt.sign(
            { id: newUser._id },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        )

        res.json({ success: true, token, message: "Account created successfully" })

    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API for user login
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body
        const user = await userModel.findOne({ email })

        if (!user) {
            return res.json({ success: false, message: 'User does not exist' })
        }
        if (!user.password) {
            return res.json({ success: false, message: 'This account uses Google Sign-In. Please log in with Google.' })
        }

        const isMatch = await bcrypt.compare(password, user.password)
        if (isMatch) {
            const token = jwt.sign(
                { id: user._id },
                process.env.JWT_SECRET,
                { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
            )
            res.json({ success: true, token })
        } else {
            res.json({ success: false, message: 'Invalid credentials' })
        }
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to get user profile data
const getProfile = async (req, res) => {
    try {
        const userId = req.userId
        const userData = await userModel.findById(userId).select('-password')
        if (!userData) {
            return res.status(404).json({ success: false, message: 'User not found' })
        }
        res.json({ success: true, userData })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to update user profile
const updateProfile = async (req,res) => {
    try {
        const {userId,name, phone, address, dob , gender} = req.body
        const imageFile = req.file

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
            const imageUpload = await cloudinary.uploader.upload(imageFile.path,{resource_type:'image'})
            updateData.image = imageUpload.secure_url
        }

        const userData = await userModel
            .findByIdAndUpdate(userId, updateData, { new: true, runValidators: true })
            .select('-password')

        res.json({success:true,message:"Profile Updated",userData})
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

// API to book appointment (UPDATED)
const bookAppointment = async (req,res) => {
    try {
        const {userId} = req
        const {docId, slotDate, slotTime} = req.body
        const docData = await doctorModel.findById(docId).select('-password')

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

        let slotsBooked = docData.slots_booked
        if(slotsBooked[slotDate]){
            if(slotsBooked[slotDate].includes(slotTime)){
                return res.json({success:false, message:"Slot not available"})
            }else{
                slotsBooked[slotDate].push(slotTime)
            }
        }else{
            slotsBooked[slotDate] = []
            slotsBooked[slotDate].push(slotTime)
        }

        const userData = await userModel.findById(userId).select('-password')
        delete docData.slots_booked

        const appointmentData = {
            userId, docId, slotDate, slotTime, userData, docData,
            amount: docData.fees, date: Date.now(),
            status: 'Pending',
            specialApprovalRequired: approval.required
        }

        const newAppointment = new appointmentModel(appointmentData)
        await newAppointment.save()
        
        await doctorModel.findByIdAndUpdate(docId,{slots_booked:slotsBooked})
        
        const bookingMessage = approval.required
            ? 'Appointment is less than 15 minutes away. Special doctor approval requested.'
            : 'Appointment Requested. Doctor will confirm soon.'
        res.json({success:true, message: bookingMessage})

        // Email is intentionally sent in the background so the booking response
        // is not delayed by the mail provider.
        const mailOptions = {
            from: process.env.MAIL_USER,
            to: docData.email,
            subject: approval.required ? `Urgent Appointment Approval - ${userData.name}` : `New Appointment Request - ${userData.name}`,
            text: `Hello Dr. ${docData.name},\n\nYou have a new appointment request from ${userData.name} for ${slotDate} at ${slotTime}.${approval.required ? '\n\nThe appointment starts in less than 15 minutes and requires your special approval.' : ''}\n\nPlease log in to your dashboard to confirm this appointment.`
        }
        transporter.sendMail(mailOptions).catch((emailError) => {
            console.log("Email sending failed (but appointment booked): ", emailError.message)
        })
        
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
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

        const appointmentData = await appointmentModel.findById(appointmentId)
        if (!appointmentData) {
            return res.json({ success: false, message: 'Appointment not found' })
        }
        if(appointmentData.userId.toString() !== userId.toString()){
            return res.json({success:false, message:"Unauthorized action"})
        }

        await appointmentModel.findByIdAndUpdate(appointmentId,{cancelled:true, status: 'Cancelled'})

        const {docId, slotDate, slotTime} = appointmentData
        const docData = await doctorModel.findById(docId)
        let slotsBooked = docData.slots_booked || {}

        if (slotsBooked[slotDate]) {
            slotsBooked[slotDate] = slotsBooked[slotDate].filter(e => e !== slotTime)
        }

        await doctorModel.findByIdAndUpdate(docId,{slots_booked:slotsBooked})
        res.json({success:true, message:"Appointment Cancelled"})
        
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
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
            return res.json({success:false, message:"Appointment Cancelled or not found"})
        }

        // Optional check: Agar confirmed nahi hai to pay nahi kar sakta
        if(appointmentData.status !== 'Confirmed') {
            return res.json({success:false, message:"Please wait for Doctor's confirmation before paying."})
        }

        const appointmentStart = getAppointmentStartTime(appointmentData.slotDate, appointmentData.slotTime)
        if (!appointmentStart || appointmentStart <= Date.now()) {
            return res.json({success:false, message:"Appointment has already started. Payment is closed."})
        }
        if (appointmentData.paymentDueAt && appointmentData.paymentDueAt <= Date.now()) {
            return res.json({success:false, message:"Payment deadline has expired."})
        }

        const options = {
            amount: appointmentData.amount * 100, 
            currency: process.env.CURRENCY,
            receipt: appointmentId,
        }

        const order = await razorpayInstance.orders.create(options)
        appointmentData.razorpayOrderId = order.id
        await appointmentData.save()
        res.json({success:true, order})
        
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

const verifyRazorpay = async (req,res) => {
    try {
        const {razorpay_order_id} = req.body
        const orderInfo = await razorpayInstance.orders.fetch(razorpay_order_id)

        if(orderInfo.status === 'paid'){
            const appointmentData = await appointmentModel.findById(orderInfo.receipt)
            if (!appointmentData) {
                return res.json({ success: false, message: 'Appointment not found' })
            }

            const shouldNotify = !appointmentData.payment
            appointmentData.payment = true
            appointmentData.razorpayOrderId = razorpay_order_id
            appointmentData.razorpayPaymentId = req.body.razorpay_payment_id || appointmentData.razorpayPaymentId
            appointmentData.refundStatus = 'not_required'
            await appointmentData.save()
            res.json({success:true, message:"Payment Successful"})

            if (shouldNotify) {
                const paymentDetails = `Amount: ₹${appointmentData.amount}\nAppointment: ${appointmentData.slotDate} at ${appointmentData.slotTime}\nPayment ID: ${req.body.razorpay_payment_id || 'Online payment'}`

                Promise.allSettled([
                    transporter.sendMail({
                        from: process.env.MAIL_USER,
                        to: appointmentData.userData.email,
                        subject: 'Payment Successful - Appointment Confirmed',
                        text: `Hello ${appointmentData.userData.name},\n\nYour appointment payment has been received successfully.\n\nDoctor: ${appointmentData.docData.name}\n${paymentDetails}\n\nThank you,\nCarePulse`
                    }),
                    transporter.sendMail({
                        from: process.env.MAIL_USER,
                        to: appointmentData.docData.email,
                        subject: 'Patient Payment Received',
                        text: `Hello ${appointmentData.docData.name},\n\nPayment has been completed for the following appointment.\n\nPatient: ${appointmentData.userData.name}\n${paymentDetails}\n\nCarePulse`
                    })
                ]).then((results) => {
                    results.forEach((result, index) => {
                        if (result.status === 'rejected') {
                            console.log(`${index === 0 ? 'User' : 'Doctor'} payment email failed:`, result.reason?.message)
                        }
                    })
                })
            }
        }else{
            res.json({success:false, message:"Payment failed"})
        }
        
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

const googleAuthCallback = (req, res) => {
    try {
        const token = jwt.sign({ id: req.user._id }, process.env.JWT_SECRET, { expiresIn: '7d' })
        const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173'
        res.redirect(`${clientUrl}/login?token=${token}`)
    } catch (error) {
        console.error('Google login error:', error)
        const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173'
        res.redirect(`${clientUrl}/login?error=google_failed`)
    }
}

const verification = async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.json({ success: false, message: "Authorization token is missing or invalid" })
        }
        const token = authHeader.split(" ")[1]

        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET)
        } catch (err) {
            return res.json({ success: false, message: "The registration token has expired or is invalid" })
        }
        
        const user = await userModel.findById(decoded.id)
        if (!user) {
            return res.json({ success: false, message: "User not found" })
        }
        user.token = null
        user.isVerified = true
        await user.save()

        return res.json({ success: true, message: "Email verified successfully" })
    } catch (error) {
        return res.json({ success: false, message: error.message })
    }
}

const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await userModel.findOne({ email })
        if (!user) {
            return res.json({ success: false, message: "User not found" })
        }
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expiry = new Date(Date.now() + 10 * 60 * 1000)

        user.otp = otp;
        user.otpExpiry = expiry;
        await user.save()
        
        await sendOtpMail(email, otp);
        
        return res.json({ success: true, message: "OTP sent successfully" })
    } catch (error) {
        return res.json({ success: false, message: error.message })
    }
}

const verifyOTP = async (req, res)=>{
    const {otp} = req.body
    const email = req.params.email

    if(!otp){
        return res.json({ success: false, message: "OTP is required" })
    }
    try {
        const user = await userModel.findOne({email})
        if(!user){
            return res.json({ success: false, message: "User not found" })
        }
        if(!user.otp || !user.otpExpiry){
            return res.json({ success: false, message: "OTP not generated or already verified" })
        }
        if (user.otpExpiry < new Date()){
            return res.json({ success: false, message: "OTP has expired. Please request a new one" })
        }
        if(otp !== user.otp){
            return res.json({ success: false, message: "Invalid OTP" })
        }

        user.otp = null
        user.otpExpiry = null
        await user.save()

        const resetToken = jwt.sign(
            { email, purpose: 'password-reset' },
            process.env.JWT_SECRET,
            { expiresIn: '10m' }
        )

        return res.json({ success: true, message: "OTP verified successfully", resetToken })
    } catch (error) {
        return res.json({ success: false, message: "Internal server error" })
    }
}

const changePassword = async (req, res)=>{
    const {newPassword, confirmPassword} = req.body
    const email = req.params.email
    const resetToken = req.headers.resettoken

    if(!newPassword || !confirmPassword){
        return res.json({ success: false, message: "All fields are required" })
    }
    if(newPassword !== confirmPassword) {
        return res.json({ success: false, message: "Passwords do not match" })
    }
    if(!resetToken){
        return res.json({ success: false, message: "Please verify OTP before resetting your password" })
    }

    let decoded
    try {
        decoded = jwt.verify(resetToken, process.env.JWT_SECRET)
    } catch (err) {
        return res.json({ success: false, message: "Reset session expired or invalid. Please verify OTP again" })
    }
    if(decoded.purpose !== 'password-reset' || decoded.email !== email){
        return res.json({ success: false, message: "Reset session expired or invalid. Please verify OTP again" })
    }
    try {
        const user = await userModel.findOne({email})
        if(!user){
            return res.json({ success: false, message: "User not found" })
        }

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(newPassword, salt)
        
        user.password = hashedPassword
        await user.save()

        return res.json({ success: true, message: "Password changed successfully" })
    } catch (error) {
        return res.json({ success: false, message: "Internal server error" })
    }
}

export { 
    registerUser, loginUser, getProfile, updateProfile, bookAppointment,
    listAppointment, cancelAppointment, paymentRazorpay, verifyRazorpay,
    googleAuthCallback, verification, forgotPassword, verifyOTP, changePassword
}
