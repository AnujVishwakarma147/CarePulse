import validator from "validator"
import bcrypt from "bcrypt"
import fs from 'fs'
import sharp from 'sharp'
import { v2 as cloudinary } from "cloudinary"
import doctorModel from "../models/doctorModel.js"
import appointmentModel from "../models/appointmentModel.js"
import userModel from "../models/userModel.js"
import adminModel from "../models/adminModel.js"
import { hydrateAppointments } from "../services/hydrateAppointments.js"
import { cancelAppointment as cancelAppointmentTransition } from '../services/appointmentService.js'
import { issueAuthToken } from '../services/authToken.js'
import { clearSessionCookie, setSessionCookie } from '../services/sessionCookie.js'
import { uniqueDoctorProfiles } from '../services/uniqueDoctorProfiles.js'

// API for adding doctor
const addDoctor = async (req,res)=>{
    const imageFile = req.file
    try {
        const  {name, email, password, speciality, degree, experience, about, fees, address}=req.body
        const normalizedEmail = email?.trim().toLowerCase()
        
        // checking for all data to add doctor
        if(!name || !email || !password || !speciality || !degree || !experience || !about || !fees || !address || !imageFile){
            return res.json({success:false,message:"Missing Details"})
        }

        // validating email format
        if(!validator.isEmail(normalizedEmail)){
            return res.json({success:false,message:"Please enter a valid email"})
        }

        // validating strong password
        if(password.length<8){
            return res.json({success:false,message:"Please enter a strong password"})
        }

        // hashing doctors password
        const salt = await bcrypt.genSalt(10)
        const hashedPassword= await bcrypt.hash(password,salt)

        // upload image to cloudinary
        await sharp(imageFile.path).metadata()
        const imageUpload = await cloudinary.uploader.upload(imageFile.path, {resource_type:"image"})
        const imageUrl = imageUpload.secure_url

        const doctorData = {
            name,
            email: normalizedEmail,
            image:imageUrl,
            password:hashedPassword,
            speciality,
            degree,
            experience,
            about,
            fees,
            address:JSON.parse(address),
            date:Date.now()
        }

        const newDoctor = new doctorModel(doctorData)
        await newDoctor.save()

        res.json({success:true ,message:"Doctor Added"})

    } catch (error) {
        console.log(error)
        res.json({success:false ,message:error.message})
    } finally {
        if (imageFile?.path) await fs.promises.unlink(imageFile.path).catch(() => {})
    }
}

// API for admin login
const loginAdmin = async(req,res) => {
    try {
        const {email,password} = req.body
        const normalizedEmail = email?.trim().toLowerCase()
        const normalizedPassword = password?.trim()

        if (!normalizedEmail || !normalizedPassword) {
            return res.status(400).json({ success: false, message: 'Invalid credentials' })
        }
        const storedAdmin = await adminModel.findOne({ email: normalizedEmail })
        const storedMatch = storedAdmin ? await bcrypt.compare(normalizedPassword, storedAdmin.password) : false

        if(storedMatch){
            const token = issueAuthToken(storedAdmin, 'admin', process.env.ADMIN_JWT_EXPIRES_IN || '1d')
            setSessionCookie(res, 'admin', token)
            res.json({success:true,authenticated:true})
        }else{
            res.json({success: false,message:"Invalid credentials"})
        }
    } catch (error) {
        console.log(error)
        res.json({success: false, message:error.message})
    }
}

const logoutAdmin = (req, res) => {
    clearSessionCookie(res, 'admin')
    res.json({ success: true, message: 'Signed out' })
}

// API to get all doctors list for admin panel
const allDoctors = async (req,res) =>{
    try {
        const records = await doctorModel.find({}).select('-password -image -slots_booked -otp -otpExpiry -otpAttempts -resetNonce -tokenVersion').lean()
        const doctors = uniqueDoctorProfiles(records)
        res.json({success:true,doctors})
    } catch (error) {
        console.log(error)
        res.json({success: false, message:error.message})
    }
}

// API for changing doctor availability
const changeAvailability = async (req, res) => {
    try {
        const { docId } = req.body;
        
        if (!docId) {
            return res.json({ success: false, message: "Doctor ID is missing" });
        }

        const docData = await doctorModel.findById(docId);
        
        if (!docData) {
            return res.json({ success: false, message: 'Doctor not found in Database' });
        }

        await doctorModel.findByIdAndUpdate(docId, { available: !docData.available });
        res.json({ success: true, message: 'Availability Changed Successfully' });
        
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

// API to get all appointments list
const appointmentsAdmin = async (req,res) =>{
    try {
        const appointments = await appointmentModel.find({})
        res.json({success:true, appointments: await hydrateAppointments(appointments)})
    } catch (error) {
        console.log(error)
        res.json({success: false, message:error.message})
    }
}

// API for appointment cancellation 
const appointmentCancel = async (req,res) => {
    try {
        const appointmentId = req.body.appointmentId
        const result = await cancelAppointmentTransition({
            appointmentId,
            actor: { role: 'admin', id: req.adminId }
        })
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

// API to get dashboard data for admin panel
const adminDashboard = async (req,res) => {
    try {
        const doctors = await doctorModel.find({})
        const users= await userModel.find({})
        const appointments = await appointmentModel.find({})
        const hydratedAppointments = await hydrateAppointments(appointments)

        const dashData = {
            doctors: doctors.length,
            appointments: appointments.length,
            patients: users.length,
            latestAppointments: hydratedAppointments.reverse().slice(0,5)
        }
        res.json({ success: true, dashData })
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }
}

export { addDoctor, loginAdmin, logoutAdmin, allDoctors, appointmentsAdmin, appointmentCancel, adminDashboard, changeAvailability }
