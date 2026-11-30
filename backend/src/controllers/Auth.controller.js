// import jwt from "jsonwebtoken"
// import crypto from "crypto"
// import { asyncHandler } from "../utils/asyncHandler.js"
// import { ApiError } from "../utils/ApiError.js"
// import { ApiResponse } from "../utils/ApiResponse.js"
// import { uploadOnCloudinary } from "../utils/cloudinary.js"
// import { sendEmail } from "../utils/sendEmail.js"
// import { oauth2Client } from "../utils/googleClient.js"
// import { google } from "googleapis"
// import { User } from "../models/user.model.js"


// const verifyJWT = asyncHandler(async (req, res, next) => {

//   console.log("=== VERIFY JWT ===")
//   console.log("Cookies:", req.cookies)
//   console.log("Authorization:", req.headers.authorization)

//   const token =
//     req.cookies?.accessToken ||
//     req.header("Authorization")?.replace("Bearer ", "")

//   console.log("Token Found:", !!token)

//   if (!token) {
//     throw new ApiError(401, "Unauthorized - Please login first")
//   }

// })
// // ─────────────────────────────────────────
// // generateAccessAndRefreshTokens
// // Same as your old project — userId leke tokens banata hai
// // aur refreshToken DB mein save karta hai
// // ─────────────────────────────────────────
// const generateAccessAndRefreshTokens = async (userId) => {
//   try {
//     const user = await User.findById(userId)
//     const accessToken  = user.generateAccessToken()
//     const refreshToken = user.generateRefreshToken()

//     user.refreshToken = refreshToken
//     await user.save({ validateBeforeSave: false })

//     return { accessToken, refreshToken }
//   } catch (error) {
//     throw new ApiError(500, "Token generation failed")
//   }
// }

// // cookie options — ek jagah define kar do, sab jagah use karo
// const isProduction = process.env.NODE_ENV === "production";

// const cookieOptions = {
//   httpOnly: true,
//   secure: isProduction,
//   sameSite: isProduction ? "none" : "lax",
// }

// // ─────────────────────────────────────────
// // REGISTER
// // POST /api/v1/users/register
// //
// // STEPS:
// // 1. frontend se data lo
// // 2. validate karo
// // 3. check karo user already exist toh nahi karta
// // 4. avatar upload karo cloudinary pe (optional in this project)
// // 5. user create karo DB mein
// // 6. password/refreshToken hata ke response do
// // ─────────────────────────────────────────
// const registerUser = asyncHandler(async (req, res) => {

//   const { username, email, password, fullName } = req.body

//   // bulletproof validation — empty string bhi check karo, sirf undefined nahi
//   if ([fullName, email, password, username].some((field) => !field || field.trim() === "")) {
//     throw new ApiError(400, "All fields are required")
//   }

//   if (password.length < 6) {
//     throw new ApiError(400, "Password must be at least 6 characters")
//   }

//   // duplicate check — email ya username
//   const existedUser = await User.findOne({
//     $or: [{ email }, { username: username.toLowerCase() }],
//   })

//   if (existedUser) {
//     throw new ApiError(
//       409,
//       existedUser.email === email ? "Email already registered" : "Username already taken"
//     )
//   }

//   // avatar optional hai is project mein — agar bheja hai toh upload karo
//   // multer.middleware se req.file aata hai (single file)
//   const avatarLocalPath = req.file?.path

//   let avatarUrl = ""
//   if (avatarLocalPath) {
//     const avatar = await uploadOnCloudinary(avatarLocalPath)
//     if (!avatar) {
//       throw new ApiError(500, "Avatar upload failed")
//     }
//     avatarUrl = avatar.url
//   }

//   const user = await User.create({
//     fullName,
//     username: username.toLowerCase(),
//     email,
//     password,           // pre("save") hook isko hash kar dega
//     avatar: avatarUrl,
//   })

//   // password aur refreshToken hata ke response bhejo
//   const createdUser = await User.findById(user._id).select("-password -refreshToken")

//   if (!createdUser) {
//     throw new ApiError(500, "User creation failed")
//   }

