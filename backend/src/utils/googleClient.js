import { google } from "googleapis"

// ─────────────────────────────────────────
// Google OAuth2 Client Setup
//
// FULL FLOW:
// 1. Frontend: user clicks "Continue with Google"
// 2. Frontend: calls GET /api/auth/google/url
// 3. Backend:  returns Google login URL (getGoogleAuthURL)
// 4. Frontend: opens that URL → user sees Google login page
// 5. Google:   after login sends "code" to REDIRECT_URI
// 6. Frontend: gets that code → sends to POST /api/auth/google
// 7. Backend:  exchanges code for user info (email, name, photo)
// 8. Backend:  creates/finds user → returns JWT token
// ─────────────────────────────────────────

// WAY 1 — Using googleapis package (recommended) ✅
const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,      // from Google Cloud Console
  process.env.GOOGLE_CLIENT_SECRET,  // from Google Cloud Console
  process.env.GOOGLE_REDIRECT_URI    // e.g. http://localhost:5173/auth/google/callback
)

// generates the Google login page URL
// frontend opens this URL when user clicks "Continue with Google"
const getGoogleAuthURL = () => {
  return oauth2Client.generateAuthUrl({
    access_type: "offline",  // offline = get refresh token too
    scope: [
      "https://www.googleapis.com/auth/userinfo.email",
      "https://www.googleapis.com/auth/userinfo.profile",
    ],
    prompt: "consent",  // always show consent screen
  })
}

// WAY 2 — Using google-auth-library directly (same under the hood)
// import { OAuth2Client } from "google-auth-library"
// const oauth2Client = new OAuth2Client(
//   process.env.GOOGLE_CLIENT_ID,
//   process.env.GOOGLE_CLIENT_SECRET,
//   process.env.GOOGLE_REDIRECT_URI
// )
// const getGoogleAuthURL = () => {
//   return oauth2Client.generateAuthUrl({
//     access_type: "offline",
//     scope: ["email", "profile"],
//   })
// }

// WAY 3 — Using Passport.js (popular in older projects)
// npm install passport passport-google-oauth20
// import passport from "passport"
// import { Strategy as GoogleStrategy } from "passport-google-oauth20"
// passport.use(new GoogleStrategy({
//   clientID:     process.env.GOOGLE_CLIENT_ID,
//   clientSecret: process.env.GOOGLE_CLIENT_SECRET,
//   callbackURL:  process.env.GOOGLE_REDIRECT_URI,
// }, async (accessToken, refreshToken, profile, done) => {
//   const user = await User.findOrCreate({ googleId: profile.id })
//   return done(null, user)
// }))

export { oauth2Client, getGoogleAuthURL }
