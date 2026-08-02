import test from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'crypto'
import {
    createRazorpaySignature,
    toPaise,
    verifyRazorpaySignature,
    verifyWebhookSignature
} from '../services/paymentSecurity.js'

test('Razorpay callback signature accepts the authentic payload only', () => {
    const secret = 'test_secret'
    const signature = createRazorpaySignature('order_123', 'pay_456', secret)
    assert.equal(verifyRazorpaySignature({ orderId: 'order_123', paymentId: 'pay_456', signature, secret }), true)
    assert.equal(verifyRazorpaySignature({ orderId: 'order_other', paymentId: 'pay_456', signature, secret }), false)
    assert.equal(verifyRazorpaySignature({ orderId: 'order_123', paymentId: 'pay_456', signature: 'bad', secret }), false)
})

test('webhook signature is verified against the unparsed request bytes', () => {
    const secret = 'webhook_secret'
    const rawBody = Buffer.from('{"event":"payment.captured"}')
    const signature = crypto.createHmac('sha256', secret).update(rawBody).digest('hex')
    assert.equal(verifyWebhookSignature(rawBody, signature, secret), true)
    assert.equal(verifyWebhookSignature(Buffer.from('{}'), signature, secret), false)
})

test('currency values are converted to integer paise safely', () => {
    assert.equal(toPaise(499), 49900)
    assert.equal(toPaise('499.25'), 49925)
    assert.throws(() => toPaise(0), /Invalid payment amount/)
})