//   return res
//     .status(201)
//     .json(new ApiResponse(201, createdUser, "Account created successfully"))
// })

// // ─────────────────────────────────────────
// // LOGIN
// // POST /api/v1/users/login
// //
// // STEPS:
// // 1. email/password lo
// // 2. user dhundo DB mein (password ke saath — select +password)
// // 3. password compare karo
// // 4. tokens generate karo
// // 5. cookies set karo + response bhejo
// // ─────────────────────────────────────────
// const loginUser = asyncHandler(async (req, res) => {

//   const { email, password } = req.body

//   if (!email || !password) {
//     throw new ApiError(400, "Email and password are required")
//   }

//   // password field select:false hai schema mein
//   // isliye yahan explicitly +password karna padega
//   const user = await User.findOne({ email }).select("+password")

//   if (!user) {
//     throw new ApiError(404, "User not found")
//   }

//   // agar user ne google se signup kiya hai → password nahi hoga
//   if (!user.password) {
//     throw new ApiError(401, "This account uses Google login. Please continue with Google")
//   }

//   const isPasswordCorrect = await user.isPasswordCorrect(password)

//   if (!isPasswordCorrect) {
//     throw new ApiError(401, "Invalid email or password")
//   }

//   const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id)

//   const loggedInUser = await User.findById(user._id).select("-password -refreshToken")

//   return res
//     .status(200)
//     .cookie("accessToken",  accessToken,  cookieOptions)
//     .cookie("refreshToken", refreshToken, cookieOptions)
//     .json(
//       new ApiResponse(
//         200,
//         { user: loggedInUser, accessToken, refreshToken },
//         "Login successful"
//       )
//     )
// })

// // ─────────────────────────────────────────
// // LOGOUT
// // POST /api/v1/users/logout
// // verifyJWT middleware se req.user milta hai
// //
// // STEPS:
// // 1. DB mein iska refreshToken null kar do
// // 2. cookies clear karo
// // ─────────────────────────────────────────
// const logoutUser = asyncHandler(async (req, res) => {

//   await User.findByIdAndUpdate(
//     req.user._id,
//     { $set: { refreshToken: null } },  // sirf isi user ka token clear hoga
//     { new: true }
//   )

//   return res
//     .status(200)
//     .clearCookie("accessToken",  cookieOptions)
//     .clearCookie("refreshToken", cookieOptions)
//     .json(new ApiResponse(200, {}, "Logged out successfully"))
// })

// // ─────────────────────────────────────────
// // REFRESH ACCESS TOKEN
// // POST /api/v1/users/refresh-token
// //
// // accessToken expire ho jaye (15 min) toh
// // frontend ye route call karega refreshToken ke saath
// // naya accessToken + refreshToken milega — login nahi karna padega
// // ─────────────────────────────────────────
// const refreshAccessToken = asyncHandler(async (req, res) => {
//  console.log("=== REFRESH TOKEN ===")
//   console.log("Cookies:", req.cookies)
//   const incomingRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken
//    console.log("Refresh Token Found:", !!incomingRefreshToken)
//   if (!incomingRefreshToken) {
//     throw new ApiError(401, "Refresh token is required")
//   }
  
//   let decodedToken
//   try {
//     decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET)
//   } catch (error) {
//     throw new ApiError(401, "Invalid or expired refresh token")
//   }

//   const user = await User.findById(decodedToken?._id)

//   if (!user) {
//     throw new ApiError(404, "User not found")
//   }

//   // DB mein jo refreshToken hai usse incoming token match karna chahiye
//   // agar match nahi hua → token already used/tampered → security issue
//   if (user.refreshToken !== incomingRefreshToken) {
//     throw new ApiError(401, "Refresh token is expired or already used")
//   }

//   const { accessToken, refreshToken: newRefreshToken } =
//     await generateAccessAndRefreshTokens(user._id)

