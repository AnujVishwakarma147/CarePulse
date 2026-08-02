import rateLimit from 'express-rate-limit'

export const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,                  
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many attempts. Please try again in a few minutes.' }
})

export const otpLimiter = rateLimit({
    windowMs: 10 * 60 * 1000, 
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many OTP requests. Please wait a few minutes and try again.' }
})

export const otpAccountLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: req => `${req.params.role || 'user'}:${String(req.body?.email || req.params.email || '').trim().toLowerCase()}`,
    message: { success: false, message: 'Too many attempts for this account. Please wait before trying again.' }
})
