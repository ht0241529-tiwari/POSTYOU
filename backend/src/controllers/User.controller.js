import mongoose from "mongoose"
import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { uploadOnCloudinary, deleteFromCloudinary } from "../utils/cloudinary.js"
import { User } from "../models/user.model.js"
import { Follow } from "../models/follow.model.js"
import { Post } from "../models/post.model.js"
import { Video } from "../models/video.model.js"

// ─────────────────────────────────────────
// UPDATE ACCOUNT DETAILS
// PATCH /api/v1/users/update-account
// fullName, bio update karne ke liye (email change nahi karne dete — security)
// ─────────────────────────────────────────
const updateAccountDetails = asyncHandler(async (req, res) => {

  const { fullName, bio } = req.body

  if (!fullName) {
    throw new ApiError(400, "Full name is required")
  }

  const user = await User.findByIdAndUpdate(
    req.user?._id,
    {
      $set: {
        fullName,
        bio: bio || "",
      },
    },
    { new: true }              // updated document return karo, purana nahi
  ).select("-password -refreshToken")

  return res
    .status(200)
    .json(new ApiResponse(200, user, "Account details updated successfully"))
})

// ─────────────────────────────────────────
// UPDATE AVATAR
// PATCH /api/v1/users/avatar
// multer.middleware se single file aata hai → req.file
// ─────────────────────────────────────────
const updateUserAvatar = asyncHandler(async (req, res) => {

  const avatarLocalPath = req.file?.path

  if (!avatarLocalPath) {
    throw new ApiError(400, "Avatar file is required")
  }

  const avatar = await uploadOnCloudinary(avatarLocalPath)

  if (!avatar?.url) {
    throw new ApiError(500, "Error while uploading avatar")
  }

  // purana avatar fetch karo delete karne ke liye
  const currentUser = await User.findById(req.user?._id)

  const user = await User.findByIdAndUpdate(
    req.user?._id,
    { $set: { avatar: avatar.url } },
    { new: true }
  ).select("-password -refreshToken")

  // purana avatar cloudinary se delete karo (agar tha)
  // public_id URL se extract karna padta hai — yahan simple version
  if (currentUser?.avatar) {
    const oldPublicId = currentUser.avatar.split("/").pop().split(".")[0]
    await deleteFromCloudinary(oldPublicId, "image")
  }

  return res
    .status(200)
    .json(new ApiResponse(200, user, "Avatar updated successfully"))
})

// ─────────────────────────────────────────
// GET USER PROFILE
// GET /api/v1/users/profile/:username
//
// Kisi bhi user ka profile page — public route
// Aggregation se followers/following/posts count nikalte hain
//
// AGGREGATION SAMJHO:
// $lookup → dusre collection se related data jodo (JOIN jaisa SQL mein)
// $size   → array ki length (count) nikalo
// $cond   → if-else jaisa — true/false return karta hai
// ─────────────────────────────────────────
const getUserProfile = asyncHandler(async (req, res) => {

  const { username } = req.params

  if (!username?.trim()) {
    throw new ApiError(400, "Username is required")
  }

  const profile = await User.aggregate([

    // step 1: username se user dhundo
    {
      $match: { username: username.toLowerCase() },
    },

    // step 2: kitne logo ne ISKO follow kiya — followers
    // follow.model mein "following: <iska id>" wale documents count karo
    {
      $lookup: {
        from: "follows",            // mongoose collection name lowercase + plural ho jata hai
        localField: "_id",
        foreignField: "following",
        as: "followersList",
      },
    },

    // step 3: ye kis kis ko follow karta hai — following
    // follow.model mein "follower: <iska id>" wale documents count karo
    {
      $lookup: {
        from: "follows",
        localField: "_id",
        foreignField: "follower",
        as: "followingList",
      },
    },

    // step 4: counts nikalo aur check karo current user ne isko follow kiya hai ya nahi
    {
      $addFields: {
        followersCount:  { $size: "$followersList" },
        followingCount:  { $size: "$followingList" },

        // current logged-in user ne is profile ko follow kiya hai kya?
        // req.user._id followersList ke kisi document ke "follower" field mein hai kya
        isFollowing: {
          $cond: {
            if: {
              $in: [
                req.user?._id ? new mongoose.Types.ObjectId(req.user._id) : null,
                "$followersList.follower",
              ],
            },
            then: true,
            else: false,
          },
        },
      },
    },

    // step 5: sirf zaroori fields bhejo — password/refreshToken nahi
    {
      $project: {
        fullName: 1,
        username: 1,
        email: 1,
        avatar: 1,
        bio: 1,
        followersCount: 1,
        followingCount: 1,
        isFollowing: 1,
        createdAt: 1,
      },
    },
  ])

  if (!profile?.length) {
    throw new ApiError(404, "User not found")
  }

  // posts count alag se nikal lo (post.model se)
  const postsCount = await Post.countDocuments({
    owner: profile[0]._id,
    isPrivate: false,          // sirf public posts count honge profile pe
  })

  const videosCount = await Video.countDocuments({
    owner: profile[0]._id,
    isPrivate: false,
  })

  return res.status(200).json(
    new ApiResponse(
      200,
      { ...profile[0], postsCount, videosCount },
      "User profile fetched successfully"
    )
  )
})

