import jwt from 'jsonwebtoken'
import userModel from '../models/userModel.js'
import doctorModel from '../models/doctorModel.js'
import adminModel from '../models/adminModel.js'
import { getTokenSubject, hasCurrentTokenVersion } from '../services/authToken.js'
import { getSessionToken } from '../services/sessionCookie.js'

export const authenticateSocket = async (socket, next) => {
    try {
        const { token: legacyToken, role } = socket.handshake.auth || {}
        const token = getSessionToken(socket.handshake.headers.cookie, role) || legacyToken
        if (!token || !['user', 'doctor', 'admin'].includes(role)) throw new Error('Authentication required')

        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        const subject = getTokenSubject(decoded)
        if (role === 'admin') {
            if (decoded.role !== 'admin') throw new Error('Invalid admin session')
            const admin = await adminModel.findById(subject).select('email tokenVersion')
            if (!admin || !hasCurrentTokenVersion(decoded, admin)) throw new Error('Invalid admin session')
            socket.chatUser = { role, id: admin._id.toString(), name: admin.email }
        } else if (role === 'doctor') {
            if (decoded.role !== 'doctor') throw new Error('Invalid doctor session')
            const doctor = await doctorModel.findById(subject).select('name image tokenVersion')
            if (!doctor || !hasCurrentTokenVersion(decoded, doctor)) throw new Error('Doctor not found')
            socket.chatUser = { role, id: doctor._id.toString(), name: doctor.name, image: doctor.image }
        } else {
            if (decoded.role !== 'user') throw new Error('Invalid user session')
            const user = await userModel.findById(subject).select('name image tokenVersion')
            if (!user || !hasCurrentTokenVersion(decoded, user)) throw new Error('User not found')
            socket.chatUser = { role, id: user._id.toString(), name: user.name, image: user.image }
        }
        next()
    } catch (error) {
        next(new Error(error.message || 'Chat authentication failed'))
    }
}
