import mongoose from "mongoose"
import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { Comment } from "../models/comment.model.js"
import { Post } from "../models/post.model.js"
import { Video } from "../models/video.model.js"
import { sendNotification } from "../utils/notification.util.js"

// ─────────────────────────────────────────
// ADD COMMENT ON POST
// POST /api/v1/comments/post/:postId
// ─────────────────────────────────────────
const addCommentToPost = asyncHandler(async (req, res) => {

  const { postId } = req.params
  const { content } = req.body

  if (!content || content.trim() === "") {
    throw new ApiError(400, "Comment content is required")
  }

  if (!mongoose.Types.ObjectId.isValid(postId)) {
    throw new ApiError(400, "Invalid post ID")
  }

  const post = await Post.findById(postId)
  if (!post) {
    throw new ApiError(404, "Post not found")
  }

  const comment = await Comment.create({
    content,
    commentedBy: req.user._id,
    post: postId,
  })

  // commentsCount badhao post mein
  await Post.findByIdAndUpdate(postId, { $inc: { commentsCount: 1 } })

  // post owner ko notification
  await sendNotification(req, {
    recipient: post.owner,
    sender: req.user._id,
    type: "comment",
    post: postId,
  })

  // populate karke bhejo — frontend ko commenter ka naam/avatar chahiye
  const populatedComment = await comment.populate("commentedBy", "username fullName avatar")

  return res
    .status(201)
    .json(new ApiResponse(201, populatedComment, "Comment added successfully"))
})

// ─────────────────────────────────────────
// ADD COMMENT ON VIDEO
// POST /api/v1/comments/video/:videoId
// ─────────────────────────────────────────
const addCommentToVideo = asyncHandler(async (req, res) => {

  const { videoId } = req.params
  const { content } = req.body

  if (!content || content.trim() === "") {
    throw new ApiError(400, "Comment content is required")
  }

  if (!mongoose.Types.ObjectId.isValid(videoId)) {
    throw new ApiError(400, "Invalid video ID")
  }

  const video = await Video.findById(videoId)
  if (!video) {
    throw new ApiError(404, "Video not found")
  }

  const comment = await Comment.create({
    content,
    commentedBy: req.user._id,
    video: videoId,
  })

  await Video.findByIdAndUpdate(videoId, { $inc: { commentsCount: 1 } })

  await sendNotification(req, {
    recipient: video.owner,
    sender: req.user._id,
    type: "comment",
    video: videoId,
  })

  const populatedComment = await comment.populate("commentedBy", "username fullName avatar")

  return res
    .status(201)
    .json(new ApiResponse(201, populatedComment, "Comment added successfully"))
})

// ─────────────────────────────────────────
// GET COMMENTS ON POST
// GET /api/v1/comments/post/:postId?page=1&limit=20
// ─────────────────────────────────────────
const getPostComments = asyncHandler(async (req, res) => {

  const { postId } = req.params
  const page  = parseInt(req.query.page)  || 1
  const limit = parseInt(req.query.limit) || 20
  const skip  = (page - 1) * limit

  if (!mongoose.Types.ObjectId.isValid(postId)) {
    throw new ApiError(400, "Invalid post ID")
  }

  const comments = await Comment.find({ post: postId })
    .populate("commentedBy", "username fullName avatar")
    .sort({ createdAt: -1 })   // naye comments pehle
    .skip(skip)
    .limit(limit)

  const totalComments = await Comment.countDocuments({ post: postId })

  return res.status(200).json(
    new ApiResponse(
      200,
      { comments, currentPage: page, totalPages: Math.ceil(totalComments / limit), totalComments },
      "Comments fetched successfully"
    )
  )
})

// ─────────────────────────────────────────
// GET COMMENTS ON VIDEO
// GET /api/v1/comments/video/:videoId?page=1&limit=20
// ─────────────────────────────────────────
const getVideoComments = asyncHandler(async (req, res) => {

  const { videoId } = req.params
  const page  = parseInt(req.query.page)  || 1
  const limit = parseInt(req.query.limit) || 20
  const skip  = (page - 1) * limit

  if (!mongoose.Types.ObjectId.isValid(videoId)) {
    throw new ApiError(400, "Invalid video ID")
  }

  const comments = await Comment.find({ video: videoId })
    .populate("commentedBy", "username fullName avatar")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)

  const totalComments = await Comment.countDocuments({ video: videoId })

  return res.status(200).json(
    new ApiResponse(
      200,
      { comments, currentPage: page, totalPages: Math.ceil(totalComments / limit), totalComments },
      "Comments fetched successfully"
    )
  )
})

// ─────────────────────────────────────────
// DELETE COMMENT
// DELETE /api/v1/comments/:commentId
//
// Sirf comment ka owner delete kar sakta hai
// ─────────────────────────────────────────
const deleteComment = asyncHandler(async (req, res) => {

  const { commentId } = req.params

  if (!mongoose.Types.ObjectId.isValid(commentId)) {
    throw new ApiError(400, "Invalid comment ID")
  }

  const comment = await Comment.findById(commentId)

  if (!comment) {
    throw new ApiError(404, "Comment not found")
  }

  // ownership check
  if (comment.commentedBy.toString() !== req.user._id.toString()) {
    throw new ApiError(403, "You can only delete your own comments")
  }

  // commentsCount kam karo — post ya video jisme tha
  if (comment.post) {
    await Post.findByIdAndUpdate(comment.post, { $inc: { commentsCount: -1 } })
  }
  if (comment.video) {
    await Video.findByIdAndUpdate(comment.video, { $inc: { commentsCount: -1 } })
  }

  await Comment.findByIdAndDelete(commentId)

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Comment deleted successfully"))
})

export {
  addCommentToPost,
  addCommentToVideo,
  getPostComments,
  getVideoComments,
  deleteComment,
}
