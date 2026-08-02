import jwt from "jsonwebtoken"
import adminModel from '../models/adminModel.js'
import { getTokenSubject, hasCurrentTokenVersion } from '../services/authToken.js'
import { getRequestToken } from '../services/sessionCookie.js'

// admin authentication middleware

const authAdmin = async (req,res,next)=>{
    try {

        const atoken = getRequestToken(req, 'admin', 'atoken');
        if(!atoken){
            return res.status(401).json({success:false,message:'Not Authorized Login Again'})
        }
        const token_decode = jwt.verify(atoken, process.env.JWT_SECRET)

        if(token_decode.role !== 'admin'){
            return res.status(403).json({success:false,message:'Admin access required'})
        }

        const admin = await adminModel.findById(getTokenSubject(token_decode)).select('_id email tokenVersion')
        if (!admin || !hasCurrentTokenVersion(token_decode, admin)) {
            return res.status(401).json({ success: false, message: 'Session is no longer valid. Please login again.' })
        }
        req.adminId = admin._id.toString()

        next()
        
    } catch (error) {
        console.log(error)
        const message = error.name === 'TokenExpiredError' ? 'Session expired. Please login again.' : 'Invalid session. Please login again.'
        res.status(401).json({success: false, message})
    }
}

export default authAdmin
