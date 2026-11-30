import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { Post } from "../models/post.model.js"
import { Video } from "../models/video.model.js"
import { User } from "../models/user.model.js"

// ─────────────────────────────────────────
// SEARCH POSTS
// GET /api/v1/search/posts?q=react&page=1&limit=10
//
// title, content, ya tags mein match karo
// $regex → partial match, "i" → case-insensitive
// ─────────────────────────────────────────
const searchPosts = asyncHandler(async (req, res) => {

  const { q } = req.query
  const page  = parseInt(req.query.page)  || 1
  const limit = parseInt(req.query.limit) || 10
  const skip  = (page - 1) * limit

  if (!q?.trim()) {
    throw new ApiError(400, "Search query is required")
  }

  const filter = {
    isPrivate: false,
    isPublished: true,
    $or: [
      { title: { $regex: q, $options: "i" } },
      { content: { $regex: q, $options: "i" } },
      { tags: { $regex: q, $options: "i" } },
    ],
  }

  const posts = await Post.find(filter)
    .populate("owner", "username fullName avatar")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)

  const totalResults = await Post.countDocuments(filter)

  return res.status(200).json(
    new ApiResponse(
      200,
      { posts, currentPage: page, totalPages: Math.ceil(totalResults / limit), totalResults },
      "Search results fetched successfully"
    )
  )
})

// ─────────────────────────────────────────
// SEARCH VIDEOS
// GET /api/v1/search/videos?q=mongodb&page=1&limit=10
// ─────────────────────────────────────────
const searchVideos = asyncHandler(async (req, res) => {

  const { q } = req.query
  const page  = parseInt(req.query.page)  || 1
  const limit = parseInt(req.query.limit) || 10
  const skip  = (page - 1) * limit

  if (!q?.trim()) {
    throw new ApiError(400, "Search query is required")
  }

  const filter = {
    isPrivate: false,
    isPublished: true,
    $or: [
      { title: { $regex: q, $options: "i" } },
      { description: { $regex: q, $options: "i" } },
      { tags: { $regex: q, $options: "i" } },
    ],
  }

  const videos = await Video.find(filter)
    .populate("owner", "username fullName avatar")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)

  const totalResults = await Video.countDocuments(filter)

  return res.status(200).json(
    new ApiResponse(
      200,
      { videos, currentPage: page, totalPages: Math.ceil(totalResults / limit), totalResults },
      "Search results fetched successfully"
    )
  )
})

// ─────────────────────────────────────────
// GLOBAL SEARCH (posts + videos + users together)
// GET /api/v1/search?q=harsh
//
// Search bar pe ek hi query se sab kuch dhundo
// Frontend tabs mein dikha sakta hai: Posts | Videos | Users
// ─────────────────────────────────────────
const globalSearch = asyncHandler(async (req, res) => {

  const { q } = req.query

  if (!q?.trim()) {
    throw new ApiError(400, "Search query is required")
  }

  // teeno queries parallel chalao — Promise.all se fast hoga
  const [posts, videos, users] = await Promise.all([

    Post.find({
      isPrivate: false,
      isPublished: true,
      $or: [
        { title: { $regex: q, $options: "i" } },
        { tags: { $regex: q, $options: "i" } },
      ],
    })
      .populate("owner", "username fullName avatar")
      .limit(5),

    Video.find({
      isPrivate: false,
      isPublished: true,
      $or: [
        { title: { $regex: q, $options: "i" } },
        { tags: { $regex: q, $options: "i" } },
      ],
    })
      .populate("owner", "username fullName avatar")
      .limit(5),

    User.find({
      $or: [
        { username: { $regex: q, $options: "i" } },
        { fullName: { $regex: q, $options: "i" } },
      ],
    })
      .select("username fullName avatar")
      .limit(5),
  ])

  return res
    .status(200)
    .json(new ApiResponse(200, { posts, videos, users }, "Search results fetched successfully"))
})

export {
  searchPosts,
  searchVideos,
  globalSearch,
}
