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

connectCloudinary()
connectDB()

// middlewares
app.use(express.json())
app.use(cors())
app.use(passport.initialize())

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
            confirmedAt: { $lt: currentTime - oneHourMs }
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
        }
    } catch (error) {
        console.error('Error running cron job:', error.message);
    }
});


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

app.listen(port, () =>
    console.log(`Server running on port http://localhost:${port}`)
)
