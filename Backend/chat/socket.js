import appointmentModel from '../models/appointmentModel.js'
import doctorModel from '../models/doctorModel.js'
import userModel from '../models/userModel.js'
import adminModel from '../models/adminModel.js'
import conversationModel from './models/conversationModel.js'
import messageModel from './models/messageModel.js'
import { authenticateSocket } from './auth.js'
import { uniqueDoctorProfiles } from '../services/uniqueDoctorProfiles.js'

const personalRoom = (role, id) => `chat:${role}:${id}`
const lastSeen = new Map()
const presenceKey = (role, id) => `${role}:${id}`
const COMMUNICATION_BEFORE_MS = Number(process.env.COMMUNICATION_BEFORE_MINUTES || 15) * 60 * 1000
const COMMUNICATION_AFTER_MS = Number(process.env.COMMUNICATION_AFTER_MINUTES || 60) * 60 * 1000

const activeAppointmentExists = (userId, doctorId) => {
    const now = Date.now()
    return appointmentModel.exists({
        userId,
        docId: doctorId,
        payment: true,
        cancelled: false,
        status: { $in: ['Confirmed', 'Completed'] },
        scheduledAt: {
            $gte: new Date(now - COMMUNICATION_AFTER_MS),
            $lte: new Date(now + COMMUNICATION_BEFORE_MS)
        }
    })
}

const canTalk = async (actor, targetRole, targetId) => {
    if (actor.role === 'user' && targetRole === 'doctor') {
        return activeAppointmentExists(actor.id, targetId)
    }
    if (actor.role === 'doctor' && targetRole === 'user') {
        return activeAppointmentExists(targetId, actor.id)
    }
    return (actor.role === 'doctor' && targetRole === 'admin') ||
        (actor.role === 'admin' && targetRole === 'doctor')
}

const conversationDetails = (actor, targetRole, targetId) => {
    if (actor.role === 'user') return { type: 'user-doctor', userId: actor.id, doctorId: targetId, adminId: null }
    if (actor.role === 'doctor' && targetRole === 'user') return { type: 'user-doctor', userId: targetId, doctorId: actor.id, adminId: null }
    return {
        type: 'doctor-admin',
        userId: null,
        doctorId: actor.role === 'doctor' ? actor.id : targetId,
        adminId: actor.role === 'admin' ? actor.id : targetId
    }
}

const getOrCreateConversation = async (actor, targetRole, targetId) => {
    if (!(await canTalk(actor, targetRole, targetId))) throw new Error('You are not allowed to start this chat')
    const details = conversationDetails(actor, targetRole, targetId)
    return conversationModel.findOneAndUpdate(details, { $setOnInsert: details }, { upsert: true, returnDocument: 'after' })
}

const contactKeyForConversation = (actor, conversation) => {
    if (actor.role === 'user' || actor.role === 'admin') return `doctor:${conversation.doctorId}`
    return conversation.type === 'user-doctor'
        ? `user:${conversation.userId}`
        : `admin:${conversation.adminId}`
}

const sortContactsByLatestMessage = async (actor, contacts) => {
    const conversationQuery = actor.role === 'user'
        ? { type: 'user-doctor', userId: actor.id }
        : actor.role === 'admin'
            ? { type: 'doctor-admin', adminId: actor.id }
            : { doctorId: actor.id }
    const conversations = await conversationModel.find(conversationQuery)
        .select('type userId doctorId adminId lastMessageAt')
        .lean()
    const activity = new Map()

    for (const conversation of conversations) {
        if (!conversation.lastMessageAt) continue
        const key = contactKeyForConversation(actor, conversation)
        const lastMessageAt = Number(conversation.lastMessageAt) || 0
        const current = activity.get(key)
        if (!current || lastMessageAt > current.lastMessageAt) {
            activity.set(key, { lastMessageAt })
        }
    }

    return contacts
        .map(contact => ({ ...contact, ...(activity.get(`${contact.role}:${contact.id}`) || {}) }))
        .sort((left, right) =>
            (right.lastMessageAt || 0) - (left.lastMessageAt || 0) ||
            String(left.name).localeCompare(String(right.name))
        )
}

