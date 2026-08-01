import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import connectDB from './Config/mongodb.js'
import connectCloudinary from './Config/cloudinary.js'
import adminRouter from './routes/adminRoute.js'
import doctorRouter from './routes/doctorRoute.js'
import userRouter from './routes/userRoute.js'
import passport from 'passport'
import './Config/passport.js'
import authRouter from './routes/authRoute.js'
import cron from 'node-cron' 
import appointmentModel from './models/appointmentModel.js'
import doctorModel from './models/doctorModel.js'
import multer from 'multer'
import passwordResetRouter from './routes/passwordResetRoute.js'
import { completeExpiredAppointments } from './services/appointmentCompletion.js'
import { broadcastDataChange, realtimeEvents } from './services/realtime.js'
import { getAppointmentStartTime } from './services/appointmentTiming.js'
import https from 'https'
import fs from 'fs'
import { Server as SocketServer } from 'socket.io'
import { configureChat } from './chat/socket.js'
import { spawn } from 'child_process'
import path from 'path'
import { fileURLToPath } from 'url'

const backendDirectory = path.dirname(fileURLToPath(import.meta.url))
const certificateDirectory = path.resolve(backendDirectory, '../certificates')
const adminDirectory = path.resolve(backendDirectory, '../admin')
let adminDevProcess = null

const isAdminServerReady = async () => {
    return new Promise(resolve => {
        const request = https.get('https://localhost:5175', { rejectUnauthorized: false }, response => {
            response.resume()
            resolve(response.statusCode >= 200 && response.statusCode < 500)
        })
        request.setTimeout(1200, () => request.destroy())
        request.on('error', () => resolve(false))
    })
}

const requiredEnvVars = [
    'MONGODB_URI', 'JWT_SECRET', 'ADMIN_EMAIL', 'ADMIN_PASSWORD',
    'MAIL_USER', 'MAIL_PASS', 'CLOUDINARY_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_SECRET_KEY',
    'GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET'
]
const missingEnvVars = requiredEnvVars.filter(key => !process.env[key])
if (missingEnvVars.length > 0) {
    console.error(`Missing required environment variables: ${missingEnvVars.join(', ')}`)
    console.error('Add them to your .env file before starting the server.')
    process.exit(1)
}

// app config
const app = express()
const port = process.env.PORT || 4000
const httpServer = https.createServer({
    pfx: fs.readFileSync(path.join(certificateDirectory, 'appointment-local.pfx')),
    passphrase: 'appointment-local'
}, app)
const io = new SocketServer(httpServer, {
    cors: { origin: true, credentials: true }
})
configureChat(io)

connectCloudinary()
connectDB()

// middlewares
app.use(express.json())
app.use(cors())
app.use(passport.initialize())
app.use('/sounds', express.static(path.join(backendDirectory, 'sound')))
app.get('/api/events', realtimeEvents)

app.post('/api/dev/start-admin', async (req, res) => {
    if (process.env.NODE_ENV === 'production') {
        return res.status(403).json({ success: false, message: 'Development launcher is disabled in production' })
    }

    if (await isAdminServerReady()) {
        return res.json({ success: true, ready: true })
    }

    if (!adminDevProcess || adminDevProcess.exitCode !== null) {
        const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm'
        adminDevProcess = spawn(npmCommand, ['run', 'dev'], {
            cwd: adminDirectory,
            stdio: 'inherit',
            windowsHide: true
        })
        adminDevProcess.on('error', error => {
            console.error('Unable to start admin server:', error.message)
            adminDevProcess = null
        })
        adminDevProcess.on('exit', () => {
            adminDevProcess = null
        })
    }

    res.status(202).json({ success: true, ready: false })
})

