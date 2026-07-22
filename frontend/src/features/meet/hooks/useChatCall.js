import { useCallback, useEffect, useRef, useState } from 'react'

// WebRTC state and signaling for the Meet feature.
const rtcConfig = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] }
const CALL_TIMEOUT_MS = 30000
const ACTIVE_CALL_KEY = 'prescripto-active-call'
export default function useChatCall(socket, selected, backendUrl) {
  const [incoming, setIncoming] = useState(null)
  const [call, setCall] = useState(null)
  const [localStream, setLocalStream] = useState(null)
  const [remoteStream, setRemoteStream] = useState(null)
  const [soundBlocked, setSoundBlocked] = useState(false)
  const [remoteAudioBlocked, setRemoteAudioBlocked] = useState(false)
  const [mediaStatus, setMediaStatus] = useState({ mic: false, speaker: false })
  const peerRef = useRef(null)
  const localStreamRef = useRef(null)
  const targetRef = useRef(null)
  const pendingIce = useRef([])
  const timeoutRef = useRef(null)
  const stopToneRef = useRef(() => {})
  const notificationRef = useRef(null)
  const toneKindRef = useRef(null)
  const remoteAudioRef = useRef(null)
  const resumedRef = useRef(false)

  const playCallTone = useCallback((kind, onBlocked) => {
    const file = kind === 'incoming' ? 'incomind%20call%20sound.mp3' : 'callind%20sound.mp3'
    try {
      const audio = new Audio(`${backendUrl}/sounds/${file}`)
      audio.loop = true; audio.volume = 0.8
      audio.play().catch(() => onBlocked?.())
      return () => { audio.pause(); audio.src = '' }
    } catch { return () => {} }
  }, [backendUrl])

  const cleanup = useCallback(() => {
    window.clearTimeout(timeoutRef.current)
    timeoutRef.current = null
    stopToneRef.current()
    stopToneRef.current = () => {}
    notificationRef.current?.close()
    notificationRef.current = null
    remoteAudioRef.current?.pause()
    if (remoteAudioRef.current) remoteAudioRef.current.srcObject = null
    remoteAudioRef.current = null
    peerRef.current?.close()
    peerRef.current = null
    localStreamRef.current?.getTracks().forEach(track => track.stop())
    localStreamRef.current = null
    setLocalStream(null)
    setRemoteStream(null)
    setIncoming(null)
    setCall(null)
    setSoundBlocked(false)
    setRemoteAudioBlocked(false)
    setMediaStatus({ mic: false, speaker: false })
    pendingIce.current = []
  }, [])

  const createPeer = useCallback((target) => {
    const peer = new RTCPeerConnection(rtcConfig)
    targetRef.current = target
    peer.onicecandidate = event => {
      if (event.candidate) socket?.emit('call:ice', { targetRole: target.role, targetId: target.id, candidate: event.candidate })
    }
    peer.ontrack = event => {
      const stream = event.streams[0] || new MediaStream([event.track])
      setRemoteStream(stream)
      if (event.track.kind === 'audio') {
        event.track.enabled = true
        setMediaStatus(previous => ({ ...previous, speaker: event.track.readyState === 'live' }))
        event.track.onunmute = () => setMediaStatus(previous => ({ ...previous, speaker: true }))
        event.track.onended = () => setMediaStatus(previous => ({ ...previous, speaker: false }))
        const audio = remoteAudioRef.current || new Audio()
        remoteAudioRef.current = audio
        audio.autoplay = true
        audio.volume = 1
        audio.muted = false
        audio.srcObject = stream
        audio.play().then(() => setRemoteAudioBlocked(false)).catch(() => setRemoteAudioBlocked(true))
      }
    }
    peer.onconnectionstatechange = () => {
      if (peer.connectionState === 'connected') setCall(previous => previous && { ...previous, status: 'Connected' })
      if (['failed', 'closed'].includes(peer.connectionState)) cleanup()
    }
    peerRef.current = peer
    return peer
  }, [cleanup, socket])

  const getMedia = async mode => {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true },
      video: mode === 'video'
    })
    stream.getAudioTracks().forEach(track => { track.enabled = true })
    setMediaStatus(previous => ({ ...previous, mic: stream.getAudioTracks().some(track => track.readyState === 'live' && track.enabled) }))
    return stream
  }

  const startCall = async (mode, contact = selected) => {
    if (!contact || !socket) return
    localStorage.setItem(ACTIVE_CALL_KEY, JSON.stringify({ mode, contact }))
    toneKindRef.current = 'outgoing'
    stopToneRef.current = playCallTone('outgoing', () => setSoundBlocked(true))
    try {
      const stream = await getMedia(mode)
      localStreamRef.current = stream
      setLocalStream(stream)
      setCall({ mode, name: contact.name, status: 'Ringing…' })
      const target = { role: contact.role, id: contact.id }
      const peer = createPeer(target)
      stream.getTracks().forEach(track => peer.addTrack(track, stream))
      const offer = await peer.createOffer()
      await peer.setLocalDescription(offer)
      socket.emit('call:offer', { targetRole: target.role, targetId: target.id, offer, mode })
      timeoutRef.current = window.setTimeout(() => {
        localStorage.removeItem(ACTIVE_CALL_KEY)
        socket.emit('call:end', { targetRole: target.role, targetId: target.id, reason: 'missed' })
        cleanup()
      }, CALL_TIMEOUT_MS)
    } catch (error) {
      localStorage.removeItem(ACTIVE_CALL_KEY)
      cleanup()
      throw error
    }
  }

  const acceptCall = async () => {
    if (!incoming) return
    try {
      localStorage.setItem(ACTIVE_CALL_KEY, JSON.stringify({ mode: incoming.mode, contact: { role: incoming.fromRole, id: incoming.fromId, name: incoming.fromName } }))
      const stream = await getMedia(incoming.mode)
      localStreamRef.current = stream
      setLocalStream(stream)
      setCall({ mode: incoming.mode, name: incoming.fromName, status: 'Connecting…' })
      window.clearTimeout(timeoutRef.current)
      stopToneRef.current()
      const target = { role: incoming.fromRole, id: incoming.fromId }
      const peer = createPeer(target)
      stream.getTracks().forEach(track => peer.addTrack(track, stream))
      await peer.setRemoteDescription(incoming.offer)
      for (const candidate of pendingIce.current) await peer.addIceCandidate(candidate)
      pendingIce.current = []
      const answer = await peer.createAnswer()
      await peer.setLocalDescription(answer)
      socket.emit('call:answer', { targetRole: target.role, targetId: target.id, answer })
      setIncoming(null)
    } catch (error) {
      localStorage.removeItem(ACTIVE_CALL_KEY)
      cleanup()
      throw error
    }
  }

  const endCall = useCallback(() => {
    localStorage.removeItem(ACTIVE_CALL_KEY)
    const target = targetRef.current
    if (target) socket?.emit('call:end', { targetRole: target.role, targetId: target.id })
    cleanup()
  }, [cleanup, socket])

  useEffect(() => {
    if (!socket || resumedRef.current) return undefined
    const resume = () => {
      if (resumedRef.current) return
      const saved = localStorage.getItem(ACTIVE_CALL_KEY)
      if (!saved) return
      resumedRef.current = true
      try { const session = JSON.parse(saved); startCall(session.mode, session.contact).catch(() => localStorage.removeItem(ACTIVE_CALL_KEY)) }
      catch { localStorage.removeItem(ACTIVE_CALL_KEY) }
    }
    socket.on('connect', resume)
    if (socket.connected) resume()
    return () => socket.off('connect', resume)
  }, [socket])

  useEffect(() => {
    if (!socket) return undefined
    const onOffer = payload => {
      targetRef.current = { role: payload.fromRole, id: payload.fromId }
      setIncoming(payload)
      toneKindRef.current = 'incoming'
      stopToneRef.current = playCallTone('incoming', () => setSoundBlocked(true))
      timeoutRef.current = window.setTimeout(() => {
        socket.emit('call:end', { targetRole: payload.fromRole, targetId: payload.fromId, reason: 'missed' })
        cleanup()
      }, CALL_TIMEOUT_MS)
      if ('Notification' in window && Notification.permission === 'granted') {
        notificationRef.current = new Notification(`Incoming ${payload.mode} call`, {
          body: payload.fromName || 'New call',
          tag: `call:${payload.fromRole}:${payload.fromId}`,
          requireInteraction: true
        })
        notificationRef.current.onclick = () => { window.focus(); notificationRef.current?.close() }
      }
    }
    const onAnswer = async payload => {
      if (!peerRef.current) return
      window.clearTimeout(timeoutRef.current)
      stopToneRef.current()
      await peerRef.current.setRemoteDescription(payload.answer)
      for (const candidate of pendingIce.current) await peerRef.current.addIceCandidate(candidate)
      pendingIce.current = []
      setCall(previous => previous && { ...previous, status: 'Connecting…' })
    }
    const onIce = async payload => {
      if (peerRef.current?.remoteDescription) await peerRef.current.addIceCandidate(payload.candidate)
      else pendingIce.current.push(payload.candidate)
    }
    socket.on('call:offer', onOffer)
    socket.on('call:answer', onAnswer)
    socket.on('call:ice', onIce)
    const onEnd = () => { localStorage.removeItem(ACTIVE_CALL_KEY); cleanup() }
    socket.on('call:end', onEnd)
    return () => {
      socket.off('call:offer', onOffer)
      socket.off('call:answer', onAnswer)
      socket.off('call:ice', onIce)
      socket.off('call:end', onEnd)
      cleanup()
    }
  }, [cleanup, playCallTone, socket])

  const enableSound = () => {
    if (!toneKindRef.current) return
    stopToneRef.current()
    setSoundBlocked(false)
    stopToneRef.current = playCallTone(toneKindRef.current, () => setSoundBlocked(true))
  }

  const enableRemoteAudio = () => remoteAudioRef.current?.play().then(() => setRemoteAudioBlocked(false)).catch(() => setRemoteAudioBlocked(true))

  return { incoming, call, localStream, remoteStream, soundBlocked, remoteAudioBlocked, mediaStatus, enableSound, enableRemoteAudio, startCall, acceptCall, endCall }
}
