import mongoose from "mongoose"
import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { Follow } from "../models/follow.model.js"
import { User } from "../models/user.model.js"
import { sendNotification } from "../utils/notification.util.js"

// ─────────────────────────────────────────
// FOLLOW / UNFOLLOW USER (toggle)
// POST /api/v1/follows/:userId
//
// follower  = req.user._id  (jo follow kar raha hai)
// following = :userId       (jisko follow kar rahe hain)
//
// Agar already follow karta hai → unfollow (delete document)
// Agar nahi karta → follow (create document)
// ─────────────────────────────────────────
const toggleFollow = asyncHandler(async (req, res) => {

  const { userId } = req.params

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new ApiError(400, "Invalid user ID")
  }

  // khud ko follow nahi kar sakte
  if (userId === req.user._id.toString()) {
    throw new ApiError(400, "You cannot follow yourself")
  }

  // user exist karta hai ya nahi check karo
  const targetUser = await User.findById(userId)
  if (!targetUser) {
    throw new ApiError(404, "User not found")
  }

  const existingFollow = await Follow.findOne({
    follower: req.user._id,
    following: userId,
  })

  if (existingFollow) {
    // unfollow
    await Follow.findByIdAndDelete(existingFollow._id)

    return res
      .status(200)
      .json(new ApiResponse(200, { isFollowing: false }, "Unfollowed successfully"))
  }

  // follow
  await Follow.create({
    follower: req.user._id,
    following: userId,
  })

  // notification bhejo jisko follow kiya
  // CHANGED: onModel/notifiableId follow ke case mein default null hi rahenge
  await sendNotification(req, {
    recipient: userId,
    sender: req.user._id,
    type: "follow",
  })

  return res
    .status(200)
    .json(new ApiResponse(200, { isFollowing: true }, "Following successfully"))
})

// ─────────────────────────────────────────
// GET FOLLOWERS LIST
// GET /api/v1/follows/:userId/followers
//
// "Harsh ke followers" — jo log Harsh ko follow karte hain
// follow.model mein following = Harsh._id wale documents
// ─────────────────────────────────────────
const getFollowers = asyncHandler(async (req, res) => {

  const { userId } = req.params

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new ApiError(400, "Invalid user ID")
  }

  const followers = await Follow.find({ following: userId })
    .populate("follower", "username fullName avatar bio")
    .sort({ createdAt: -1 })

  // sirf user details bhejo, Follow document ki wrapping nahi
  const followersList = followers.map((f) => f.follower)

  return res
    .status(200)
    .json(new ApiResponse(200, followersList, "Followers fetched successfully"))
})

// ─────────────────────────────────────────
// GET FOLLOWING LIST
// GET /api/v1/follows/:userId/following
//
// "Harsh kisko follow karta hai"
// follow.model mein follower = Harsh._id wale documents
// ─────────────────────────────────────────
const getFollowing = asyncHandler(async (req, res) => {

  const { userId } = req.params

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new ApiError(400, "Invalid user ID")
  }

  const following = await Follow.find({ follower: userId })
    .populate("following", "username fullName avatar bio")
    .sort({ createdAt: -1 })

  const followingList = following.map((f) => f.following)

  return res
    .status(200)
    .json(new ApiResponse(200, followingList, "Following list fetched successfully"))
})

// ─────────────────────────────────────────
// CHECK IS FOLLOWING
// GET /api/v1/follows/:userId/status
//
// Quick check — current user follows :userId ya nahi
// ─────────────────────────────────────────
const checkIsFollowing = asyncHandler(async (req, res) => {

  const { userId } = req.params

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new ApiError(400, "Invalid user ID")
  }

  const isFollowing = !!(await Follow.findOne({
    follower: req.user._id,
    following: userId,
  }))

  return res
    .status(200)
    .json(new ApiResponse(200, { isFollowing }, "Follow status fetched"))
})

export {
  toggleFollow,
  getFollowers,
  getFollowing,
  checkIsFollowing,
}
