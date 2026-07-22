const clients = new Set()

export const realtimeEvents = (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream')
    res.setHeader('Cache-Control', 'no-cache, no-transform')
    res.setHeader('Connection', 'keep-alive')
    res.flushHeaders()

    res.write(`data: ${JSON.stringify({ type: 'connected' })}\n\n`)
    clients.add(res)

    const heartbeat = setInterval(() => res.write(': keep-alive\n\n'), 25000)
    req.on('close', () => {
        clearInterval(heartbeat)
        clients.delete(res)
    })
}

export const broadcastDataChange = (event = {}) => {
    const message = `data: ${JSON.stringify({ type: 'data-changed', ...event, timestamp: Date.now() })}\n\n`
    for (const client of clients) client.write(message)
}
