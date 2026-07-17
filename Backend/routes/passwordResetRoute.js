import express from 'express'
import { requestPasswordReset, verifyPasswordResetOtp, resetPassword } from '../controllers/passwordResetController.js'
import { otpLimiter } from '../middlewares/rateLimiter.js'

const passwordResetRouter = express.Router()
passwordResetRouter.post('/:role/request', otpLimiter, requestPasswordReset)
passwordResetRouter.post('/:role/verify', otpLimiter, verifyPasswordResetOtp)
passwordResetRouter.post('/:role/reset', otpLimiter, resetPassword)

export default passwordResetRouter
