import jwt from "jsonwebtoken"

// user authentication middleware
const authUser = async (req, res, next) => {
    try {
        const { token } = req.headers

        if (!token) {
            return res.status(401).json({ success: false, message: 'Not Authorized Login Again' })
        }

        const token_decode = jwt.verify(token, process.env.JWT_SECRET)

        req.userId = token_decode.id
        if (req.body) {
            req.body.userId = token_decode.id
        }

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
