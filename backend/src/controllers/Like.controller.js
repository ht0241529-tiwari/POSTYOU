import mongoose from "mongoose"
import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { Like } from "../models/like.model.js"
import { Post } from "../models/post.model.js"
import { Video } from "../models/video.model.js"
import { sendNotification } from "../utils/notification.util.js"

// helper — onModel ke hisab se sahi mongoose model return karo
const getModelByType = (onModel) => {
  if (onModel === "Post")  return Post
  if (onModel === "Video") return Video
  return null
}

// ─────────────────────────────────────────
// TOGGLE LIKE (Post or Video — unified)
// POST /api/v1/likes
// body: { targetId, targetType }   ← targetType = "Post" | "Video"
//
// CHANGED: ab single route hai, comment.routes.js jaisa pattern
// pehle alag /post/:postId aur /video/:videoId tha
// ─────────────────────────────────────────
const toggleLike = asyncHandler(async (req, res) => {

  const { targetId, targetType } = req.body

  if (!targetId || !targetType) {
    throw new ApiError(400, "targetId and targetType are required")
  }

  if (!["Post", "Video"].includes(targetType)) {
    throw new ApiError(400, "targetType must be Post or Video")
  }

  if (!mongoose.Types.ObjectId.isValid(targetId)) {
    throw new ApiError(400, "Invalid target ID")
  }

  const Model = getModelByType(targetType)
  const target = await Model.findById(targetId)

  if (!target) {
    throw new ApiError(404, `${targetType} not found`)
  }

  const existingLike = await Like.findOne({
    likedBy: req.user._id,
    likeableId: targetId,
    onModel: targetType,
  })

  if (existingLike) {
    // unlike
    await Like.findByIdAndDelete(existingLike._id)
    await Model.findByIdAndUpdate(targetId, { $inc: { likesCount: -1 } })

    return res
      .status(200)
      .json(new ApiResponse(200, { isLiked: false }, `${targetType} unliked`))
  }

  // like
  await Like.create({
    likedBy: req.user._id,
    likeableId: targetId,
    onModel: targetType,
  })
  await Model.findByIdAndUpdate(targetId, { $inc: { likesCount: 1 } })

  // notification — owner field dono models mein same naam hai
  await sendNotification(req, {
    recipient: target.owner,
    sender: req.user._id,
    type: "like",
    onModel: targetType,
    notifiableId: targetId,
  })

  return res
    .status(200)
    .json(new ApiResponse(200, { isLiked: true }, `${targetType} liked`))
})

// ─────────────────────────────────────────
// GET LIKED ITEMS (Posts or Videos)
// GET /api/v1/likes?targetType=Post&page=1&limit=10
// ─────────────────────────────────────────
const getLikedItems = asyncHandler(async (req, res) => {

  const { targetType } = req.query
  const page  = parseInt(req.query.page)  || 1
  const limit = parseInt(req.query.limit) || 10
  const skip  = (page - 1) * limit

  if (!targetType || !["Post", "Video"].includes(targetType)) {
    throw new ApiError(400, "targetType query param must be Post or Video")
  }

  const likes = await Like.find({
    likedBy: req.user._id,
    onModel: targetType,
  })
    .populate({
      path: "likeableId",
      populate: { path: "owner", select: "username fullName avatar" },
    })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)

  const totalLikes = await Like.countDocuments({
    likedBy: req.user._id,
    onModel: targetType,
  })

  // likeableId field ke andar actual Post/Video object hai — usko flatten kar do
  const likedItems = likes.map((like) => like.likeableId).filter(Boolean)

  return res.status(200).json(
    new ApiResponse(
      200,
      { items: likedItems, currentPage: page, totalPages: Math.ceil(totalLikes / limit), totalLikes },
      "Liked items fetched successfully"
    )
  )
})

// ─────────────────────────────────────────
// CHECK IS LIKED — frontend pe heart icon filled/unfilled dikhane ke liye
// GET /api/v1/likes/status?targetId=...&targetType=Post
// ─────────────────────────────────────────
const checkIsLiked = asyncHandler(async (req, res) => {

  const { targetId, targetType } = req.query

  if (!targetId || !targetType) {
    throw new ApiError(400, "targetId and targetType are required")
  }

  const isLiked = !!(await Like.findOne({
    likedBy: req.user._id,
    likeableId: targetId,
    onModel: targetType,
  }))

  return res
    .status(200)
    .json(new ApiResponse(200, { isLiked }, "Like status fetched"))
})

export {
  toggleLike,
  getLikedItems,
  checkIsLiked,
}
