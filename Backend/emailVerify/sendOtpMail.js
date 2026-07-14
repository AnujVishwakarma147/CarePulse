import nodemailer from "nodemailer"
import "dotenv/config"
import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"
import handlebars from "handlebars"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const buildHtml = (otp) => {
    try {
        const templatePath = path.join(__dirname, "otpTemplate.hbs")
        const emailTemplateSource = fs.readFileSync(templatePath, "utf-8")
        const template = handlebars.compile(emailTemplateSource)
        return template({ otp })
    } catch (err) {
        // Template missing or unreadable - don't let the whole OTP feature
        // crash because of it. Fall back to a plain but still usable email.
        console.log("OTP template not found, using plain fallback:", err.message)
        return `<p>Your OTP for password reset is: <b>${otp}</b>. It is valid for 10 minutes.</p>`
    }
}

export const sendOtpMail = async (email, otp) => {
    const htmlToSend = buildHtml(otp)

    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.MAIL_USER,
            pass: process.env.MAIL_PASS
        }
    })

    const mailOptions = {
        from: process.env.MAIL_USER,
        to: email,
        subject: 'Password reset OTP',
        html: htmlToSend
    }

    await transporter.sendMail(mailOptions)
}