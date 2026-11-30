import mongoose from "mongoose"
import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { Save } from "../models/save.model.js"
import { Post } from "../models/post.model.js"
import { Video } from "../models/video.model.js"

const getModelByType = (onModel) => {
  if (onModel === "Post")  return Post
  if (onModel === "Video") return Video
  return null
}

// ─────────────────────────────────────────
// TOGGLE SAVE (Post or Video — unified)
// POST /api/v1/saves
// body: { targetId, targetType }
// ─────────────────────────────────────────
const toggleSave = asyncHandler(async (req, res) => {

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

  const existingSave = await Save.findOne({
    savedBy: req.user._id,
    saveableId: targetId,
    onModel: targetType,
  })

  if (existingSave) {
    await Save.findByIdAndDelete(existingSave._id)
    await Model.findByIdAndUpdate(targetId, { $inc: { savesCount: -1 } })

    return res
      .status(200)
      .json(new ApiResponse(200, { isSaved: false }, `${targetType} removed from saved`))
  }

  await Save.create({
    savedBy: req.user._id,
    saveableId: targetId,
    onModel: targetType,
  })
  await Model.findByIdAndUpdate(targetId, { $inc: { savesCount: 1 } })

  return res
    .status(200)
    .json(new ApiResponse(200, { isSaved: true }, `${targetType} saved successfully`))
})

// ─────────────────────────────────────────
// GET SAVED ITEMS
// GET /api/v1/saves?targetType=Post&page=1&limit=10
// ─────────────────────────────────────────
const getSavedItems = asyncHandler(async (req, res) => {

  const { targetType } = req.query
  const page  = parseInt(req.query.page)  || 1
  const limit = parseInt(req.query.limit) || 10
  const skip  = (page - 1) * limit

  if (!targetType || !["Post", "Video"].includes(targetType)) {
    throw new ApiError(400, "targetType query param must be Post or Video")
  }

  const saves = await Save.find({
    savedBy: req.user._id,
    onModel: targetType,
  })
    .populate({
      path: "saveableId",
      populate: { path: "owner", select: "username fullName avatar" },
    })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)

  const totalSaves = await Save.countDocuments({
    savedBy: req.user._id,
    onModel: targetType,
  })

  const savedItems = saves.map((save) => save.saveableId).filter(Boolean)

  return res.status(200).json(
    new ApiResponse(
      200,
      { items: savedItems, currentPage: page, totalPages: Math.ceil(totalSaves / limit), totalSaves },
      "Saved items fetched successfully"
    )
  )
})

export {
  toggleSave,
  getSavedItems,
}