//   return res
//     .status(200)
//     .cookie("accessToken",  accessToken,     cookieOptions)
//     .cookie("refreshToken", newRefreshToken, cookieOptions)
//     .json(
//       new ApiResponse(
//         200,
//         { accessToken, refreshToken: newRefreshToken },
//         "Access token refreshed successfully"
//       )
//     )
// })

// // ─────────────────────────────────────────
// // CHANGE CURRENT PASSWORD
// // POST /api/v1/users/change-password
// // Logged in user apna password change karta hai (settings page)
// // ─────────────────────────────────────────
// const changeCurrentPassword = asyncHandler(async (req, res) => {

//   const { oldPassword, newPassword, confirmPassword } = req.body

//   if (!oldPassword || !newPassword || !confirmPassword) {
//     throw new ApiError(400, "All fields are required")
//   }

//   if (newPassword !== confirmPassword) {
//     throw new ApiError(400, "New password and confirm password do not match")
//   }

//   if (newPassword.length < 6) {
//     throw new ApiError(400, "Password must be at least 6 characters")
//   }

//   // password select:false hai — explicitly lao
//   const user = await User.findById(req.user?._id).select("+password")

//   const isPasswordCorrect = await user.isPasswordCorrect(oldPassword)

//   if (!isPasswordCorrect) {
//     throw new ApiError(401, "Old password is incorrect")
//   }

//   user.password = newPassword       // pre("save") hook hash kar dega
//   await user.save({ validateBeforeSave: false })

//   return res
//     .status(200)
//     .json(new ApiResponse(200, {}, "Password changed successfully"))
// })

// // ─────────────────────────────────────────
// // FORGOT PASSWORD
// // POST /api/v1/users/forgot-password
// //
// // FLOW:
// // 1. user email enter karta hai
// // 2. random token generate karo → hash karke DB mein save karo
// // 3. plain token email mein link banake bhejo
// // 4. user link click karta hai → reset-password page khulta hai
// // ─────────────────────────────────────────
// const forgotPassword = asyncHandler(async (req, res) => {

//   const { email } = req.body

//   if (!email) {
//     throw new ApiError(400, "Email is required")
//   }

//   const user = await User.findOne({ email })

//   // SECURITY: agar user na mile bhi toh success bolo
//   // taaki attacker pata na laga sake konse emails registered hain
//   if (!user) {
//     return res
//       .status(200)
//       .json(new ApiResponse(200, {}, "If this email exists, a reset link has been sent"))
//   }

//   // random token banao
//   const resetToken = crypto.randomBytes(32).toString("hex")

//   // DB mein hashed version save karo (security — plain token kabhi DB mein nahi)
//   const hashedToken = crypto.createHash("sha256").update(resetToken).digest("hex")

//   user.resetPasswordToken  = hashedToken
//   user.resetPasswordExpiry = Date.now() + 15 * 60 * 1000   // 15 minutes
//   await user.save({ validateBeforeSave: false })

//   // plain token (resetToken) frontend link mein jata hai — DB mein nahi
//   const resetURL = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`

//   await sendEmail({
//     to: user.email,
//     subject: "Reset your password",
//     html: `
//       <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto;">
//         <h2>Reset your password</h2>
//         <p>Hi ${user.username},</p>
//         <p>Click the button below to reset your password. This link expires in 15 minutes.</p>
//         <a href="${resetURL}" style="display:inline-block;padding:12px 24px;background:#534AB7;color:white;border-radius:6px;text-decoration:none;font-weight:bold;">
//           Reset Password
//         </a>
//         <p style="color:#666;margin-top:16px;">If you did not request this, ignore this email.</p>
//       </div>
//     `,
//   })

//   return res
//     .status(200)
//     .json(new ApiResponse(200, {}, "Password reset link sent to your email"))
// })

// // ─────────────────────────────────────────
// // RESET PASSWORD
// // POST /api/v1/users/reset-password/:token
// //
// // User reset link se aata hai with token in URL
// // naya password + confirm password submit karta hai
// // ─────────────────────────────────────────
// const resetPassword = asyncHandler(async (req, res) => {

//   const { token } = req.params
//   const { password, confirmPassword } = req.body

