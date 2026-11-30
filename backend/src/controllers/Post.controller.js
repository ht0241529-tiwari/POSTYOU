import mongoose from "mongoose"
import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { uploadOnCloudinary, deleteFromCloudinary } from "../utils/cloudinary.js"
import { Post } from "../models/post.model.js"
import { Follow } from "../models/follow.model.js"
import { Like } from "../models/like.model.js"
import { Comment } from "../models/comment.model.js"
import { Save } from "../models/save.model.js"

// ─────────────────────────────────────────
// Helper: slug banao title se
// "Hello World!" → "hello-world-4821"
// random number isliye add karte hain taaki
// same title se 2 posts bane toh slug clash na ho
// ─────────────────────────────────────────
const generateSlug = (title) => {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-zA-Z0-9 ]/g, "")   // special characters hatao
    .replace(/\s+/g, "-")            // spaces ko - se replace karo
  const randomSuffix = Math.floor(1000 + Math.random() * 9000)
  return `${base}-${randomSuffix}`
}

// ─────────────────────────────────────────
// CREATE POST
// POST /api/v1/posts
// multer.middleware se req.file aata hai (uploadPostImage)
// ─────────────────────────────────────────
const createPost = asyncHandler(async (req, res) => {

  const { title, content, type, isPrivate, tags } = req.body

  if (!title || title.trim() === "") {
    throw new ApiError(400, "Title is required")
  }

  // tags frontend se comma-separated string aa sakti hai: "tech,coding,react"
  // ya already array bhi aa sakti hai
  let tagsArray = []
  if (tags) {
    tagsArray = Array.isArray(tags)
      ? tags
      : tags.split(",").map((tag) => tag.trim().toLowerCase()).filter(Boolean)
  }

  // featuredImage optional hai
  let featuredImageUrl = ""
  const imageLocalPath = req.file?.path

  if (imageLocalPath) {
    const uploadedImage = await uploadOnCloudinary(imageLocalPath)
    if (!uploadedImage) {
      throw new ApiError(500, "Image upload failed")
    }
    featuredImageUrl = uploadedImage.url
  }

  const post = await Post.create({
    owner: req.user._id,
    title,
    content: content || "",
    featuredImage: featuredImageUrl,
    slug: generateSlug(title),
    type: type || "text",
    isPrivate: isPrivate === "true" || isPrivate === true,  // form-data se string aata hai
    tags: tagsArray,
  })

  return res
    .status(201)
    .json(new ApiResponse(201, post, "Post created successfully"))
})

// ─────────────────────────────────────────
// GET GLOBAL FEED
// GET /api/v1/posts/global?page=1&limit=10
//
// Sabke public posts — Instagram explore jaisa
// No auth needed
// ─────────────────────────────────────────
const getGlobalFeed = asyncHandler(async (req, res) => {

  const page  = parseInt(req.query.page)  || 1
  const limit = parseInt(req.query.limit) || 10
  const skip  = (page - 1) * limit

  const posts = await Post.find({ isPrivate: false, isPublished: true })
    .populate("owner", "username fullName avatar")  // owner ki info bhi chahiye
    .sort({ createdAt: -1 })                          // naye posts pehle
    .skip(skip)
    .limit(limit)

  const totalPosts = await Post.countDocuments({ isPrivate: false, isPublished: true })

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        posts,
        currentPage: page,
        totalPages: Math.ceil(totalPosts / limit),
        totalPosts,
      },
      "Global feed fetched successfully"
    )
  )
})

// ─────────────────────────────────────────
// GET FOLLOWING FEED
// GET /api/v1/posts/feed?page=1&limit=10
//
// Sirf un logo ke posts jinhe tum follow karte ho
// ─────────────────────────────────────────
const getFollowingFeed = asyncHandler(async (req, res) => {

  const page  = parseInt(req.query.page)  || 1
  const limit = parseInt(req.query.limit) || 10
  const skip  = (page - 1) * limit

  // jinko follow karta hai unki ids nikal lo
  const follows = await Follow.find({ follower: req.user._id }).select("following")
  const followingIds = follows.map((f) => f.following)

  // agar kisiko follow nahi karta → empty feed
  if (followingIds.length === 0) {
    return res.status(200).json(
      new ApiResponse(200, { posts: [], currentPage: page, totalPages: 0, totalPosts: 0 },
        "Your feed is empty. Follow some creators to see their posts here")
    )
  }

  const posts = await Post.find({
    owner: { $in: followingIds },   // $in → owner inme se koi bhi ho
    isPrivate: false,
    isPublished: true,
  })
    .populate("owner", "username fullName avatar")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)

  const totalPosts = await Post.countDocuments({
    owner: { $in: followingIds },
    isPrivate: false,
    isPublished: true,
  })

  return res.status(200).json(
    new ApiResponse(
      200,
      { posts, currentPage: page, totalPages: Math.ceil(totalPosts / limit), totalPosts },
      "Following feed fetched successfully"
    )
  )
})

// ─────────────────────────────────────────
// GET PRIVATE POSTS (Private Room)
// GET /api/v1/posts/private
//
// Sirf apne private posts dekhne ke liye
// ─────────────────────────────────────────
const getPrivatePosts = asyncHandler(async (req, res) => {

  const posts = await Post.find({
    owner: req.user._id,
    isPrivate: true,
  }).sort({ createdAt: -1 })

  return res
    .status(200)
    .json(new ApiResponse(200, posts, "Private posts fetched successfully"))
})

