import express from 'express'
import passport from 'passport'
import { exchangeGoogleCode, googleAuthCallback } from '../controllers/userController.js'
import { authLimiter } from '../middlewares/rateLimiter.js'
import crypto from 'crypto'
import jwt from 'jsonwebtoken'
import { clearOAuthStateCookie, getCookie, setOAuthStateCookie } from '../services/sessionCookie.js'

const authRouter = express.Router()

authRouter.get('/google', (req, res, next) => {
    const state = jwt.sign(
        { purpose: 'google-oauth-state', nonce: crypto.randomBytes(16).toString('hex') },
        process.env.JWT_SECRET,
        { expiresIn: '10m' }
    )
    setOAuthStateCookie(res, state)
    passport.authenticate('google', { scope: ['profile', 'email'], prompt: 'select_account', state })(req, res, next)
})
authRouter.get('/google/callback', (req, res, next) => {
    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173'
    const returnedState = String(req.query.state || '')
    const cookieState = getCookie(req.headers.cookie, 'carepulse_oauth_state')
    clearOAuthStateCookie(res)
    try {
        const decoded = jwt.verify(returnedState, process.env.JWT_SECRET)
        if (decoded.purpose !== 'google-oauth-state' || !cookieState || returnedState !== cookieState) throw new Error('Invalid OAuth state')
        next()
    } catch {
        res.redirect(`${clientUrl}/login?error=google_state_failed`)
    }
}, passport.authenticate('google', { session: false }), googleAuthCallback)
authRouter.post('/google/exchange', authLimiter, exchangeGoogleCode)

export default authRouter
