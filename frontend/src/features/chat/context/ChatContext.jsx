import { useCallback, useContext, useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import { toast } from 'react-toastify'
import { AppContext } from '../../../context/AppContextValue'
import { playNotificationSound, preloadChatSounds } from '../audio/chatSounds'
import { ChatContext } from './ChatContextValue'

export default function ChatContextProvider({ children }) {
  const { backendUrl, token } = useContext(AppContext)
  const [socket, setSocket] = useState(null)
  const [presence, setPresence] = useState({})
  const [unread, setUnread] = useState({})
  const activeChatRef = useRef(null)

  useEffect(() => { preloadChatSounds(backendUrl) }, [backendUrl])

  useEffect(() => {
    if (!token) { setSocket(null); return undefined }
    const connection = io(`${backendUrl}/chat`, { auth: { role: 'user' }, withCredentials: true })
    setSocket(connection)
    const loadPresence = () => connection.emit('presence:list', {}, response => response.success && setPresence(response.presence))
    const updatePresence = item => setPresence(previous => ({ ...previous, [`${item.role}:${item.id}`]: { online: item.online, lastSeen: item.lastSeen } }))
    const onMessage = message => {
      if (message.senderRole === 'user') return
      const key = `${message.senderRole}:${message.senderId}`
      if (activeChatRef.current === key) return
      playNotificationSound(backendUrl)
      setUnread(previous => ({ ...previous, [key]: (previous[key] || 0) + 1 }))
      toast.info(`New message from ${message.senderName || 'Doctor'}`)
      if ('Notification' in window && Notification.permission === 'granted') new Notification(message.senderName || 'New message', { body: message.text, tag: key })
    }
    connection.on('connect', loadPresence)
    connection.on('presence:update', updatePresence)
    connection.on('chat:message', onMessage)
    return () => {
      connection.off('connect', loadPresence)
      connection.off('presence:update', updatePresence)
      connection.off('chat:message', onMessage)
      connection.disconnect()
      setSocket(null)
      setPresence({})
    }
  }, [backendUrl, token])

  const markRead = useCallback(key => setUnread(previous => ({ ...previous, [key]: 0 })), [])
  const setActiveChat = useCallback(key => { activeChatRef.current = key }, [])
  const totalUnread = Object.values(unread).reduce((sum, count) => sum + count, 0)

  return <ChatContext.Provider value={{ socket, presence, unread, totalUnread, setActiveChat, markRead }}>
    {children}
  </ChatContext.Provider>
}
