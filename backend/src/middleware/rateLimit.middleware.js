import rateLimit from "express-rate-limit"
import { ApiError } from "../utils/ApiError.js"

// ─────────────────────────────────────────
// Rate Limiting kya hai?
//
// Bina rate limiting ke:
// Hacker → 1000 login attempts in 1 second → brute force
// Bot    → 10000 API requests → server crash
//
// Rate limiting ke saath:
// 5 login attempts in 15 min → block → safe ✅
// 100 API requests in 15 min → block → safe ✅
// ─────────────────────────────────────────

// ─────────────────────────────────────────
// 1. loginLimiter
// Login route pe lagao
// 5 galat attempts ke baad 15 min ke liye block
//
// ROUTE mein use:
// router.post("/login", loginLimiter, login)
// ─────────────────────────────────────────

const loginLimiter = rateLimit({
  windowMs:         15 * 60 * 1000,  // 15 minutes window
  max:              5,                // max 5 requests per window
  standardHeaders:  true,             // RateLimit headers response mein bhejo
  legacyHeaders:    false,

  // custom error response
  handler: (req, res) => {
    res.status(429).json({
      statusCode: 429,
      message:    "Too many login attempts. Please try again after 15 minutes.",
      success:    false,
      errors:     [],
      data:       null,
    })
  },
})

// ─────────────────────────────────────────
// 2. registerLimiter
// Register route pe lagao
// Ek IP se zyada accounts banana band karo
//
// ROUTE mein use:
// router.post("/register", registerLimiter, register)
// ─────────────────────────────────────────

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,  // 1 hour window
  max:      10,               // max 10 accounts per hour per IP

  handler: (req, res) => {
    res.status(429).json({
      statusCode: 429,
      message:    "Too many accounts created. Please try again after an hour.",
      success:    false,
      errors:     [],
      data:       null,
    })
  },
})

// ─────────────────────────────────────────
// 3. forgotPasswordLimiter
// Forgot password pe lagao
// Email spam band karo
//
// ROUTE mein use:
// router.post("/forgot-password", forgotPasswordLimiter, forgotPassword)
// ─────────────────────────────────────────

const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max:      3,                // sirf 3 reset emails per 15 min

  handler: (req, res) => {
    res.status(429).json({
      statusCode: 429,
      message:    "Too many password reset attempts. Please try again after 15 minutes.",
      success:    false,
      errors:     [],
      data:       null,
    })
  },
})

// ─────────────────────────────────────────
// 4. apiLimiter
// Saare API routes pe globally lagao
// General abuse rokta hai
//
// app.js mein use:
// app.use("/api", apiLimiter)
// ─────────────────────────────────────────

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max:      100,              // max 100 requests per 15 min per IP

  handler: (req, res) => {
    res.status(429).json({
      statusCode: 429,
      message:    "Too many requests. Please slow down.",
      success:    false,
      errors:     [],
      data:       null,
    })
  },
})

// ─────────────────────────────────────────
// 5. uploadLimiter
// Upload routes pe lagao
// Bandwidth abuse rokta hai
//
// ROUTE mein use:
// router.post("/", verifyJWT, uploadLimiter, uploadVideoWithThumbnail, createVideo)
// ─────────────────────────────────────────

const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,  // 1 hour
  max:      20,               // max 20 uploads per hour

  handler: (req, res) => {
    res.status(429).json({
      statusCode: 429,
      message:    "Upload limit reached. Please try again after an hour.",
      success:    false,
      errors:     [],
      data:       null,
    })
  },
})

export {
  loginLimiter,
  registerLimiter,
  forgotPasswordLimiter,
  apiLimiter,
  uploadLimiter,
}
