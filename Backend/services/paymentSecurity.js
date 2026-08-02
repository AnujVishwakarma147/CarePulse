import crypto from 'crypto'

export const toPaise = amount => {
    const value = Number(amount)
    if (!Number.isFinite(value) || value <= 0) throw new Error('Invalid payment amount')
    return Math.round(value * 100)
}

export const createRazorpaySignature = (orderId, paymentId, secret) => {
    if (!orderId || !paymentId || !secret) return ''
    return crypto
        .createHmac('sha256', secret)
        .update(`${orderId}|${paymentId}`)
        .digest('hex')
}

export const verifyRazorpaySignature = ({ orderId, paymentId, signature, secret }) => {
    if (!signature) return false
    const expected = createRazorpaySignature(orderId, paymentId, secret)
    const expectedBuffer = Buffer.from(expected, 'utf8')
    const actualBuffer = Buffer.from(String(signature), 'utf8')
    return expectedBuffer.length === actualBuffer.length && crypto.timingSafeEqual(expectedBuffer, actualBuffer)
}

export const verifyWebhookSignature = (rawBody, signature, secret) => {
    if (!Buffer.isBuffer(rawBody) || !signature || !secret) return false
    const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex')
    const expectedBuffer = Buffer.from(expected, 'utf8')
    const actualBuffer = Buffer.from(String(signature), 'utf8')
    return expectedBuffer.length === actualBuffer.length && crypto.timingSafeEqual(expectedBuffer, actualBuffer)
}
