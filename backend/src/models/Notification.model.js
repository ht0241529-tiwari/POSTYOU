import mongoose, { Schema } from "mongoose"

// ─────────────────────────────────────────
// Notification Model — Polymorphic (matches comment/like/save pattern)
//
// type:"follow" ke case mein onModel/notifiableId null rahenge
// ─────────────────────────────────────────

const notificationSchema = new Schema(
  {
    recipient: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    sender: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: ["like", "comment", "follow"],
      required: true,
    },

    // follow ke case mein dono null
    onModel: {
      type: String,
      enum: ["Post", "Video"],
      default: null,
    },
    notifiableId: {
      type: Schema.Types.ObjectId,
      refPath: "onModel",
      default: null,
    },

    isRead: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
)

export const Notification = mongoose.model("Notification", notificationSchema)
