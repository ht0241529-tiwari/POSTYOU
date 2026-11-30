import { Router } from "express"
import {
  uploadVideo,
  getGlobalVideos,
  getFollowingVideos,
  getPrivateVideos,
  getVideoById,
  incrementView,
  getUserVideos,
  updateVideo,
  deleteVideo,
} from "../controllers/video.controller.js"
import { verifyJWT, optionalAuth }  from "../middleware/auth.middleware.js"
import {
  uploadVideoWithThumbnail,
  uploadSingle,
}                                   from "../middleware/multer.middleware.js"
import { isVideoOwner }             from "../middleware/privateRoom.middleware.js"
import { uploadLimiter }            from "../middleware/rateLimit.middleware.js"

const router = Router()

// ─────────────────────────────────────────
// PUBLIC ROUTES — fixed-word routes upar
// ─────────────────────────────────────────
router.get  ("/global",          getGlobalVideos)
router.get  ("/user/:userId",    getUserVideos)
router.patch("/:videoId/view",   incrementView)

// ─────────────────────────────────────────
// PROTECTED ROUTES — fixed-word routes upar (/:videoId se pehle)
// ─────────────────────────────────────────
router.post  ("/",               verifyJWT, uploadLimiter, uploadVideoWithThumbnail, uploadVideo)
router.get   ("/feed",           verifyJWT,                                           getFollowingVideos)
router.get   ("/private/all",    verifyJWT,                                           getPrivateVideos)

router.patch ("/:videoId",       verifyJWT, isVideoOwner, uploadSingle("thumbnail"),  updateVideo)
router.delete("/:videoId",       verifyJWT, isVideoOwner,                             deleteVideo)

// ← SABSE LAST — dynamic route, private post owner khud access kar sake isliye optionalAuth
router.get   ("/:videoId",       optionalAuth,                                        getVideoById)

export default router