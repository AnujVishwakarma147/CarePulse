import test from 'node:test'
import assert from 'node:assert/strict'
import jwt from 'jsonwebtoken'
import { issueAuthToken } from '../services/authToken.js'
import { getSessionToken } from '../services/sessionCookie.js'
import { createOtp, hashSecret, secretsMatch } from '../services/passwordSecurity.js'

process.env.JWT_SECRET = process.env.JWT_SECRET || 'unit-test-secret-that-is-long-enough'

test('role token contains a subject, role, version, and expiry', () => {
    const token = issueAuthToken({ _id: { toString: () => 'account-123' }, tokenVersion: 4 }, 'doctor', '1h')
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    assert.equal(decoded.sub, 'account-123')
    assert.equal(decoded.role, 'doctor')
    assert.equal(decoded.ver, 4)
    assert.ok(decoded.exp > decoded.iat)
})

test('OTP values are random six-digit values and only hashes are compared', () => {
    const otp = createOtp()
    assert.match(otp, /^\d{6}$/)
    const stored = hashSecret(otp)
    assert.notEqual(stored, otp)
    assert.equal(secretsMatch(otp, stored), true)
    assert.equal(secretsMatch('000000', stored), false)
})

test('role-specific session cookie parser does not mix identities', () => {
    const header = 'carepulse_user_session=user.jwt; carepulse_admin_session=admin.jwt'
    assert.equal(getSessionToken(header, 'user'), 'user.jwt')
    assert.equal(getSessionToken(header, 'admin'), 'admin.jwt')
    assert.equal(getSessionToken(header, 'doctor'), '')
})
