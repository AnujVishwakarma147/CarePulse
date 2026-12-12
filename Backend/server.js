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
import appointmentModel, { APPOINTMENT_STATUS } from './models/appointmentModel.js'
import multer from 'multer'
import passwordResetRouter from './routes/passwordResetRoute.js'
import { completeExpiredAppointments } from './services/appointmentCompletion.js'
import { broadcastDataChange, realtimeEvents } from './services/realtime.js'
import { getAppointmentStartTime } from './services/appointmentTiming.js'
import http from 'http'
import { Server as SocketServer } from 'socket.io'
import { configureChat } from './chat/socket.js'
import path from 'path'
import { fileURLToPath } from 'url'
import { razorpayWebhook } from './controllers/webhookController.js'
import { cancelAppointment as cancelAppointmentTransition } from './services/appointmentService.js'

const backendDirectory = path.dirname(fileURLToPath(import.meta.url))
const requiredEnvVars = [
    'MONGODB_URI', 'JWT_SECRET',
    'MAIL_USER', 'MAIL_PASS', 'CLOUDINARY_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_SECRET_KEY',
    'GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET',
    'RAZORPAY_WEBHOOK_SECRET', 'CURRENCY', 'CLIENT_URL', 'ADMIN_URL',
    'APPOINTMENT_TIMEZONE_OFFSET_MINUTES'
]
const missingEnvVars = requiredEnvVars.filter(key => !process.env[key])
if (missingEnvVars.length > 0) {
    console.error(`Missing required environment variables: ${missingEnvVars.join(', ')}`)
    console.error('Add them to your .env file before starting the server.')
    process.exit(1)
}
const invalidEnvMessages = [
    process.env.JWT_SECRET.length < 32 ? 'JWT_SECRET must contain at least 32 characters' : null,
    !/^[A-Z]{3}$/.test(process.env.CURRENCY) ? 'CURRENCY must be a three-letter uppercase code such as INR' : null,
    !Number.isFinite(Number(process.env.APPOINTMENT_TIMEZONE_OFFSET_MINUTES)) ? 'APPOINTMENT_TIMEZONE_OFFSET_MINUTES must be numeric' : null,
    process.env.COOKIE_SAME_SITE && !['lax', 'strict', 'none'].includes(process.env.COOKIE_SAME_SITE.toLowerCase())
        ? 'COOKIE_SAME_SITE must be Lax, Strict, or None'
        : null,
    process.env.COOKIE_SAME_SITE?.toLowerCase() === 'none' && process.env.NODE_ENV !== 'production' && process.env.COOKIE_SECURE !== 'true'
        ? 'SameSite=None cookies require COOKIE_SECURE=true'
        : null
].filter(Boolean)
if (invalidEnvMessages.length) {
    console.error(`Invalid environment configuration:\n- ${invalidEnvMessages.join('\n- ')}`)
    process.exit(1)
}

// app config
const app = express()
const port = process.env.PORT || 4000
const httpServer = http.createServer(app)

const allowedOrigins = new Set([
    process.env.CLIENT_URL,
    process.env.ADMIN_URL,
    ...(process.env.ALLOWED_ORIGINS || '').split(',')
].map(value => value?.trim()).filter(Boolean))
const corsOptions = {
    credentials: true,
    origin(origin, callback) {
        if (!origin || allowedOrigins.has(origin)) return callback(null, true)
        return callback(new Error('Origin is not allowed by CORS'))
    }
}
const io = new SocketServer(httpServer, {
    cors: corsOptions
})
configureChat(io)

connectCloudinary()
await connectDB()

// middlewares
app.post('/api/webhooks/razorpay', express.raw({ type: 'application/json', limit: '1mb' }), razorpayWebhook)
app.use(express.json({ limit: '1mb' }))
app.use(cors(corsOptions))
app.use(passport.initialize())
app.use('/sounds', express.static(path.join(backendDirectory, 'sound')))
app.get('/api/events', realtimeEvents)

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


let appointmentMaintenanceRunning = false

const cancelExpiredAppointments = async () => {
    const currentTime = Date.now()
    const oneHourMs = 60 * 60 * 1000

    const expiredAppointments = await appointmentModel.find({
        status: { $in: [APPOINTMENT_STATUS.AWAITING_PAYMENT, APPOINTMENT_STATUS.CONFIRMED] },
        payment: false,
        cancelled: false,
        $or: [
            { paymentDueAt: { $ne: null, $lt: currentTime } },
            { paymentDueAt: null, confirmedAt: { $lt: currentTime - oneHourMs } }
        ]
    })

    for (const appointment of expiredAppointments) {
        await cancelAppointmentTransition({ appointmentId: appointment._id, actor: { role: 'system', id: 'payment-expiry' } })
        console.log(`Auto-cancelled expired appointment: ${appointment._id}`)
    }
    if (expiredAppointments.length) broadcastDataChange({ path: '/maintenance/appointment-cancelled' })

    const pendingAppointments = await appointmentModel.find({
        status: APPOINTMENT_STATUS.PENDING,
        cancelled: false
    })
    let pendingCancelled = false
    for (const appointment of pendingAppointments) {
        const startTime = getAppointmentStartTime(appointment.slotDate, appointment.slotTime)
        if (!startTime || startTime > currentTime) continue

        await cancelAppointmentTransition({ appointmentId: appointment._id, actor: { role: 'system', id: 'start-expiry' } })
        pendingCancelled = true
    }
    if (pendingCancelled) broadcastDataChange({ path: '/maintenance/pending-expired' })
}

const runAppointmentMaintenance = async () => {
    if (appointmentMaintenanceRunning) return
    appointmentMaintenanceRunning = true

    try {
        await cancelExpiredAppointments()
    } catch (error) {
        console.error('Error cancelling expired appointments:', error.message)
    }

    try {
        await completeExpiredAppointments()
    } catch (error) {
        console.error('Error completing expired appointments:', error.message)
    } finally {
        appointmentMaintenanceRunning = false
    }
}

if (process.env.VERCEL) {
    app.get('/api/maintenance', async (req, res) => {
        const cronSecret = process.env.CRON_SECRET
        if (!cronSecret || req.headers.authorization !== `Bearer ${cronSecret}`) {
            return res.status(401).json({ success: false, message: 'Unauthorized' })
        }

        await runAppointmentMaintenance()
        return res.json({ success: true })
    })
} else {
    const appointmentMaintenanceTimer = setInterval(() => {
        void runAppointmentMaintenance()
    }, 60_000)
    appointmentMaintenanceTimer.unref()
}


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

if (!process.env.VERCEL) {
    httpServer.listen(port, () => console.log(`Server is running on port ${port}`))
}

export default httpServer
