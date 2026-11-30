import mongoose, { Schema } from "mongoose"

// ─────────────────────────────────────────
// Like Model — Polymorphic (same pattern as comment.model.js)
//
// EK LIKE DOCUMENT KA EXAMPLE:
// {
//   likedBy: "U2",          ← Rahul ka _id
//   onModel: "Post",        ← kis type ko like kiya
//   likeableId: "P1",       ← us cheez ka _id
// }
//
// onModel "Post" ya "Video" ya future mein "Short" bhi ho sakta hai
// refPath: "onModel" → Mongoose ko batata hai dynamically konse
// collection se populate karna hai (Post ya Video — onModel ki value pe depend karta hai)
// ─────────────────────────────────────────

const likeSchema = new Schema(
  {
    likedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    onModel: {
      type: String,
      required: true,
      enum: ["Post", "Video"],
    },
    likeableId: {
      type: Schema.Types.ObjectId,
      required: true,
      refPath: "onModel",
    },
  },
  { timestamps: true }
)

// ek user ek cheez ko sirf ek baar like kar sake — compound unique index
likeSchema.index({ likedBy: 1, likeableId: 1, onModel: 1 }, { unique: true })

export const Like = mongoose.model("Like", likeSchema)