const getContacts = async (actor) => {
    let contacts
    if (actor.role === 'user') {
        const now = Date.now()
        const doctorIds = await appointmentModel.distinct('docId', {
            userId: actor.id,
            payment: true,
            cancelled: false,
            scheduledAt: { $gte: new Date(now - COMMUNICATION_AFTER_MS), $lte: new Date(now + COMMUNICATION_BEFORE_MS) }
        })
        const doctors = await doctorModel.find({ _id: { $in: doctorIds } }).select('name speciality degree experience fees address date').lean()
        contacts = uniqueDoctorProfiles(doctors).map(item => ({ id: item._id.toString(), role: 'doctor', name: item.name, subtitle: item.speciality }))
    } else if (actor.role === 'doctor') {
        const now = Date.now()
        const userIds = await appointmentModel.distinct('userId', {
            docId: actor.id,
            payment: true,
            cancelled: false,
            scheduledAt: { $gte: new Date(now - COMMUNICATION_AFTER_MS), $lte: new Date(now + COMMUNICATION_BEFORE_MS) }
        })
        const users = await userModel.find({ _id: { $in: userIds } }).select('name image email').lean()
        const admins = await adminModel.find({}).select('email').lean()
        contacts = [
            ...admins.map(item => ({ id: item._id.toString(), role: 'admin', name: 'CarePulse Admin', subtitle: item.email })),
            ...users.map(item => ({ id: item._id.toString(), role: 'user', name: item.name, image: item.image, subtitle: item.email }))
        ]
    } else {
        const doctors = await doctorModel.find({}).select('name speciality degree experience fees address date').lean()
        contacts = uniqueDoctorProfiles(doctors).map(item => ({ id: item._id.toString(), role: 'doctor', name: item.name, subtitle: item.speciality }))
    }

    return sortContactsByLatestMessage(actor, contacts)
}

export const configureChat = (io) => {
    const chat = io.of('/chat')
    chat.use(authenticateSocket)

    chat.on('connection', socket => {
        const actor = socket.chatUser
        socket.join(personalRoom(actor.role, actor.id))
        const actorKey = presenceKey(actor.role, actor.id)
        lastSeen.delete(actorKey)
        chat.emit('presence:update', { role: actor.role, id: actor.id, online: true, lastSeen: null })

        socket.on('presence:list', (_, reply = () => {}) => {
            const presence = {}
            for (const room of chat.adapter.rooms.keys()) {
                if (!room.startsWith('chat:')) continue
                const [, role, ...idParts] = room.split(':')
                const id = idParts.join(':')
                presence[presenceKey(role, id)] = { online: true, lastSeen: null }
            }
            for (const [key, value] of lastSeen) {
                if (!presence[key]) presence[key] = { online: false, lastSeen: value }
            }
            reply({ success: true, presence })
        })

        socket.on('chat:contacts', async (_, reply = () => {}) => {
            try { reply({ success: true, contacts: await getContacts(actor) }) }
            catch (error) { reply({ success: false, message: error.message }) }
        })

        socket.on('chat:history', async ({ targetRole, targetId }, reply = () => {}) => {
            try {
                const conversation = await getOrCreateConversation(actor, targetRole, targetId)
                socket.join(`conversation:${conversation._id}`)
                const messages = await messageModel.find({ conversationId: conversation._id }).sort({ createdAt: 1 }).limit(200).lean()
                reply({ success: true, conversationId: conversation._id, messages })
            } catch (error) { reply({ success: false, message: error.message }) }
        })

        socket.on('chat:send', async ({ targetRole, targetId, text }, reply = () => {}) => {
            try {
                const cleanText = String(text || '').trim()
                if (!cleanText) throw new Error('Message cannot be empty')
                if (cleanText.length > 2000) throw new Error('Message is too long')

                const conversation = await getOrCreateConversation(actor, targetRole, targetId)
                const message = await messageModel.create({
                    conversationId: conversation._id,
                    senderRole: actor.role,
                    senderId: actor.id,
                    text: cleanText,
                    readBy: [`${actor.role}:${actor.id}`]
                })
                await conversationModel.findByIdAndUpdate(conversation._id, { lastMessage: cleanText, lastMessageAt: Date.now() })

                const payload = { ...message.toObject(), senderName: actor.name }
                chat.to(`conversation:${conversation._id}`).to(personalRoom(targetRole, targetId)).emit('chat:message', payload)
                reply({ success: true, message: payload })
            } catch (error) { reply({ success: false, message: error.message }) }
        })

        socket.on('disconnect', () => {
            setTimeout(() => {
                if (chat.adapter.rooms.get(personalRoom(actor.role, actor.id))?.size) return
                const seenAt = new Date().toISOString()
                lastSeen.set(actorKey, seenAt)
                chat.emit('presence:update', { role: actor.role, id: actor.id, online: false, lastSeen: seenAt })
            }, 0)
        })
    })
}