// ─────────────────────────────────────────
// GET POST BY ID
// GET /api/v1/posts/:postId
//
// isPrivatePost middleware already check kar chuka hai access
// req.post available hai us middleware se
// ─────────────────────────────────────────
const getPostById = asyncHandler(async (req, res) => {

  const { postId } = req.params

  if (!mongoose.Types.ObjectId.isValid(postId)) {
    throw new ApiError(400, "Invalid post ID")
  }

  const post = await Post.findById(postId)
    .populate("owner", "username fullName avatar")

  if (!post) {
    throw new ApiError(404, "Post not found")
  }

  // private post hai aur user owner nahi hai → access denied
  if (post.isPrivate) {
    if (!req.user || post.owner._id.toString() !== req.user._id.toString()) {
      throw new ApiError(403, "This is a private post")
    }
  }

  // is post pe current user ne like/save kiya hai kya — frontend ko batao
  // CHANGED: Like/Save ab polymorphic hain — post/video field nahi,
  // likeableId/saveableId + onModel use hota hai
  let isLiked = false
  let isSaved = false

  if (req.user) {
    isLiked = !!(await Like.findOne({ likedBy: req.user._id, likeableId: postId, onModel: "Post" }))
    isSaved = !!(await Save.findOne({ savedBy: req.user._id, saveableId: postId, onModel: "Post" }))
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { ...post.toObject(), isLiked, isSaved }, "Post fetched successfully"))
})

// ─────────────────────────────────────────
// GET USER POSTS (Profile page posts grid)
// GET /api/v1/posts/user/:userId
//
// Kisi specific user ke saare PUBLIC posts
// ─────────────────────────────────────────
const getUserPosts = asyncHandler(async (req, res) => {

  const { userId } = req.params

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new ApiError(400, "Invalid user ID")
  }

  const posts = await Post.find({
    owner: userId,
    isPrivate: false,
    isPublished: true,
  })
    .populate("owner", "username fullName avatar")
    .sort({ createdAt: -1 })

  return res
    .status(200)
    .json(new ApiResponse(200, posts, "User posts fetched successfully"))
})

// ─────────────────────────────────────────
// UPDATE POST
// PATCH /api/v1/posts/:postId
//
// isPostOwner middleware ne already verify kar diya hai
// req.post available hai
// ─────────────────────────────────────────
const updatePost = asyncHandler(async (req, res) => {

  const { title, content, isPrivate, tags } = req.body

  let tagsArray = req.post.tags
  if (tags) {
    tagsArray = Array.isArray(tags)
      ? tags
      : tags.split(",").map((tag) => tag.trim().toLowerCase()).filter(Boolean)
  }

  // naya image aaya hai kya
  let featuredImageUrl = req.post.featuredImage
  const imageLocalPath = req.file?.path

  if (imageLocalPath) {
    const uploadedImage = await uploadOnCloudinary(imageLocalPath)
    if (!uploadedImage) {
      throw new ApiError(500, "Image upload failed")
    }

    // purani image cloudinary se delete karo
    if (req.post.featuredImage) {
      const oldPublicId = req.post.featuredImage.split("/").pop().split(".")[0]
      await deleteFromCloudinary(oldPublicId, "image")
    }

    featuredImageUrl = uploadedImage.url
  }

  const updatedPost = await Post.findByIdAndUpdate(
    req.post._id,
    {
      $set: {
        title:         title   || req.post.title,
        content:       content !== undefined ? content : req.post.content,
        isPrivate:     isPrivate !== undefined ? (isPrivate === "true" || isPrivate === true) : req.post.isPrivate,
        tags:          tagsArray,
        featuredImage: featuredImageUrl,
      },
    },
    { new: true }
  )

  return res
    .status(200)
    .json(new ApiResponse(200, updatedPost, "Post updated successfully"))
})

// ─────────────────────────────────────────
// DELETE POST
// DELETE /api/v1/posts/:postId
//
// isPostOwner middleware ne verify kar diya — req.post available
// Related data bhi delete karo — likes, comments, saves
// ─────────────────────────────────────────
const deletePost = asyncHandler(async (req, res) => {

  // cloudinary se image delete karo (agar thi)
  if (req.post.featuredImage) {
    const publicId = req.post.featuredImage.split("/").pop().split(".")[0]
    await deleteFromCloudinary(publicId, "image")
  }

  // related data cleanup — orphan documents na rahein DB mein
  // CHANGED: polymorphic Like/Save/Comment ab likeableId/saveableId/commentableId + onModel use karte hain
  await Like.deleteMany({ likeableId: req.post._id, onModel: "Post" })
  await Comment.deleteMany({ commentableId: req.post._id, onModel: "Post" })
  await Save.deleteMany({ saveableId: req.post._id, onModel: "Post" })

  await Post.findByIdAndDelete(req.post._id)

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Post deleted successfully"))
})

export {
  createPost,
  getGlobalFeed,
  getFollowingFeed,
  getPrivatePosts,
  getPostById,
  getUserPosts,
  updatePost,
  deletePost,
}
