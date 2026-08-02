import 'dotenv/config'
import bcrypt from 'bcrypt'
import mongoose from 'mongoose'
import adminModel from '../models/adminModel.js'
import connectDB from '../Config/mongodb.js'

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
const password = process.env.ADMIN_PASSWORD

if (!process.env.MONGODB_URI || !email || !password || password.length < 12) {
    console.error('MONGODB_URI, ADMIN_EMAIL, and an ADMIN_PASSWORD of at least 12 characters are required.')
    process.exit(1)
}

try {
    await connectDB()
    const existing = await adminModel.findOne({ email })
    if (existing) {
        console.log(`Admin ${email} already exists; no changes made.`)
    } else {
        await adminModel.create({ email, password: await bcrypt.hash(password, 12) })
        console.log(`Admin ${email} created.`)
    }
} catch (error) {
    console.error('Unable to seed admin:', error.message)
    process.exitCode = 1
} finally {
    await mongoose.disconnect()
}
