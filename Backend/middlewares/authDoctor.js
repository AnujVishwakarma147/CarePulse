import jwt from "jsonwebtoken"
import doctorModel from '../models/doctorModel.js'
import { getTokenSubject, hasCurrentTokenVersion } from '../services/authToken.js'
import { getRequestToken } from '../services/sessionCookie.js'

// doctor authentication middleware
const authDoctor = async (req, res, next) => {
    try {
        const dtoken = getRequestToken(req, 'doctor', 'dtoken')

        if (!dtoken) {
            return res.status(401).json({ success: false, message: 'Not Authorized Login Again' })
        }

        const token_decode = jwt.verify(dtoken, process.env.JWT_SECRET)

        if (token_decode.role !== 'doctor') {
            return res.status(403).json({ success: false, message: 'Doctor access required' })
        }
        const doctor = await doctorModel.findById(getTokenSubject(token_decode)).select('_id tokenVersion')
        if (!doctor || !hasCurrentTokenVersion(token_decode, doctor)) {
            return res.status(401).json({ success: false, message: 'Session is no longer valid. Please login again.' })
        }

        req.docId = doctor._id.toString()

        next()

    } catch (error) {
        console.log(error)
        const message = error.name === 'TokenExpiredError' ? 'Session expired. Please login again.' : 'Invalid session. Please login again.'
        res.status(401).json({ success: false, message })
    }
}

export default authDoctor
