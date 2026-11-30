import mongoose, { Schema } from "mongoose"

// ─────────────────────────────────────────
// Save Model — Polymorphic (same pattern as comment.model.js + like.model.js)
// ─────────────────────────────────────────

const saveSchema = new Schema(
  {
    savedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    onModel: {
      type: String,
      required: true,
      enum: ["Post", "Video"],
    },
    saveableId: {
      type: Schema.Types.ObjectId,
      required: true,
      refPath: "onModel",
    },
  },
  { timestamps: true }
)

// ek user ek cheez ko sirf ek baar save kar sake
saveSchema.index({ savedBy: 1, saveableId: 1, onModel: 1 }, { unique: true })

export const Save = mongoose.model("Save", saveSchema)
