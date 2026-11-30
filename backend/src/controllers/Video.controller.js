import mongoose from "mongoose"
import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { uploadOnCloudinary, deleteFromCloudinary } from "../utils/cloudinary.js"
import { Video } from "../models/video.model.js"
import { Follow } from "../models/follow.model.js"
import { Like } from "../models/like.model.js"
import { Comment } from "../models/comment.model.js"
import { Save } from "../models/save.model.js"

// ─────────────────────────────────────────
// UPLOAD VIDEO
// POST /api/v1/videos
//
// multer.middleware ka uploadVideoWithThumbnail use hota hai
// isse req.files (plural — array nahi, object hota hai) milta hai:
// req.files.videoFile  → [{ path, ... }]
// req.files.thumbnail  → [{ path, ... }]
// ─────────────────────────────────────────
const uploadVideo = asyncHandler(async (req, res) => {

  const { title, description, isPrivate, tags } = req.body

  if (!title || title.trim() === "") {
    throw new ApiError(400, "Title is required")
  }

  const videoLocalPath     = req.files?.videoFile?.[0]?.path
  const thumbnailLocalPath = req.files?.thumbnail?.[0]?.path

  if (!videoLocalPath) {
    throw new ApiError(400, "Video file is required")
  }
  if (!thumbnailLocalPath) {
    throw new ApiError(400, "Thumbnail is required")
  }

  // dono files cloudinary pe upload karo
  const uploadedVideo     = await uploadOnCloudinary(videoLocalPath)
  const uploadedThumbnail = await uploadOnCloudinary(thumbnailLocalPath)

  if (!uploadedVideo) {
    throw new ApiError(500, "Video upload failed")
  }
  if (!uploadedThumbnail) {
    throw new ApiError(500, "Thumbnail upload failed")
  }

  let tagsArray = []
  if (tags) {
    tagsArray = Array.isArray(tags)
      ? tags
      : tags.split(",").map((tag) => tag.trim().toLowerCase()).filter(Boolean)
  }

  const video = await Video.create({
    owner: req.user._id,
    title,
    description: description || "",
    videoFile: uploadedVideo.url,
    thumbnail: uploadedThumbnail.url,
    duration: uploadedVideo.duration || 0,   // cloudinary response se milta hai videos ke liye
    isPrivate: isPrivate === "true" || isPrivate === true,
    tags: tagsArray,
  })

  return res
    .status(201)
    .json(new ApiResponse(201, video, "Video uploaded successfully"))
})

// ─────────────────────────────────────────
// GET GLOBAL VIDEOS FEED
// GET /api/v1/videos/global?page=1&limit=10
// ─────────────────────────────────────────
const getGlobalVideos = asyncHandler(async (req, res) => {

  const page  = parseInt(req.query.page)  || 1
  const limit = parseInt(req.query.limit) || 10
  const skip  = (page - 1) * limit

  const videos = await Video.find({ isPrivate: false, isPublished: true })
    .populate("owner", "username fullName avatar")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)

  const totalVideos = await Video.countDocuments({ isPrivate: false, isPublished: true })

  return res.status(200).json(
    new ApiResponse(
      200,
      { videos, currentPage: page, totalPages: Math.ceil(totalVideos / limit), totalVideos },
      "Videos fetched successfully"
    )
  )
})

// ─────────────────────────────────────────
// GET FOLLOWING VIDEOS FEED
// GET /api/v1/videos/feed?page=1&limit=10
// ─────────────────────────────────────────
const getFollowingVideos = asyncHandler(async (req, res) => {

  const page  = parseInt(req.query.page)  || 1
  const limit = parseInt(req.query.limit) || 10
  const skip  = (page - 1) * limit

  const follows = await Follow.find({ follower: req.user._id }).select("following")
  const followingIds = follows.map((f) => f.following)

  if (followingIds.length === 0) {
    return res.status(200).json(
      new ApiResponse(200, { videos: [], currentPage: page, totalPages: 0, totalVideos: 0 },
        "Your feed is empty. Follow some creators to see their videos here")
    )
  }

  const videos = await Video.find({
    owner: { $in: followingIds },
    isPrivate: false,
    isPublished: true,
  })
    .populate("owner", "username fullName avatar")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)

  const totalVideos = await Video.countDocuments({
    owner: { $in: followingIds },
    isPrivate: false,
    isPublished: true,
  })

  return res.status(200).json(
    new ApiResponse(
      200,
      { videos, currentPage: page, totalPages: Math.ceil(totalVideos / limit), totalVideos },
      "Following videos fetched successfully"
    )
  )
})

// ─────────────────────────────────────────
// GET PRIVATE VIDEOS (Private Room)
// GET /api/v1/videos/private
// ─────────────────────────────────────────
const getPrivateVideos = asyncHandler(async (req, res) => {

  const videos = await Video.find({
    owner: req.user._id,
    isPrivate: true,
  }).sort({ createdAt: -1 })

  return res
    .status(200)
    .json(new ApiResponse(200, videos, "Private videos fetched successfully"))
})