app.get('/api/dev/admin-status', async (req, res) => {
    if (process.env.NODE_ENV === 'production') {
        return res.status(403).json({ success: false, ready: false })
    }
    res.json({ success: true, ready: await isAdminServerReady() })
})
const realtimeMutationPaths = new Set([
    '/api/admin/add-doctor',
    '/api/admin/change-availability',
    '/api/admin/cancel-appointment',
    '/api/doctor/complete-appointment',
    '/api/doctor/cancel-appointment',
    '/api/doctor/confirm-appointment',
    '/api/doctor/update-profile',
    '/api/user/update-profile',
    '/api/user/book-appointment',
    '/api/user/cancel-appointment',
    '/api/user/verify-razorpay'
])
app.use((req, res, next) => {
    if (!realtimeMutationPaths.has(req.path)) return next()

    res.on('finish', () => {
        if (res.statusCode < 400) broadcastDataChange({ path: req.path })
    })
    next()
})

// api routes
app.use('/api/admin', adminRouter)
app.use('/api/doctor', doctorRouter)
app.use('/api/user', userRouter)
app.use('/api/auth', authRouter)
app.use('/api/password-reset', passwordResetRouter)

app.get('/', (req, res) => {
    res.send('API WORKING')
})


cron.schedule('* * * * *', async () => {
    try {
        const currentTime = Date.now();
        const oneHourMs = 60 * 60 * 1000;
        
        const expiredAppointments = await appointmentModel.find({
            status: 'Confirmed',
            payment: false,
            cancelled: false,
            $or: [
                { paymentDueAt: { $ne: null, $lt: currentTime } },
                { paymentDueAt: null, confirmedAt: { $lt: currentTime - oneHourMs } }
            ]
        });

        if (expiredAppointments.length > 0) {
            for (const appt of expiredAppointments) {
                appt.status = 'Cancelled';
                appt.cancelled = true;
                await appt.save();

                const docData = await doctorModel.findById(appt.docId)
                const slotsBooked = docData?.slots_booked || {}
                if (slotsBooked[appt.slotDate]) {
                    slotsBooked[appt.slotDate] = slotsBooked[appt.slotDate].filter(slot => slot !== appt.slotTime)
                    await doctorModel.findByIdAndUpdate(appt.docId, { slots_booked: slotsBooked })
                }

                console.log(`Auto-cancelled expired appointment: ${appt._id}`);
                
            }
            broadcastDataChange({ path: '/cron/appointment-cancelled' })
        }

        const pendingAppointments = await appointmentModel.find({
            status: 'Pending',
            cancelled: false
        })
        let pendingCancelled = false
        for (const appt of pendingAppointments) {
            const startTime = getAppointmentStartTime(appt.slotDate, appt.slotTime)
            if (!startTime || startTime > currentTime) continue

            appt.status = 'Cancelled'
            appt.cancelled = true
            await appt.save()

            const docData = await doctorModel.findById(appt.docId)
            const slotsBooked = docData?.slots_booked || {}
            if (slotsBooked[appt.slotDate]) {
                slotsBooked[appt.slotDate] = slotsBooked[appt.slotDate].filter(slot => slot !== appt.slotTime)
                await doctorModel.findByIdAndUpdate(appt.docId, { slots_booked: slotsBooked })
            }
            pendingCancelled = true
        }
        if (pendingCancelled) broadcastDataChange({ path: '/cron/pending-expired' })
    } catch (error) {
        console.error('Error running cron job:', error.message);
    }
});

cron.schedule('* * * * *', async () => {
    try {
        await completeExpiredAppointments()
    } catch (error) {
        console.error('Error completing expired appointments:', error.message)
    }
})


app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Route not found' })
})


app.use((err, req, res, next) => {
    console.error(err)

    if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({
            success: false,
            message: 'Image size zyada hai. Please 10 MB se kam size ki image upload karein.'
        })
    }

    if (err.message === 'Only JPEG, PNG, and WEBP images are allowed') {
        return res.status(400).json({ success: false, message: err.message })
    }

    res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' })
})

httpServer.listen(port, () =>
    console.log(`Server running`)
)
