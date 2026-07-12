import jwt from "jsonwebtoken"

// admin authentication middleware

const authAdmin = async (req,res,next)=>{
    try {

        const {atoken} = req.headers;
        if(!atoken){
            return res.json({success:false,message:'Not Authorized Login Again'})
        }
        const token_decode = jwt.verify(atoken, process.env.JWT_SECRET)

        const expectedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()

        if(token_decode.role !== 'admin' || token_decode.email !== expectedEmail){
            return res.json({success:false,message:'Not Authorized Login Again'})
        }

        next()
        
    } catch (error) {
        console.log(error)
        res.json({success: false, message:error.message})
    }
}

export default authAdmin