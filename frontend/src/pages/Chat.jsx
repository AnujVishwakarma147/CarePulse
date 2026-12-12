import { useContext, useEffect, useRef, useState } from 'react'
import { AppContext } from '../context/AppContextValue'
import Avatar from '../components/Avatar'
import { FiArrowLeft, FiLock, FiMessageCircle, FiSearch, FiSend, FiSmile } from 'react-icons/fi'
import { ChatContext } from '../features/chat/context/ChatContextValue'
import { isTypingKey, playSendSound, playTypingSound, primeChatSounds } from '../features/chat/audio/chatSounds'

const emojis = ['😀', '😂', '😊', '😍', '🙏', '👍', '❤️', '🎉', '🤒', '💊', '🩺', '👨‍⚕️', '👩‍⚕️']
const presenceText = status => {
  if (status?.online) return 'Online now'
  if (!status?.lastSeen) return 'Offline'
  const date = new Date(status.lastSeen)
  const today = date.toDateString() === new Date().toDateString()
  return `Last seen ${today ? date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : date.toLocaleDateString([], { day: 'numeric', month: 'short' })}`
}

const Chat = () => {
  const { backendUrl, token, userData } = useContext(AppContext)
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

  useEffect(() => {
    if (!token || !socket) return undefined
    socketRef.current = socket
    const loadContacts = () => socket.emit('chat:contacts', {}, response => {
      if (response.success) setContacts(response.contacts)
      else setError(response.message)
    })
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
  }, [backendUrl, socket, token])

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
      if (!response.success) {
        setText(outgoing)
        setError(response.message)
      }
    })
  }

  if (!token) return <div className='py-24 text-center text-muted'>Please sign in to use chat.</div>

  const visibleContacts = contacts
    .filter(contact => `${contact.name} ${contact.subtitle || ''}`.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((left, right) => {
      const leftOnline = presence[`${left.role}:${left.id}`]?.online ? 1 : 0
      const rightOnline = presence[`${right.role}:${right.id}`]?.online ? 1 : 0
      return rightOnline - leftOnline || (right.lastMessageAt || 0) - (left.lastMessageAt || 0) || left.name.localeCompare(right.name)
    })
  const contactImage = contact => contact.role === 'doctor' ? `${backendUrl}/api/doctor/${contact.id}/image` : contact.image

  return (
    <div className='my-2 grid h-[calc(100dvh-7.5rem)] min-h-[32rem] overflow-hidden rounded-3xl border border-white/80 bg-white shadow-[0_24px_80px_-35px_rgba(8,52,46,.32)] ring-1 ring-ink/5 sm:my-5 md:grid-cols-[20rem_1fr] lg:my-8 lg:max-h-[48rem]'>
      <aside className={`${selected ? 'hidden md:block' : 'block'} min-h-0 border-ink/8 bg-[linear-gradient(180deg,#f7fbfa_0%,#fff_45%)] md:border-r`}>
        <div className='border-b border-ink/8 p-5'><div className='flex items-center justify-between'><div><p className='font-mono text-[10px] uppercase tracking-[.2em] text-primary'>Care inbox</p><h1 className='mt-1 font-display text-2xl text-ink'>Messages</h1></div><span className='grid h-10 w-10 place-items-center rounded-2xl bg-primary text-white shadow-lg shadow-primary/20'><FiMessageCircle/></span></div><div className='relative mt-4'><FiSearch className='absolute left-3.5 top-1/2 -translate-y-1/2 text-muted'/><input value={search} onChange={event => setSearch(event.target.value)} placeholder='Search doctor' className='w-full rounded-xl border border-ink/8 bg-white py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-primary/40 focus:ring-4 focus:ring-primary/5'/></div></div>
        <div className='h-[calc(100%-9.5rem)] overflow-y-auto p-2'>
          {visibleContacts.map(contact => (
            <button key={`${contact.role}:${contact.id}`} onClick={() => openChat(contact)} className={`mb-1 flex w-full items-center gap-3 rounded-2xl p-3 text-left transition-all ${selected?.id === contact.id ? 'bg-white shadow-[0_10px_30px_-20px_rgba(8,52,46,.5)] ring-1 ring-primary/10' : 'hover:bg-white/80'}`}>
              <span className='relative'><Avatar name={contact.name} image={contactImage(contact)} size='h-11 w-11' /><span className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white ${presence[`${contact.role}:${contact.id}`]?.online ? 'bg-emerald-500' : 'bg-slate-300'}`}/></span>
              <span className='min-w-0 flex-1'><span className='block truncate font-semibold'>{contact.name}</span><span className={`block truncate text-xs ${presence[`${contact.role}:${contact.id}`]?.online ? 'text-emerald-600' : 'text-muted'}`}>{presenceText(presence[`${contact.role}:${contact.id}`])}</span></span>
              {!!unread[`${contact.role}:${contact.id}`] && <span className='grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-white'>{unread[`${contact.role}:${contact.id}`]}</span>}
            </button>
          ))}
          {!contacts.length && <p className='p-5 text-sm text-muted'>Book an appointment to chat with a doctor.</p>}
          {!!contacts.length && !visibleContacts.length && <p className='p-5 text-sm text-muted'>No doctors match this search.</p>}
        </div>
      </aside>

      <section className={`${selected ? 'flex' : 'hidden md:flex'} min-h-0 flex-col bg-[#fbfdfc]`}>
        {selected ? <>
          <header className='flex items-center gap-2 border-b border-ink/8 bg-white/90 p-3 backdrop-blur sm:gap-3 sm:p-4'><button onClick={() => { setSelected(null); selectedRef.current = null }} className='grid h-9 w-9 place-items-center rounded-full hover:bg-bg-tint md:hidden' aria-label='Back'><FiArrowLeft /></button><span className='relative'><Avatar name={selected.name} image={contactImage(selected)} size='h-11 w-11' /><span className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white ${presence[`${selected.role}:${selected.id}`]?.online ? 'bg-emerald-500' : 'bg-slate-300'}`}/></span><div className='min-w-0 flex-1'><p className='truncate font-semibold'>{selected.name}</p><p className={`truncate text-xs ${presence[`${selected.role}:${selected.id}`]?.online ? 'text-emerald-600' : 'text-muted'}`}>{presenceText(presence[`${selected.role}:${selected.id}`])}</p></div><span className='rounded-full bg-bg-tint px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-primary'>Authenticated chat</span></header>
          <div ref={messagesRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-[linear-gradient(rgba(243,247,246,.92),rgba(243,247,246,.92)),radial-gradient(circle_at_center,#146c6414_1px,transparent_1px)] bg-[size:auto,18px_18px] p-5">
            {messages.map(message => {
              const mine = message.senderRole === 'user' && message.senderId === userData?._id
              return <div key={message._id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm ${mine ? 'bg-primary text-white' : 'bg-white text-ink shadow-sm'}`}>{message.text}<p className={`mt-1 text-[10px] ${mine ? 'text-white/65' : 'text-muted'}`}>{new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p></div></div>
            })}
          </div>
          {error && <p className='px-4 pt-2 text-xs text-red-500'>{error}</p>}
          <form onSubmit={sendMessage} className='relative flex gap-2 border-t border-ink/10 p-3 sm:gap-3 sm:p-4'><button type='button' onClick={() => setShowEmoji(value => !value)} className='grid h-11 w-11 shrink-0 place-items-center rounded-full text-xl text-primary hover:bg-bg-tint' aria-label='Emoji'><FiSmile /></button>{showEmoji && <div className='absolute bottom-16 left-3 z-10 grid grid-cols-7 gap-1 rounded-2xl border border-ink/10 bg-white p-3 shadow-xl'>{emojis.map(emoji => <button type='button' key={emoji} onClick={() => { setText(value => value + emoji); setShowEmoji(false) }} className='grid h-9 w-9 place-items-center rounded-lg text-xl hover:bg-bg-tint'>{emoji}</button>)}</div>}<input value={text} onPointerDown={() => primeChatSounds(backendUrl)} onFocus={() => primeChatSounds(backendUrl)} onKeyDown={event => isTypingKey(event) && playTypingSound(backendUrl)} onChange={event => setText(event.target.value)} maxLength={2000} placeholder='Type a message…' className='min-w-0 flex-1 rounded-full border border-ink/10 px-4 py-2.5 outline-none focus:border-primary' /><button className='grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-white' aria-label='Send'><FiSend /></button></form>
        </> : <div className='relative grid flex-1 place-items-center overflow-hidden text-center'><div className='absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(20,108,100,.10),transparent_36%)]'/><div className='relative max-w-md px-8'><div className='relative mx-auto grid h-24 w-24 place-items-center rounded-[2rem] bg-white text-3xl text-primary shadow-[0_20px_60px_-25px_rgba(8,52,46,.45)] ring-1 ring-primary/10'><FiMessageCircle/><span className='absolute -right-1 -top-1 h-5 w-5 rounded-full border-4 border-[#fbfdfc] bg-accent'/></div><p className='mt-7 font-mono text-[10px] uppercase tracking-[.24em] text-primary'>Private consultation</p><h2 className='mt-2 font-display text-3xl text-ink'>Your care, one message away</h2><p className='mt-3 leading-relaxed text-muted'>Choose a doctor from the left to continue your authenticated conversation.</p><div className='mt-6 inline-flex items-center gap-2 rounded-full border border-ink/8 bg-white/80 px-4 py-2 text-xs text-muted shadow-sm'><FiLock className='text-primary'/> Authenticated appointment access</div></div></div>}
      </section>
    </div>
  )
}

export default Chat