//   if (!password || !confirmPassword) {
//     throw new ApiError(400, "Both password fields are required")
//   }

//   if (password !== confirmPassword) {
//     throw new ApiError(400, "Passwords do not match")
//   }

//   if (password.length < 6) {
//     throw new ApiError(400, "Password must be at least 6 characters")
//   }

//   // URL ka plain token hash karo, DB se compare karo
//   const hashedToken = crypto.createHash("sha256").update(token).digest("hex")

//   const user = await User.findOne({
//     resetPasswordToken:  hashedToken,
//     resetPasswordExpiry: { $gt: Date.now() },  // expiry check — abhi tak valid hai?
//   })

//   if (!user) {
//     throw new ApiError(400, "Reset link is invalid or has expired")
//   }

//   user.password = password           // pre("save") hash kar dega
//   user.resetPasswordToken  = null
//   user.resetPasswordExpiry = null
//   await user.save({ validateBeforeSave: false })

//   return res
//     .status(200)
//     .json(new ApiResponse(200, {}, "Password reset successful. You can now log in"))
// })//https://chatgpt.com/share/6a42a87e-8004-83ee-b46b-7c2a7d6b5cdc

// // ─────────────────────────────────────────
// // GOOGLE AUTH
// // POST /api/v1/users/google
// //
// // Frontend se "code" aata hai (Google redirect se mila)
// // hum exchange karte hain code → user info (email, name, photo)
// // existing user → login | naya user → register
// // ─────────────────────────────────────────
// const googleAuth = asyncHandler(async (req, res) => {

//   const { code } = req.body

//   if (!code) {
//     throw new ApiError(400, "Google auth code is required")
//   }

//   // code ko exchange karo Google ke tokens ke liye
//   const { tokens } = await oauth2Client.getToken(code)
//   oauth2Client.setCredentials(tokens)

//   // ab user ki profile info lo
//   const oauth2 = google.oauth2({ version: "v2", auth: oauth2Client })
//   const { data } = await oauth2.userinfo.get()

//   const { email, name, picture, id: googleId } = data

//   let user = await User.findOne({ email })

//   if (user) {
//     // existing user — agar googleId nahi tha toh link kar do
//     if (!user.googleId) {
//       user.googleId = googleId
//       await user.save({ validateBeforeSave: false })
//     }
//   } else {
//     // naya user — username auto generate karo
//     const baseUsername = name.replace(/\s+/g, "").toLowerCase()
//     const randomSuffix  = Math.floor(1000 + Math.random() * 9000)

//     user = await User.create({
//       fullName: name,
//       username: `${baseUsername}${randomSuffix}`,
//       email,
//       googleId,
//       avatar: picture,
//       password: crypto.randomBytes(16).toString("hex"), // random password — kabhi use nahi hoga
//     })
//   }

//   const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id)

//   const loggedInUser = await User.findById(user._id).select("-password -refreshToken")

//   return res
//     .status(200)
//     .cookie("accessToken",  accessToken,  cookieOptions)
//     .cookie("refreshToken", refreshToken, cookieOptions)
//     .json(
//       new ApiResponse(
//         200,
//         { user: loggedInUser, accessToken, refreshToken },
//         "Google login successful"
//       )
//     )
// })

// // ─────────────────────────────────────────
// // GET CURRENT USER
// // GET /api/v1/users/me
// // verifyJWT middleware ne req.user already daal diya hai
// // ─────────────────────────────────────────
// const getCurrentUser = asyncHandler(async (req, res) => {
//   return res
//     .status(200)
//     .json(new ApiResponse(200, req.user, "Current user fetched successfully"))
// })

// export {
//   registerUser,
//   loginUser,
//   logoutUser,
//   refreshAccessToken,
//   changeCurrentPassword,
//   forgotPassword,
//   resetPassword,
//   googleAuth,
//   getCurrentUser,
// }
import jwt from "jsonwebtoken"
import crypto from "crypto"
import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { uploadOnCloudinary } from "../utils/cloudinary.js"
import { sendEmail } from "../utils/sendEmail.js"
import { oauth2Client } from "../utils/googleClient.js"
import { google } from "googleapis"
import { User } from "../models/user.model.js"
 
