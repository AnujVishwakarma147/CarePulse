import crypto from 'crypto'

export const createOtp = () => crypto.randomInt(100000, 1000000).toString()

export const hashSecret = value => crypto
    .createHmac('sha256', process.env.JWT_SECRET)
    .update(String(value))
    .digest('hex')

export const secretsMatch = (plainValue, storedHash) => {
    if (!plainValue || !storedHash) return false
    const actual = Buffer.from(hashSecret(plainValue), 'utf8')
    const expected = Buffer.from(String(storedHash), 'utf8')
    return actual.length === expected.length && crypto.timingSafeEqual(actual, expected)
}

export const createResetNonce = () => crypto.randomBytes(32).toString('hex')
