import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import { toast } from 'react-toastify'
import { AdminContext } from '../../../context/AdminContext'
import { DoctorContext } from '../../../context/DoctorContext'
import useChatCall from '../hooks/useChatCall'
import CallOverlay from '../components/CallOverlay'
import { playNotificationSound, preloadChatSounds } from '../../chat/audio/chatSounds'

export const CallContext = createContext(null)

export default function CallContextProvider({ children }) {
  const { aToken, backendUrl: adminUrl } = useContext(AdminContext)
  const { dToken, backendUrl: doctorUrl } = useContext(DoctorContext)
  const token = aToken || dToken
  const role = aToken ? 'admin' : 'doctor'
  const backendUrl = adminUrl || doctorUrl
  const [socket, setSocket] = useState(null)
  const [presence, setPresence] = useState({})
  const [unread, setUnread] = useState({})
  const activeChatRef = useRef(null)

  useEffect(() => { if (backendUrl) preloadChatSounds(backendUrl) }, [backendUrl])

  useEffect(() => {
    if (!token || !backendUrl) { setSocket(null); return undefined }
    const connection = io(`${backendUrl}/chat`, { auth: { token, role } })
    setSocket(connection)
    const loadPresence = () => connection.emit('presence:list', {}, response => response.success && setPresence(response.presence))
    const updatePresence = item => setPresence(previous => ({ ...previous, [`${item.role}:${item.id}`]: { online: item.online, lastSeen: item.lastSeen } }))
    const onMessage = message => {
      if (message.senderRole === role) return
      const key = `${message.senderRole}:${message.senderId}`
      if (activeChatRef.current === key) return
      playNotificationSound(backendUrl)
      setUnread(previous => ({ ...previous, [key]: (previous[key] || 0) + 1 }))
      toast.info(`New message from ${message.senderName || 'Contact'}`)
      if ('Notification' in window && Notification.permission === 'granted') new Notification(message.senderName || 'New message', { body: message.text, tag: key })
    }
    connection.on('connect', loadPresence); connection.on('presence:update', updatePresence); connection.on('chat:message', onMessage)
    return () => { connection.off('connect', loadPresence); connection.off('presence:update', updatePresence); connection.off('chat:message', onMessage); connection.disconnect(); setSocket(null); setPresence({}) }
  }, [backendUrl, role, token])

  const callState = useChatCall(socket, null, backendUrl)
  const markRead = useCallback(key => setUnread(previous => ({ ...previous, [key]: 0 })), [])
  const setActiveChat = useCallback(key => { activeChatRef.current = key }, [])
  const totalUnread = Object.values(unread).reduce((sum, count) => sum + count, 0)
  return <CallContext.Provider value={{ socket, callState, presence, unread, totalUnread, setActiveChat, markRead }}>
    {children}
    <CallOverlay callState={callState} onError={message => toast.error(message)} />
  </CallContext.Provider>
}