// FIX: yahan ek adhoora "verifyJWT" function tha jo galti se paste ho gaya tha
// (ye already auth.middleware.js mein sahi tarike se hai) — hata diya
// kyunki ye incomplete tha (token milne pe next() hi nahi call karta tha)
// aur is file se export bhi nahi ho raha tha — sirf confusing dead code tha
 
// ─────────────────────────────────────────
// generateAccessAndRefreshTokens
// ─────────────────────────────────────────
const generateAccessAndRefreshTokens = async (userId) => {
  try {
    const user = await User.findById(userId)
    const accessToken  = user.generateAccessToken()
    const refreshToken = user.generateRefreshToken()
 
    user.refreshToken = refreshToken
    await user.save({ validateBeforeSave: false })
 
    return { accessToken, refreshToken }
  } catch (error) {
    throw new ApiError(500, "Token generation failed")
  }
}
 
// ─────────────────────────────────────────
// COOKIE OPTIONS
//
// FIX (Auto-login bug): pehle koi maxAge nahi tha — isliye ye
// "session cookies" ban jaati thi, jo browser band karte hi delete
// ho jaati hain, chahe JWT ke andar expiry kuch bhi ho.
//
// Ab 2 alag options hain — accessToken 15 min, refreshToken 30 din.
// refreshToken ka maxAge hi tera "auto-login kitne din tak chalega" hai.
// ─────────────────────────────────────────
const isProduction = process.env.NODE_ENV === "production"
 
const accessTokenOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  maxAge: 15 * 60 * 1000,               // 15 minutes
}
 
const refreshTokenOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  maxAge: 30 * 24 * 60 * 60 * 1000,     // 30 days — auto-login window
}
 
// ─────────────────────────────────────────
// REGISTER
// ─────────────────────────────────────────
const registerUser = asyncHandler(async (req, res) => {
 
  const { username, email, password, fullName } = req.body
 
  if ([fullName, email, password, username].some((field) => !field || field.trim() === "")) {
    throw new ApiError(400, "All fields are required")
  }
 
  if (password.length < 6) {
    throw new ApiError(400, "Password must be at least 6 characters")
  }
 
  const existedUser = await User.findOne({
    $or: [{ email }, { username: username.toLowerCase() }],
  })
 
  if (existedUser) {
    throw new ApiError(
      409,
      existedUser.email === email ? "Email already registered" : "Username already taken"
    )
  }
 
  const avatarLocalPath = req.file?.path
 
  let avatarUrl = ""
  if (avatarLocalPath) {
    const avatar = await uploadOnCloudinary(avatarLocalPath)
    if (!avatar) {
      throw new ApiError(500, "Avatar upload failed")
    }
    avatarUrl = avatar.url
  }
 
  const user = await User.create({
    fullName,
    username: username.toLowerCase(),
    email,
    password,
    avatar: avatarUrl,
  })
 
  const createdUser = await User.findById(user._id).select("-password -refreshToken")
 
  if (!createdUser) {
    throw new ApiError(500, "User creation failed")
  }
 
  return res
    .status(201)
    .json(new ApiResponse(201, createdUser, "Account created successfully"))
})
 
// ─────────────────────────────────────────
// LOGIN
// ─────────────────────────────────────────
const loginUser = asyncHandler(async (req, res) => {
 
  const { email, password } = req.body
 
  if (!email || !password) {
    throw new ApiError(400, "Email and password are required")
  }
 
  const user = await User.findOne({ email }).select("+password")
 
  if (!user) {
    throw new ApiError(404, "User not found")
  }
 
  if (!user.password) {
    throw new ApiError(401, "This account uses Google login. Please continue with Google")
  }
 
  const isPasswordCorrect = await user.isPasswordCorrect(password)
 
  if (!isPasswordCorrect) {
    throw new ApiError(401, "Invalid email or password")
  }
 
  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id)
 
  const loggedInUser = await User.findById(user._id).select("-password -refreshToken")
 
  return res
    .status(200)
    .cookie("accessToken",  accessToken,  accessTokenOptions)   // FIX: alag options
    .cookie("refreshToken", refreshToken, refreshTokenOptions)  // FIX: alag options
    .json(
      new ApiResponse(
        200,
        { user: loggedInUser, accessToken, refreshToken },
        "Login successful"
      )
    )
})
 
