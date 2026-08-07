import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import userModel from "../models/userModel.js";

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: "/api/auth/google/callback",
    // Vercel terminates TLS before forwarding the request to Express.
    // Trust its forwarded protocol so Passport generates an https callback.
    proxy: true
  },
  async (accessToken, refreshToken, profile, cb) => {
    try {
      const googlePhoto = profile.photos?.[0]?.value || ""
      const googleEmail = profile.emails?.[0]?.value

      let user = await userModel.findOne({ googleId: profile.id })

      if (user) {
        // Returning Google user - refresh photo/name in case they changed
        // on Google's side, and keep them logged in.
        user.isLoggedIn = true
        if (googlePhoto) user.image = googlePhoto
        await user.save()

      } else {
        // No account linked to this Google ID yet - check if this email
        // already has a traditional (email/password) account, and link
        // Google to it instead of creating a duplicate (email is unique
        // in the schema, so a blind create() here would crash).
        const existingByEmail = await userModel.findOne({ email: googleEmail })

        if (existingByEmail) {
          existingByEmail.googleId = profile.id
          existingByEmail.isLoggedIn = true
          if (googlePhoto) existingByEmail.image = googlePhoto
          await existingByEmail.save()
          user = existingByEmail

        } else {
          user = await userModel.create({
            googleId: profile.id,
            name: profile.displayName,
            email: googleEmail,
            image: googlePhoto,
            isLoggedIn: true
          })
        }
      }

      return cb(null, user)
    } catch (error) {
      return cb(error, null)
    }
  }
));
