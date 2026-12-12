import { useContext, useEffect, useRef, useState } from 'react'
import { AdminContext } from '../context/AdminContextValue'
import { DoctorContext } from '../context/DoctorContextValue'
import Avatar from '../components/Avatar'
import { FiArrowLeft, FiMessageCircle, FiSearch, FiSend, FiSmile } from 'react-icons/fi'
import { ChatContext } from '../features/chat/context/ChatContextValue'
import { isTypingKey, playSendSound, playTypingSound, primeChatSounds } from '../features/chat/audio/chatSounds'

const emojis = ['😀', '😂', '😊', '😍', '🙏', '👍', '❤️', '🎉', '🤒', '💊', '🩺', '👨‍⚕️', '👩‍⚕️']
const presenceText = status => status?.online ? 'Online now' : status?.lastSeen ? `Last seen ${new Date(status.lastSeen).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : 'Offline'

const Chat = () => {
  const { aToken, backendUrl: adminBackendUrl } = useContext(AdminContext)
  const { dToken, backendUrl: doctorBackendUrl } = useContext(DoctorContext)
  const role = aToken ? 'admin' : 'doctor'
  const token = aToken || dToken
  const backendUrl = adminBackendUrl || doctorBackendUrl
  const { socket, presence, unread, setActiveChat, markRead } = useContext(ChatContext)
  const [contacts, setContacts] = useState([])
  const [selected, setSelected] = useState(null)
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [showEmoji, setShowEmoji] = useState(false)
  const [search, setSearch] = useState('')
  const socketRef = useRef(null)
  const conversationRef = useRef(null)
  const selectedRef = useRef(null)
  const messagesRef = useRef(null)
  const visibleContacts = contacts
    .filter(contact => `${contact.name} ${contact.subtitle || ''}`.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((left, right) => {
      const leftOnline = presence[`${left.role}:${left.id}`]?.online ? 1 : 0
      const rightOnline = presence[`${right.role}:${right.id}`]?.online ? 1 : 0
      return rightOnline - leftOnline || (right.lastMessageAt || 0) - (left.lastMessageAt || 0) || left.name.localeCompare(right.name)
    })
  const contactImage = contact => contact.role === 'doctor' ? `${backendUrl}/api/doctor/${contact.id}/image` : contact.image

  useEffect(() => {
    if (!token || !backendUrl || !socket) return undefined
    socketRef.current = socket
    const loadContacts = () => socket.emit('chat:contacts', {}, response => response.success ? setContacts(response.contacts) : setError(response.message))
    const handleConnectError = err => setError(err.message)
    const handleMessage = message => {
      loadContacts()
      if (String(message.conversationId) === String(conversationRef.current)) {
        setMessages(previous => previous.some(item => item._id === message._id) ? previous : [...previous, message])
      }
    }
    socket.on('connect', loadContacts)
    if (socket.connected) loadContacts()
    socket.on('connect_error', handleConnectError)
    socket.on('chat:message', handleMessage)
    return () => {
      socket.off('connect', loadContacts)
      socket.off('connect_error', handleConnectError)
      socket.off('chat:message', handleMessage)
      socketRef.current = null
    }
  }, [backendUrl, role, socket, token])

  useEffect(() => () => setActiveChat(null), [setActiveChat])

  useEffect(() => {
    const panel = messagesRef.current
    if (panel) panel.scrollTo({ top: panel.scrollHeight, behavior: 'smooth' })
  }, [messages])

  const openChat = contact => {
    setShowEmoji(false)
    setSelected(contact)
    selectedRef.current = contact
    const contactKey = `${contact.role}:${contact.id}`
    setActiveChat(contactKey)
    markRead(contactKey)
    setError('')
    if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission()
    socketRef.current?.emit('chat:history', { targetRole: contact.role, targetId: contact.id }, response => {
      if (!response.success) return setError(response.message)
      conversationRef.current = response.conversationId
      setMessages(response.messages)
    })
  }

  const sendMessage = event => {
    event.preventDefault()
    if (!text.trim() || !selected) return
    const outgoing = text
    setText('')
    setShowEmoji(false)
    playSendSound(backendUrl)
    socketRef.current?.emit('chat:send', { targetRole: selected.role, targetId: selected.id, text: outgoing }, response => {
      if (!response.success) { setText(outgoing); setError(response.message) }
    })
  }

  return (
    <div className='m-2 grid h-[calc(100dvh-5.5rem)] w-[calc(100%-1rem)] max-w-6xl overflow-hidden rounded-xl border border-ink/10 bg-white card-shadow sm:m-4 sm:w-[calc(100%-2rem)] md:m-8 md:h-[calc(100vh-8rem)] md:w-[calc(100%-4rem)] md:grid-cols-[18rem_1fr] md:rounded-2xl'>
      <aside className={`${selected ? 'hidden md:block' : 'block'} min-h-0 border-ink/10 md:border-r`}>
        <div className='border-b border-ink/10 p-5'><h1 className='font-display text-2xl text-ink'>Messages</h1><p className='text-xs text-muted'>{role === 'admin' ? 'Doctors' : 'Patients and Admin'}</p><div className='relative mt-4'><FiSearch className='absolute left-3.5 top-1/2 -translate-y-1/2 text-muted'/><input value={search} onChange={event => setSearch(event.target.value)} placeholder='Search doctor or patient' className='w-full rounded-xl border border-ink/10 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-primary/40'/></div></div>
        <div className='h-[calc(100%-8.5rem)] overflow-y-auto p-2'>
          {visibleContacts.map(contact => <button key={`${contact.role}:${contact.id}`} onClick={() => openChat(contact)} className={`mb-1 flex w-full items-center gap-3 rounded-2xl p-3 text-left transition-all ${selected?.id === contact.id ? 'bg-bg-tint shadow-sm ring-1 ring-primary/10' : 'hover:bg-bg-tint/60'}`}><span className='relative'><Avatar src={contactImage(contact)} name={contact.name} className='h-11 w-11 text-xs'/><span className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white ${presence[`${contact.role}:${contact.id}`]?.online ? 'bg-emerald-500' : 'bg-slate-300'}`}/></span><span className='min-w-0 flex-1'><span className='block truncate font-semibold text-ink'>{contact.name}</span><span className={`block truncate text-xs ${presence[`${contact.role}:${contact.id}`]?.online ? 'text-emerald-600' : 'text-muted'}`}>{presenceText(presence[`${contact.role}:${contact.id}`])}</span></span>{!!unread[`${contact.role}:${contact.id}`] && <span className='grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-white'>{unread[`${contact.role}:${contact.id}`]}</span>}</button>)}
          {!!contacts.length && !visibleContacts.length && <p className='p-5 text-sm text-muted'>No contacts match this search.</p>}
        </div>
      </aside>
      <section className={`${selected ? 'flex' : 'hidden md:flex'} min-h-0 flex-col`}>
        {selected ? <>
          <header className='flex items-center gap-2 border-b border-ink/10 bg-white/90 p-3 backdrop-blur sm:gap-3 sm:p-4'><button onClick={() => { setSelected(null); selectedRef.current = null }} className='grid h-9 w-9 place-items-center rounded-full hover:bg-bg-tint md:hidden'><FiArrowLeft /></button><span className='relative'><Avatar src={contactImage(selected)} name={selected.name} className='h-11 w-11 text-xs'/><span className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white ${presence[`${selected.role}:${selected.id}`]?.online ? 'bg-emerald-500' : 'bg-slate-300'}`}/></span><div className='min-w-0 flex-1'><p className='truncate font-semibold text-ink'>{selected.name}</p><p className={`truncate text-xs ${presence[`${selected.role}:${selected.id}`]?.online ? 'text-emerald-600' : 'text-muted'}`}>{presenceText(presence[`${selected.role}:${selected.id}`])}</p></div><span className='rounded-full bg-bg-tint px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-primary'>Authenticated chat</span></header>
          <div ref={messagesRef} className='min-h-0 flex-1 space-y-3 overflow-y-auto bg-[linear-gradient(rgba(248,249,253,.92),rgba(248,249,253,.92)),radial-gradient(circle_at_center,#146c6414_1px,transparent_1px)] bg-[size:auto,18px_18px] p-5'>{messages.map(message => { const mine = message.senderRole === role; return <div key={message._id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm ${mine ? 'bg-primary text-white' : 'bg-white text-ink shadow-sm'}`}>{message.text}<p className={`mt-1 text-[10px] ${mine ? 'text-white/65' : 'text-muted'}`}>{new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p></div></div> })}</div>
          {error && <p className='px-4 pt-2 text-xs text-red-500'>{error}</p>}
          <form onSubmit={sendMessage} className='relative flex gap-2 border-t border-ink/10 p-3 sm:gap-3 sm:p-4'><button type='button' onClick={() => setShowEmoji(value => !value)} className='grid h-11 w-11 shrink-0 place-items-center rounded-full text-xl text-primary hover:bg-bg-tint'><FiSmile /></button>{showEmoji && <div className='absolute bottom-16 left-3 z-10 grid grid-cols-7 gap-1 rounded-2xl border border-ink/10 bg-white p-3 shadow-xl'>{emojis.map(emoji => <button type='button' key={emoji} onClick={() => { setText(value => value + emoji); setShowEmoji(false) }} className='grid h-9 w-9 place-items-center rounded-lg text-xl hover:bg-bg-tint'>{emoji}</button>)}</div>}<input value={text} onPointerDown={() => primeChatSounds(backendUrl)} onFocus={() => primeChatSounds(backendUrl)} onKeyDown={event => isTypingKey(event) && playTypingSound(backendUrl)} onChange={event => setText(event.target.value)} maxLength={2000} placeholder='Type a message…' className='min-w-0 flex-1 rounded-full border border-ink/10 px-4 py-2.5 outline-none focus:border-primary'/><button className='grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-white' aria-label='Send'><FiSend/></button></form>
        </> : <div className='grid flex-1 place-items-center text-center text-muted'><div><FiMessageCircle className='mx-auto mb-3 text-4xl'/><p>Select a contact to start chatting.</p></div></div>}
      </section>
    </div>
  )
}

export default Chat