// ─────────────────────────────────────────
// LOGOUT
// ─────────────────────────────────────────
const logoutUser = asyncHandler(async (req, res) => {
 
  await User.findByIdAndUpdate(
    req.user._id,
    { $set: { refreshToken: null } },
    { new: true }
  )
 
  return res
    .status(200)
    .clearCookie("accessToken",  accessTokenOptions)
    .clearCookie("refreshToken", refreshTokenOptions)
    .json(new ApiResponse(200, {}, "Logged out successfully"))
})
 
// ─────────────────────────────────────────
// REFRESH ACCESS TOKEN
// ─────────────────────────────────────────
const refreshAccessToken = asyncHandler(async (req, res) => {
 
  const incomingRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken
 
  if (!incomingRefreshToken) {
    throw new ApiError(401, "Refresh token is required")
  }
 
  let decodedToken
  try {
    decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET)
  } catch (error) {
    throw new ApiError(401, "Invalid or expired refresh token")
  }
 
  const user = await User.findById(decodedToken?._id)
 
  if (!user) {
    throw new ApiError(404, "User not found")
  }
 
  if (user.refreshToken !== incomingRefreshToken) {
    throw new ApiError(401, "Refresh token is expired or already used")
  }
 
  const { accessToken, refreshToken: newRefreshToken } =
    await generateAccessAndRefreshTokens(user._id)
 
  return res
    .status(200)
    .cookie("accessToken",  accessToken,     accessTokenOptions)   // FIX
    .cookie("refreshToken", newRefreshToken, refreshTokenOptions)  // FIX
    .json(
      new ApiResponse(
        200,
        { accessToken, refreshToken: newRefreshToken },
        "Access token refreshed successfully"
      )
    )
})
 
// ─────────────────────────────────────────
// CHANGE CURRENT PASSWORD
// ─────────────────────────────────────────
const changeCurrentPassword = asyncHandler(async (req, res) => {
 
  const { oldPassword, newPassword, confirmPassword } = req.body
 
  if (!oldPassword || !newPassword || !confirmPassword) {
    throw new ApiError(400, "All fields are required")
  }
 
  if (newPassword !== confirmPassword) {
    throw new ApiError(400, "New password and confirm password do not match")
  }
 
  if (newPassword.length < 6) {
    throw new ApiError(400, "Password must be at least 6 characters")
  }
 
  const user = await User.findById(req.user?._id).select("+password")
 
  const isPasswordCorrect = await user.isPasswordCorrect(oldPassword)
 
  if (!isPasswordCorrect) {
    throw new ApiError(401, "Old password is incorrect")
  }
 
  user.password = newPassword
  await user.save({ validateBeforeSave: false })
 
  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password changed successfully"))
})
 
