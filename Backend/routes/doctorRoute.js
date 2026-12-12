import express from 'express'
import { doctorList, doctorImage, loginDoctor, logoutDoctor, appointmentsDoctor, appointmentComplete, appointmentCancel, doctorDashboard, doctorProfile, updateDoctorProfile, appointmentConfirm } from '../controllers/doctorController.js'
import authDoctor from '../middlewares/authDoctor.js'
import upload from '../middlewares/multer.js'
import { authLimiter } from '../middlewares/rateLimiter.js'

const doctorRouter = express.Router()

doctorRouter.get('/list', doctorList)
doctorRouter.get('/:docId/image', doctorImage)
doctorRouter.post('/login', authLimiter, loginDoctor)
doctorRouter.post('/logout', logoutDoctor)
doctorRouter.get('/appointments', authDoctor, appointmentsDoctor)
doctorRouter.post('/complete-appointment', authDoctor, appointmentComplete)
doctorRouter.post('/cancel-appointment', authDoctor, appointmentCancel)

doctorRouter.post('/confirm-appointment', authDoctor, appointmentConfirm) 

doctorRouter.get('/dashboard', authDoctor, doctorDashboard)
doctorRouter.get('/profile', authDoctor, doctorProfile)
doctorRouter.post('/update-profile', authDoctor, upload.single('image'), updateDoctorProfile)

export default doctorRouter
