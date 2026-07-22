const players = new Map()
let lastTypingAt = 0
let primed = false

const play = (backendUrl, file, { restart = true, volume = 0.65 } = {}) => {
  try {
    const key = `${backendUrl}/${file}`
    const audio = players.get(key) || new Audio(`${backendUrl}/sounds/${file}`)
    players.set(key, audio)
    audio.volume = volume
    if (restart) audio.currentTime = 0
    audio.play().catch(() => {})
  } catch { /* Sound is optional when the browser blocks playback. */ }
}

export const preloadChatSounds = backendUrl => {
  ['typing%20sound.wav', 'message%20send.wav', 'message%20notification.mp3'].forEach(file => {
    const key = `${backendUrl}/${file}`
    if (players.has(key)) return
    const audio = new Audio(`${backendUrl}/sounds/${file}`)
    audio.preload = 'auto'
    audio.load()
    players.set(key, audio)
  })
}

export const primeChatSounds = backendUrl => {
  if (primed) return
  primed = true
  preloadChatSounds(backendUrl)
  players.forEach(audio => {
    const volume = audio.volume
    audio.muted = true
    audio.play().then(() => {
      audio.pause()
      audio.currentTime = 0
      audio.muted = false
      audio.volume = volume
    }).catch(() => { primed = false; audio.muted = false })
  })
}

export const playTypingSound = backendUrl => {
  const now = performance.now()
  if (now - lastTypingAt < 55) return
  lastTypingAt = now
  play(backendUrl, 'typing%20sound.wav', { volume: 0.3 })
}

export const playSendSound = backendUrl => play(backendUrl, 'message%20send.wav', { volume: 0.55 })
export const playNotificationSound = backendUrl => play(backendUrl, 'message%20notification.mp3', { volume: 0.65 })

export const isTypingKey = event => event.key.length === 1 || event.key === 'Backspace' || event.key === 'Delete'
