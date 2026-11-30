import mongoose, { Schema } from "mongoose"

// ─────────────────────────────────────────
// Comment Model
//
// EK COMMENT DOCUMENT KA EXAMPLE:
// {
//   _id: "C1",
//   content: "nice video bro!",
//   commentedBy: "U3",   ← Ankit ka _id
//   post: null,
//   video: "V1"          ← jis video pe comment kiya
// }
// ─────────────────────────────────────────

const commentSchema = new Schema(
  {
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    commentedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",         // kisne comment kiya
      required: true,
    },

    // post ya video — dono mein se ek hoga
    post: {
      type: Schema.Types.ObjectId,
      ref: "Post",
      default: null,
    },
    video: {
      type: Schema.Types.ObjectId,
      ref: "Video",
      default: null,
    },
  },
  { timestamps: true }
)

export const Comment = mongoose.model("Comment", commentSchema)
