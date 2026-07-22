import { useEffect, useRef, useState } from 'react'
import { FiPhone, FiPhoneOff, FiVideo, FiVolume2 } from 'react-icons/fi'

// Full-screen Meet call surface.
const StreamVideo = ({ stream, muted, className }) => {
  const ref = useRef(null)
  useEffect(() => {
    if (!ref.current) return
    ref.current.srcObject = stream || null
    if (stream) ref.current.play().catch(() => {})
  }, [stream])
  return <video ref={ref} autoPlay playsInline muted={muted} className={className} />
}

const formatDuration = seconds => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`

export default function CallOverlay({ callState, onError }) {
  const { incoming, call, localStream, remoteStream, soundBlocked, remoteAudioBlocked, mediaStatus, enableSound, enableRemoteAudio, acceptCall, endCall } = callState
  const [seconds, setSeconds] = useState(0)
  const connected = call?.status === 'Connected'
  useEffect(() => {
    setSeconds(0)
    if (!connected) return undefined
    const timer = window.setInterval(() => setSeconds(value => value + 1), 1000)
    return () => window.clearInterval(timer)
  }, [connected])
  if (!incoming && !call) return null
  const mode = incoming?.mode || call?.mode
  const name = incoming?.fromName || call?.name
  return <div className='fixed inset-0 z-[100] grid place-items-center bg-[#202124] p-3 text-white sm:p-5'>
    <div className='flex h-full w-full flex-col overflow-hidden'>
      <div className='relative grid min-h-0 flex-1 place-items-center overflow-hidden rounded-3xl bg-[#303134] p-6 text-center'>
        {mode === 'video' && remoteStream ? <StreamVideo stream={remoteStream} className='absolute inset-0 h-full w-full object-cover' /> : <div><div className='mx-auto grid h-24 w-24 place-items-center rounded-full bg-white/15 text-4xl'>{name?.[0]?.toUpperCase()}</div><h2 className='mt-4 text-2xl font-bold'>{name}</h2><p className='text-white/70'>{incoming ? `Incoming ${mode} call…` : connected ? formatDuration(seconds) : call.status}</p></div>}
        {connected && <div className='absolute left-4 top-4 flex gap-2 text-xs'><span className={`rounded-full px-3 py-1 ${mediaStatus?.mic ? 'bg-green-500/80' : 'bg-red-500/80'}`}>Mic {mediaStatus?.mic ? 'on' : 'off'}</span><span className={`rounded-full px-3 py-1 ${mediaStatus?.speaker ? 'bg-green-500/80' : 'bg-red-500/80'}`}>Speaker {mediaStatus?.speaker ? 'on' : 'off'}</span>{mode === 'video' && <span className='rounded-full bg-black/40 px-3 py-1'>{formatDuration(seconds)}</span>}</div>}
        {mode === 'video' && localStream && <StreamVideo stream={localStream} muted className='absolute bottom-4 right-4 h-28 w-20 rounded-xl border-2 border-white object-cover shadow-xl sm:h-36 sm:w-28' />}
      </div>
      <div className='flex min-h-24 items-center justify-center gap-4 p-4'>
        {soundBlocked && <button onClick={enableSound} className='flex h-14 items-center gap-2 rounded-full bg-amber-500 px-5 font-semibold text-ink' aria-label='Enable call sound'><FiVolume2 /> Enable sound</button>}
        {remoteAudioBlocked && <button onClick={enableRemoteAudio} className='flex h-14 items-center gap-2 rounded-full bg-amber-500 px-5 font-semibold text-ink' aria-label='Enable voice audio'><FiVolume2 /> Enable voice</button>}
        {incoming && <button onClick={() => acceptCall().catch(error => onError(error.message))} className='grid h-14 w-14 place-items-center rounded-full bg-green-500 text-xl' aria-label='Accept call'>{mode === 'video' ? <FiVideo /> : <FiPhone />}</button>}
        <button onClick={endCall} className='grid h-14 w-14 place-items-center rounded-full bg-red-500 text-xl' aria-label='End call'><FiPhoneOff /></button>
      </div>
    </div>
  </div>
}
