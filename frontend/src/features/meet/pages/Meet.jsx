import { useContext, useEffect, useState } from 'react'
import { FiPhone, FiVideo, FiUsers } from 'react-icons/fi'
import { toast } from 'react-toastify'
import { CallContext } from '../context/CallContext'
import Avatar from '../../../components/Avatar'
const presenceText = status => status?.online ? 'Online now' : status?.lastSeen ? `Last seen ${new Date(status.lastSeen).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : 'Offline'

export default function Meet() {
  const { socket, callState, presence } = useContext(CallContext)
  const [contacts, setContacts] = useState([])
  useEffect(() => {
    if (!socket) return undefined
    const load = () => socket.emit('chat:contacts', {}, response => response.success && setContacts(response.contacts))
    socket.on('connect', load); if (socket.connected) load()
    return () => socket.off('connect', load)
  }, [socket])
  const start = (mode, contact) => callState.startCall(mode, contact).catch(error => toast.error(error.message))
  return <div className='py-8'><div className='rounded-3xl bg-primary-dark p-7 text-white'><div className='flex items-center gap-3'><span className='grid h-12 w-12 place-items-center rounded-2xl bg-white/10'><FiVideo className='text-2xl'/></span><div><h1 className='font-display text-3xl'>Meet</h1><p className='text-white/65'>Secure voice and video consultations</p></div></div></div><h2 className='mt-8 font-display text-2xl text-ink'>Start a consultation</h2><div className='mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>{contacts.map(contact => <div key={`${contact.role}:${contact.id}`} className='flex items-center gap-3 rounded-2xl border border-ink/10 bg-white p-4 card-shadow'><span className='relative'><Avatar name={contact.name} image={contact.image} size='h-12 w-12'/><span className={`absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white ${presence[`${contact.role}:${contact.id}`]?.online ? 'bg-emerald-500' : 'bg-slate-300'}`}/></span><div className='min-w-0 flex-1'><p className='truncate font-semibold'>{contact.name}</p><p className={`truncate text-xs ${presence[`${contact.role}:${contact.id}`]?.online ? 'text-emerald-600' : 'text-muted'}`}>{presenceText(presence[`${contact.role}:${contact.id}`])}</p></div><button onClick={() => start('audio', contact)} className='grid h-10 w-10 place-items-center rounded-full bg-bg-tint text-primary' aria-label='Voice call'><FiPhone/></button><button onClick={() => start('video', contact)} className='grid h-10 w-10 place-items-center rounded-full bg-primary text-white' aria-label='Video call'><FiVideo/></button></div>)}</div>{!contacts.length && <div className='mt-10 text-center text-muted'><FiUsers className='mx-auto mb-3 text-4xl'/><p>No consultation contacts available.</p></div>}</div>
}
