import jwt from 'jsonwebtoken'
import userModel from '../models/userModel.js'
import doctorModel from '../models/doctorModel.js'

export const authenticateSocket = async (socket, next) => {
    try {
        const { token, role } = socket.handshake.auth || {}
        if (!token || !['user', 'doctor', 'admin'].includes(role)) throw new Error('Authentication required')

        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        if (role === 'admin') {
            const expectedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()
            if (decoded.role !== 'admin' || decoded.email !== expectedEmail) throw new Error('Invalid admin session')
            socket.chatUser = { role, id: expectedEmail, name: 'Admin' }
        } else if (role === 'doctor') {
            const doctor = await doctorModel.findById(decoded.id).select('name image')
            if (!doctor) throw new Error('Doctor not found')
            socket.chatUser = { role, id: doctor._id.toString(), name: doctor.name, image: doctor.image }
        } else {
            const user = await userModel.findById(decoded.id).select('name image')
            if (!user) throw new Error('User not found')
            socket.chatUser = { role, id: user._id.toString(), name: user.name, image: user.image }
        }
        next()
    } catch (error) {
        next(new Error(error.message || 'Chat authentication failed'))
    }
}
