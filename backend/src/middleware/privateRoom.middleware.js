import { Post } from "../models/post.model.js"
import { Video } from "../models/video.model.js"
import { ApiError } from "../utils/ApiError.js"
import { asyncHandler } from "../utils/asyncHandler.js"

// ─────────────────────────────────────────
// isPostOwner
// Check karo ki jo user request kar raha hai
// wo is post ka owner hai ya nahi
//
// USE CASE:
// Private room posts → sirf owner dekh sakta hai
// Post edit/delete   → sirf owner kar sakta hai
//
// ROUTE mein use:
// router.get("/private/:postId", verifyJWT, isPostOwner, getPrivatePost)
// router.patch("/:postId",       verifyJWT, isPostOwner, updatePost)
// router.delete("/:postId",      verifyJWT, isPostOwner, deletePost)
// ─────────────────────────────────────────

const isPostOwner = asyncHandler(async (req, res, next) => {

  const { postId } = req.params

  if (!postId) {
    throw new ApiError(400, "Post ID is required")
  }

  const post = await Post.findById(postId)

  if (!post) {
    throw new ApiError(404, "Post not found")
  }

  // post.owner aur req.user._id dono ObjectId hain
  // .toString() kar ke compare karo
  if (post.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "Forbidden - You are not the owner of this post")
  }

  // owner confirmed → post ko req mein daal do
  // controller mein dobara DB call nahi karna padega
  req.post = post
  next()
})

// ─────────────────────────────────────────
// isVideoOwner
// Same logic — video ke liye
//
// ROUTE mein use:
// router.patch("/:videoId",  verifyJWT, isVideoOwner, updateVideo)
// router.delete("/:videoId", verifyJWT, isVideoOwner, deleteVideo)
// ─────────────────────────────────────────

const isVideoOwner = asyncHandler(async (req, res, next) => {

  const { videoId } = req.params

  if (!videoId) {
    throw new ApiError(400, "Video ID is required")
  }

  const video = await Video.findById(videoId)

  if (!video) {
    throw new ApiError(404, "Video not found")
  }

  if (video.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "Forbidden - You are not the owner of this video")
  }

  // video ko req mein daal do
  req.video = video
  next()
})

// ─────────────────────────────────────────
// isPrivatePost
// Check karo ki private post sirf owner hi dekh sake
// Public posts sab dekh sakte hain
//
// ROUTE mein use:
// router.get("/:postId", verifyJWT, isPrivatePost, getPostById)
// ─────────────────────────────────────────

const isPrivatePost = asyncHandler(async (req, res, next) => {

  const { postId } = req.params

  const post = await Post.findById(postId)

  if (!post) {
    throw new ApiError(404, "Post not found")
  }

  // agar post public hai → sab dekh sakte hain
  if (!post.isPrivate) {
    req.post = post
    return next()
  }

  // agar post private hai → sirf owner dekh sakta hai
  // verifyJWT pehle chalna chahiye — req.user available hoga
  if (!req.user) {
    throw new ApiError(401, "Please login to view this post")
  }

  if (post.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "This is a private post")
  }

  req.post = post
  next()
})

export { isPostOwner, isVideoOwner, isPrivatePost }