// ─────────────────────────────────────────
// GET SUGGESTED USERS
// GET /api/v1/users/suggested
//
// "People to follow" sidebar ke liye
// Logic: jo log already follow nahi karte unhe dikhao
// ─────────────────────────────────────────
const getSuggestedUsers = asyncHandler(async (req, res) => {

  const currentUserId = req.user._id

  // current user kisko follow karta hai — unki id nikal lo
  const follows = await Follow.find({ follower: currentUserId }).select("following")
  const followingIds = follows.map((f) => f.following)

  // exclude list: jisko already follow karta hai + khud
  const excludeIds = [...followingIds, currentUserId]

  const suggestedUsers = await User.find({
    _id: { $nin: excludeIds },     // $nin = "not in this array"
  })
    .select("username fullName avatar bio")
    .limit(8)

  return res
    .status(200)
    .json(new ApiResponse(200, suggestedUsers, "Suggested users fetched successfully"))
})

// ─────────────────────────────────────────
// SEARCH USERS
// GET /api/v1/users/search?q=harsh
//
// Username ya fullName se search karo
// ─────────────────────────────────────────
const searchUsers = asyncHandler(async (req, res) => {

  const { q } = req.query

  if (!q?.trim()) {
    throw new ApiError(400, "Search query is required")
  }

  // $regex → partial match (jaise SQL ka LIKE '%q%')
  // $options: "i" → case-insensitive (Harsh = harsh = HARSH)
  const users = await User.find({
    $or: [
      { username: { $regex: q, $options: "i" } },
      { fullName: { $regex: q, $options: "i" } },
    ],
  })
    .select("username fullName avatar bio")
    .limit(20)

  return res
    .status(200)
    .json(new ApiResponse(200, users, "Search results fetched successfully"))
})

// ─────────────────────────────────────────
// GET MY STATS (Dashboard)
// GET /api/v1/users/stats
//
// Logged in user ke apne stats — posts, likes, followers etc
// ─────────────────────────────────────────
const getMyStats = asyncHandler(async (req, res) => {

  const userId = req.user._id

  const [postsCount, videosCount, followersCount, followingCount] = await Promise.all([
    Post.countDocuments({ owner: userId }),
    Video.countDocuments({ owner: userId }),
    Follow.countDocuments({ following: userId }),  // kitne log isko follow karte hain
    Follow.countDocuments({ follower: userId }),   // ye kitno ko follow karta hai
  ])

  // total likes — saare posts ka likesCount add karo
  const postsLikesAgg = await Post.aggregate([
    { $match: { owner: userId } },
    { $group: { _id: null, total: { $sum: "$likesCount" } } },
  ])

  const videosLikesAgg = await Video.aggregate([
    { $match: { owner: userId } },
    { $group: { _id: null, total: { $sum: "$likesCount" } } },
  ])

  const totalLikes =
    (postsLikesAgg[0]?.total || 0) + (videosLikesAgg[0]?.total || 0)

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        postsCount,
        videosCount,
        followersCount,
        followingCount,
        totalLikes,
      },
      "Stats fetched successfully"
    )
  )
})

// ─────────────────────────────────────────
// DELETE ACCOUNT
// DELETE /api/v1/users/delete-account
// ─────────────────────────────────────────
const deleteAccount = asyncHandler(async (req, res) => {

  const userId = req.user._id

  // related data clean up — basic version
  // production mein ye sab Promise.all se ek sath karte hain
  await Post.deleteMany({ owner: userId })
  await Video.deleteMany({ owner: userId })
  await Follow.deleteMany({ $or: [{ follower: userId }, { following: userId }] })

  await User.findByIdAndDelete(userId)

  return res
    .status(200)
    .clearCookie("accessToken")
    .clearCookie("refreshToken")
    .json(new ApiResponse(200, {}, "Account deleted successfully"))
})

export {
  updateAccountDetails,
  updateUserAvatar,
  getUserProfile,
  getSuggestedUsers,
  searchUsers,
  getMyStats,
  deleteAccount,
}
