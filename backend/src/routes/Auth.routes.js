import { Router } from "express"
import {
  registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  changeCurrentPassword,
  forgotPassword,
  resetPassword,
  googleAuth,
  getCurrentUser,
} from "../controllers/auth.controller.js"
import { verifyJWT }              from "../middleware/auth.middleware.js"
import { uploadSingle }           from "../middleware/multer.middleware.js"
import {
  loginLimiter,
  registerLimiter,
  forgotPasswordLimiter,
} from "../middleware/rateLimit.middleware.js"

const router = Router()

// ─────────────────────────────────────────
// PUBLIC ROUTES — no auth needed
// ─────────────────────────────────────────
router.post("/register",             registerLimiter,       uploadSingle("avatar"), registerUser)
router.post("/login",                loginLimiter,          loginUser)
router.post("/refresh-token",                               refreshAccessToken)
router.post("/forgot-password",      forgotPasswordLimiter, forgotPassword)
router.post("/reset-password/:token",                       resetPassword)
router.post("/google",                                      googleAuth)

// ─────────────────────────────────────────
// PROTECTED ROUTES — verifyJWT required
// ─────────────────────────────────────────
router.post("/logout",          verifyJWT, logoutUser)
router.post("/change-password", verifyJWT, changeCurrentPassword)
router.get ("/me",              verifyJWT, getCurrentUser)

export default router
