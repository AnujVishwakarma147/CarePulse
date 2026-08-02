import jwt from "jsonwebtoken"
import userModel from '../models/userModel.js'
import { getTokenSubject, hasCurrentTokenVersion } from '../services/authToken.js'
import { getRequestToken } from '../services/sessionCookie.js'

// user authentication middleware
const authUser = async (req, res, next) => {
    try {
        const token = getRequestToken(req, 'user', 'token')

        if (!token) {
            return res.status(401).json({ success: false, message: 'Not Authorized Login Again' })
        }

        const token_decode = jwt.verify(token, process.env.JWT_SECRET)

        if (token_decode.role !== 'user') {
            return res.status(403).json({ success: false, message: 'User access required' })
        }
        const userId = getTokenSubject(token_decode)
        const user = await userModel.findById(userId).select('_id tokenVersion')
        if (!user || !hasCurrentTokenVersion(token_decode, user)) {
            return res.status(401).json({ success: false, message: 'Session is no longer valid. Please login again.' })
        }

        req.userId = user._id.toString()

        next()

    } catch (error) {
        console.log(error)
        const message = error.name === 'TokenExpiredError'
            ? 'Session expired. Please login again.'
            : 'Invalid session. Please login again.'
        res.status(401).json({ success: false, message })
    }
}

export default authUser
