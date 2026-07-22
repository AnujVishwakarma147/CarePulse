import appointmentModel from '../models/appointmentModel.js'
import doctorModel from '../models/doctorModel.js'
import userModel from '../models/userModel.js'
import conversationModel from './models/conversationModel.js'
import messageModel from './models/messageModel.js'
import { authenticateSocket } from './auth.js'
import { configureMeetSocket } from '../meet/socket.js'

const personalRoom = (role, id) => `chat:${role}:${id}`
const lastSeen = new Map()
const presenceKey = (role, id) => `${role}:${id}`

const canTalk = async (actor, targetRole, targetId) => {
    if (actor.role === 'user' && targetRole === 'doctor') {
        return appointmentModel.exists({ userId: actor.id, docId: targetId })
    }
    if (actor.role === 'doctor' && targetRole === 'user') {
        return appointmentModel.exists({ docId: actor.id, userId: targetId })
    }
    return (actor.role === 'doctor' && targetRole === 'admin') ||
        (actor.role === 'admin' && targetRole === 'doctor')
}

const conversationDetails = (actor, targetRole, targetId) => {
    if (actor.role === 'user') return { type: 'user-doctor', userId: actor.id, doctorId: targetId, adminEmail: null }
    if (actor.role === 'doctor' && targetRole === 'user') return { type: 'user-doctor', userId: targetId, doctorId: actor.id, adminEmail: null }
    return {
        type: 'doctor-admin',
        userId: null,
        doctorId: actor.role === 'doctor' ? actor.id : targetId,
        adminEmail: process.env.ADMIN_EMAIL?.trim().toLowerCase()
    }
}

const getOrCreateConversation = async (actor, targetRole, targetId) => {
    if (!(await canTalk(actor, targetRole, targetId))) throw new Error('You are not allowed to start this chat')
    const details = conversationDetails(actor, targetRole, targetId)
    return conversationModel.findOneAndUpdate(details, { $setOnInsert: details }, { upsert: true, returnDocument: 'after' })
}

const getContacts = async (actor) => {
    if (actor.role === 'user') {
        const doctorIds = await appointmentModel.distinct('docId', { userId: actor.id })
        const doctors = await doctorModel.find({ _id: { $in: doctorIds } }).select('name image speciality').lean()
        return doctors.map(item => ({ id: item._id.toString(), role: 'doctor', name: item.name, image: item.image, subtitle: item.speciality }))
    }
    if (actor.role === 'doctor') {
        const userIds = await appointmentModel.distinct('userId', { docId: actor.id })
        const users = await userModel.find({ _id: { $in: userIds } }).select('name image email').lean()
        return [
            { id: process.env.ADMIN_EMAIL?.trim().toLowerCase(), role: 'admin', name: 'Prescripto Admin', subtitle: 'Support' },
            ...users.map(item => ({ id: item._id.toString(), role: 'user', name: item.name, image: item.image, subtitle: item.email }))
        ]
    }
    const doctors = await doctorModel.find({}).select('name image speciality').lean()
    return doctors.map(item => ({ id: item._id.toString(), role: 'doctor', name: item.name, image: item.image, subtitle: item.speciality }))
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

        configureMeetSocket({ socket, namespace: chat, actor, canTalk, personalRoom })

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
