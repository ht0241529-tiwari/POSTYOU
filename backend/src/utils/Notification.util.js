import { Notification } from "../models/notification.model.js"

// ─────────────────────────────────────────
// sendNotification — reusable helper
//
// CHANGED: post/video params → onModel + notifiableId (polymorphic)
//
// USE for like/comment:
// await sendNotification(req, {
//   recipient: post.owner,
//   sender: req.user._id,
//   type: "like",
//   onModel: "Post",
//   notifiableId: post._id,
// })
//
// USE for follow (no onModel/notifiableId needed):
// await sendNotification(req, {
//   recipient: targetUser._id,
//   sender: req.user._id,
//   type: "follow",
// })
// ─────────────────────────────────────────
const sendNotification = async (req, { recipient, sender, type, onModel = null, notifiableId = null }) => {

  // user khud ko notification na bheje
  if (recipient.toString() === sender.toString()) {
    return null
  }

  const notification = await Notification.create({
    recipient,
    sender,
    type,
    onModel,
    notifiableId,
  })

  // socket se real time emit karo
  const io = req.app.get("io")
  if (io) {
    const populated = await notification.populate("sender", "username fullName avatar")
    io.to(recipient.toString()).emit("notification", populated)
  }

  return notification
}

export { sendNotification }
