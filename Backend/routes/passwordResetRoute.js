import express from 'express'
import { requestPasswordReset, verifyPasswordResetOtp, resetPassword } from '../controllers/passwordResetController.js'
import { otpAccountLimiter, otpLimiter } from '../middlewares/rateLimiter.js'

const passwordResetRouter = express.Router()
passwordResetRouter.post('/:role/request', otpLimiter, otpAccountLimiter, requestPasswordReset)
passwordResetRouter.post('/:role/verify', otpLimiter, otpAccountLimiter, verifyPasswordResetOtp)
passwordResetRouter.post('/:role/reset', otpLimiter, otpAccountLimiter, resetPassword)

export default passwordResetRouter