// ─────────────────────────────────────────
// FORGOT PASSWORD
// ─────────────────────────────────────────
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body

  if (!email) {
    throw new ApiError(400, "Email is required")
  }

  const user = await User.findOne({ email })

  if (!user) {
    return res
      .status(200)
      .json(new ApiResponse(200, {}, "If this email exists, a reset link has been sent"))
  }

  const resetToken = crypto.randomBytes(32).toString("hex")
  const hashedToken = crypto.createHash("sha256").update(resetToken).digest("hex")

  user.resetPasswordToken  = hashedToken
  user.resetPasswordExpiry = Date.now() + 15 * 60 * 1000
  await user.save({ validateBeforeSave: false })

  const resetURL = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`

  try {
    await sendEmail({
      to: user.email,
      subject: "Reset your password",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
          <h2 style="color: #4F46E5;">Reset your password</h2>
          <p>Hi ${user.username},</p>
          <p>Click the button below to reset your password. This link expires in 15 minutes.</p>
          <a href="${resetURL}" style="display:inline-block;padding:12px 24px;background:#4F46E5;color:white;border-radius:6px;text-decoration:none;font-weight:bold;">
            Reset Password
          </a>
          <p style="color:#666;margin-top:16px;font-size:12px;">If you did not request this, you can safely ignore this email.</p>
        </div>
      `,
    })
  } catch (emailError) {
    console.error("[forgotPassword] Email sending failed:", emailError.message)
    // Clear reset token if email sending fails so user isn't stuck with dangling token
    user.resetPasswordToken = null
    user.resetPasswordExpiry = null
    await user.save({ validateBeforeSave: false })

    throw new ApiError(
      500,
      "Email delivery failed. Please ensure EMAIL_USER and EMAIL_PASS are configured in backend/.env"
    )
  }

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password reset link sent to your email"))
})
 
// ─────────────────────────────────────────
// RESET PASSWORD
// ─────────────────────────────────────────
const resetPassword = asyncHandler(async (req, res) => {
 
  const { token } = req.params
  const { password, confirmPassword } = req.body
 
  if (!password || !confirmPassword) {
    throw new ApiError(400, "Both password fields are required")
  }
 
  if (password !== confirmPassword) {
    throw new ApiError(400, "Passwords do not match")
  }
 
  if (password.length < 6) {
    throw new ApiError(400, "Password must be at least 6 characters")
  }
 
  const hashedToken = crypto.createHash("sha256").update(token).digest("hex")
 
  const user = await User.findOne({
    resetPasswordToken:  hashedToken,
    resetPasswordExpiry: { $gt: Date.now() },
  })
 
  if (!user) {
    throw new ApiError(400, "Reset link is invalid or has expired")
  }
 
  user.password = password
  user.resetPasswordToken  = null
  user.resetPasswordExpiry = null
  await user.save({ validateBeforeSave: false })
 
  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password reset successful. You can now log in"))
})
 
// ─────────────────────────────────────────
// GOOGLE AUTH
// ─────────────────────────────────────────
const googleAuth = asyncHandler(async (req, res) => {
 
  const { code } = req.body
 
  if (!code) {
    throw new ApiError(400, "Google auth code is required")
  }
 
  const { tokens } = await oauth2Client.getToken(code)
  oauth2Client.setCredentials(tokens)
 
  const oauth2 = google.oauth2({ version: "v2", auth: oauth2Client })
  const { data } = await oauth2.userinfo.get()
 
  const { email, name, picture, id: googleId } = data
 
  let user = await User.findOne({ email })
 
  if (user) {
    if (!user.googleId) {
      user.googleId = googleId
      await user.save({ validateBeforeSave: false })
    }
  } else {
    const baseUsername = name.replace(/\s+/g, "").toLowerCase()
    const randomSuffix  = Math.floor(1000 + Math.random() * 9000)
 
    user = await User.create({
      fullName: name,
      username: `${baseUsername}${randomSuffix}`,
      email,
      googleId,
      avatar: picture,
      password: crypto.randomBytes(16).toString("hex"),
    })
  }
 
  const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id)
 
  const loggedInUser = await User.findById(user._id).select("-password -refreshToken")
 
  return res
    .status(200)
    .cookie("accessToken",  accessToken,  accessTokenOptions)   // FIX
    .cookie("refreshToken", refreshToken, refreshTokenOptions)  // FIX
    .json(
      new ApiResponse(
        200,
        { user: loggedInUser, accessToken, refreshToken },
        "Google login successful"
      )
    )
})
 
// ─────────────────────────────────────────
// GET CURRENT USER
// ─────────────────────────────────────────
const getCurrentUser = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, req.user, "Current user fetched successfully"))
})
 
export {
  registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  changeCurrentPassword,
  forgotPassword,
  resetPassword,
  googleAuth,
  getCurrentUser,
}