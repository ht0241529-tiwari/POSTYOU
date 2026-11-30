import mongoose from "mongoose"
import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { Notification } from "../models/notification.model.js"

// ─────────────────────────────────────────
// GET NOTIFICATIONS
// GET /api/v1/notifications?page=1&limit=20
//
// CHANGED: populate("post")/populate("video") → populate("notifiableId")
// refPath se Mongoose khud decide karega Post se populate kare ya Video se
// ─────────────────────────────────────────
const getNotifications = asyncHandler(async (req, res) => {

  const page  = parseInt(req.query.page)  || 1
  const limit = parseInt(req.query.limit) || 20
  const skip  = (page - 1) * limit

  const notifications = await Notification.find({ recipient: req.user._id })
    .populate("sender", "username fullName avatar")
    .populate("notifiableId")   // refPath se khud Post ya Video se populate ho jayega
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)

  const totalNotifications = await Notification.countDocuments({ recipient: req.user._id })

  const unreadCount = await Notification.countDocuments({
    recipient: req.user._id,
    isRead: false,
  })

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        notifications,
        unreadCount,
        currentPage: page,
        totalPages: Math.ceil(totalNotifications / limit),
        totalNotifications,
      },
      "Notifications fetched successfully"
    )
  )
})

const markAsRead = asyncHandler(async (req, res) => {

  const { notificationId } = req.params

  if (!mongoose.Types.ObjectId.isValid(notificationId)) {
    throw new ApiError(400, "Invalid notification ID")
  }

  const notification = await Notification.findOne({
    _id: notificationId,
    recipient: req.user._id,
  })

  if (!notification) {
    throw new ApiError(404, "Notification not found")
  }

  notification.isRead = true
  await notification.save()

  return res
    .status(200)
    .json(new ApiResponse(200, notification, "Notification marked as read"))
})

const markAllAsRead = asyncHandler(async (req, res) => {

  await Notification.updateMany(
    { recipient: req.user._id, isRead: false },
    { $set: { isRead: true } }
  )

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "All notifications marked as read"))
})

const deleteNotification = asyncHandler(async (req, res) => {

  const { notificationId } = req.params

  if (!mongoose.Types.ObjectId.isValid(notificationId)) {
    throw new ApiError(400, "Invalid notification ID")
  }

  const notification = await Notification.findOne({
    _id: notificationId,
    recipient: req.user._id,
  })

  if (!notification) {
    throw new ApiError(404, "Notification not found")
  }

  await Notification.findByIdAndDelete(notificationId)

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Notification deleted successfully"))
})

export {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
}
