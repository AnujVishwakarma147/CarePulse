import express from 'express'
import passport from 'passport'
import { googleAuthCallback } from '../controllers/userController.js'

const authRouter = express.Router()

authRouter.get('/google', passport.authenticate('google', { scope: ['profile', 'email'], prompt: 'select_account' }))
authRouter.get('/google/callback', passport.authenticate('google', { session: false }), googleAuthCallback)

export default authRouter