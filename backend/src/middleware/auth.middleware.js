// import jwt from "jsonwebtoken"
// import { User } from "../models/user.model.js"
// import { ApiError } from "../utils/ApiError.js"
// import { asyncHandler } from "../utils/asyncHandler.js"

// // ─────────────────────────────────────────
// // verifyJWT
// // Every protected route pe ye middleware lagta hai
// // Token cookie ya header se uthata hai
// // Verify karta hai → user DB se dhundhta hai
// // req.user mein daal deta hai → controller use karta hai
// //
// // FLOW:
// // Request aai
// //   → cookie/header se token uthao
// //   → jwt.verify karo
// //   → DB se user dhundho
// //   → req.user = user
// //   → next() → controller chale
// // ─────────────────────────────────────────

// const verifyJWT = asyncHandler(async (req, res, next) => {

//   // token do jagah se aa sakta hai:
//   // 1. Cookie → browser automatically bhejta hai (web)
//   // 2. Authorization header → mobile apps bhejte hain
//   const token =
//     req.cookies?.accessToken ||
//     req.header("Authorization")?.replace("Bearer ", "")

//   if (!token) {
//     throw new ApiError(401, "Unauthorized - Please login first")
//   }

//   // token verify karo
//   // agar token expired ya invalid → jwt khud error throw karta hai
//   // error.middleware pakad leta hai
//   const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)

//   // decoded token mein _id hai (generateAccessToken mein daala tha)
//   const user = await User.findById(decodedToken?._id).select(
//     "-password -refreshToken"  // sensitive fields mat bhejo
//   )

//   if (!user) {
//     throw new ApiError(401, "Invalid access token - User not found")
//   }

//   // user ko request mein daal do
//   // ab koi bhi controller req.user se user access kar sakta hai
//   req.user = user
//   next()
// })

// export { verifyJWT }
import jwt from "jsonwebtoken"
import { User } from "../models/user.model.js"
import { ApiError } from "../utils/ApiError.js"
import { asyncHandler } from "../utils/asyncHandler.js"

// ─────────────────────────────────────────
// verifyJWT — STRICT auth
// Token nahi hai → 401 error, route block
// ─────────────────────────────────────────
const verifyJWT = asyncHandler(async (req, res, next) => {
  const token =
    req.cookies?.accessToken ||
    req.header("Authorization")?.replace("Bearer ", "")

  if (!token) {
    throw new ApiError(401, "Unauthorized - Please login first")
  }

  const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)

  const user = await User.findById(decodedToken?._id).select(
    "-password -refreshToken"
  )

  if (!user) {
    throw new ApiError(401, "Invalid access token - User not found")
  }

  req.user = user
  next()
})

// ─────────────────────────────────────────
// optionalAuth — LENIENT auth
// Token nahi hai → error nahi, bas aage badho
// Token hai (valid) → req.user set kar deta hai
// ─────────────────────────────────────────
const optionalAuth = async (req, res, next) => {
  try {
    const token =
      req.cookies?.accessToken ||
      req.header("Authorization")?.replace("Bearer ", "")

    if (!token) {
      return next()
    }

    const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)
    const user = await User.findById(decodedToken?._id).select("-password -refreshToken")

    if (user) {
      req.user = user
    }

    next()
  } catch (error) {
    next()
  }
}

export { verifyJWT, optionalAuth }