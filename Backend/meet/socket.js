export const configureMeetSocket = ({ socket, namespace, actor, canTalk, personalRoom }) => {
    const relay = eventName => async (payload = {}, reply = () => {}) => {
        try {
            const { targetRole, targetId } = payload
            if (!(await canTalk(actor, targetRole, targetId))) throw new Error('You are not allowed to call this contact')
            namespace.to(personalRoom(targetRole, targetId)).emit(eventName, {
                ...payload,
                fromRole: actor.role,
                fromId: actor.id,
                fromName: actor.name
            })
            reply({ success: true })
        } catch (error) {
            reply({ success: false, message: error.message })
        }
    }

    socket.on('call:offer', relay('call:offer'))
    socket.on('call:answer', relay('call:answer'))
    socket.on('call:ice', relay('call:ice'))
    socket.on('call:end', relay('call:end'))
}