// ─────────────────────────────────────────
// GET VIDEO BY ID
// GET /api/v1/videos/:videoId
// ─────────────────────────────────────────
const getVideoById = asyncHandler(async (req, res) => {

  const { videoId } = req.params

  if (!mongoose.Types.ObjectId.isValid(videoId)) {
    throw new ApiError(400, "Invalid video ID")
  }

  const video = await Video.findById(videoId)
    .populate("owner", "username fullName avatar")

  if (!video) {
    throw new ApiError(404, "Video not found")
  }

  if (video.isPrivate) {
    if (!req.user || video.owner._id.toString() !== req.user._id.toString()) {
      throw new ApiError(403, "This is a private video")
    }
  }

  // CHANGED: polymorphic Like/Save
  let isLiked = false
  let isSaved = false

  if (req.user) {
    isLiked = !!(await Like.findOne({ likedBy: req.user._id, likeableId: videoId, onModel: "Video" }))
    isSaved = !!(await Save.findOne({ savedBy: req.user._id, saveableId: videoId, onModel: "Video" }))
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { ...video.toObject(), isLiked, isSaved }, "Video fetched successfully"))
})

// ─────────────────────────────────────────
// INCREMENT VIEW COUNT
// PATCH /api/v1/videos/:videoId/view
//
// Har baar video play hone pe call karo (frontend se)
// $inc → field ki value ko atomically +1 karta hai
// ─────────────────────────────────────────
const incrementView = asyncHandler(async (req, res) => {

  const { videoId } = req.params

  if (!mongoose.Types.ObjectId.isValid(videoId)) {
    throw new ApiError(400, "Invalid video ID")
  }

  const video = await Video.findByIdAndUpdate(
    videoId,
    { $inc: { views: 1 } },     // $inc — race condition safe increment
    { new: true }
  ).select("views")

  if (!video) {
    throw new ApiError(404, "Video not found")
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { views: video.views }, "View counted"))
})

// ─────────────────────────────────────────
// GET USER VIDEOS (Profile page)
// GET /api/v1/videos/user/:userId
// ─────────────────────────────────────────
const getUserVideos = asyncHandler(async (req, res) => {

  const { userId } = req.params

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new ApiError(400, "Invalid user ID")
  }

  const videos = await Video.find({
    owner: userId,
    isPrivate: false,
    isPublished: true,
  })
    .populate("owner", "username fullName avatar")
    .sort({ createdAt: -1 })

  return res
    .status(200)
    .json(new ApiResponse(200, videos, "User videos fetched successfully"))
})

// ─────────────────────────────────────────
// UPDATE VIDEO
// PATCH /api/v1/videos/:videoId
//
// isVideoOwner middleware ne verify kar diya — req.video available
// sirf title, description, isPrivate, tags, thumbnail update ho sakte hain
// videoFile khud nahi badal sakte (re-upload karna padega naya video)
// ─────────────────────────────────────────
const updateVideo = asyncHandler(async (req, res) => {

  const { title, description, isPrivate, tags } = req.body

  let tagsArray = req.video.tags
  if (tags) {
    tagsArray = Array.isArray(tags)
      ? tags
      : tags.split(",").map((tag) => tag.trim().toLowerCase()).filter(Boolean)
  }

  // naya thumbnail aaya hai kya
  let thumbnailUrl = req.video.thumbnail
  const thumbnailLocalPath = req.file?.path   // single file upload yahan (uploadSingle("thumbnail"))

  if (thumbnailLocalPath) {
    const uploadedThumbnail = await uploadOnCloudinary(thumbnailLocalPath)
    if (!uploadedThumbnail) {
      throw new ApiError(500, "Thumbnail upload failed")
    }

    // purana thumbnail delete karo
    const oldPublicId = req.video.thumbnail.split("/").pop().split(".")[0]
    await deleteFromCloudinary(oldPublicId, "image")

    thumbnailUrl = uploadedThumbnail.url
  }

  const updatedVideo = await Video.findByIdAndUpdate(
    req.video._id,
    {
      $set: {
        title:       title       || req.video.title,
        description: description !== undefined ? description : req.video.description,
        isPrivate:   isPrivate    !== undefined ? (isPrivate === "true" || isPrivate === true) : req.video.isPrivate,
        tags:        tagsArray,
        thumbnail:   thumbnailUrl,
      },
    },
    { new: true }
  )

  return res
    .status(200)
    .json(new ApiResponse(200, updatedVideo, "Video updated successfully"))
})

// ─────────────────────────────────────────
// DELETE VIDEO
// DELETE /api/v1/videos/:videoId
//
// isVideoOwner middleware ne verify kar diya
// videoFile + thumbnail dono cloudinary se delete karo
// ─────────────────────────────────────────
const deleteVideo = asyncHandler(async (req, res) => {

  // video file cloudinary se delete — resource_type "video"
  const videoPublicId = req.video.videoFile.split("/").pop().split(".")[0]
  await deleteFromCloudinary(videoPublicId, "video")

  // thumbnail cloudinary se delete — resource_type "image"
  const thumbnailPublicId = req.video.thumbnail.split("/").pop().split(".")[0]
  await deleteFromCloudinary(thumbnailPublicId, "image")

  // related data cleanup — CHANGED: polymorphic fields
  await Like.deleteMany({ likeableId: req.video._id, onModel: "Video" })
  await Comment.deleteMany({ commentableId: req.video._id, onModel: "Video" })
  await Save.deleteMany({ saveableId: req.video._id, onModel: "Video" })

  await Video.findByIdAndDelete(req.video._id)

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Video deleted successfully"))
})

export {
  uploadVideo,
  getGlobalVideos,
  getFollowingVideos,
  getPrivateVideos,
  getVideoById,
  incrementView,
  getUserVideos,
  updateVideo,
  deleteVideo,
}
