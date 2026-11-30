import mongoose, { Schema } from "mongoose"

// ─────────────────────────────────────────
// Follow Model
//
// CONFUSING NAMES — EK BAAR SAMJHO:
//
// Rahul → Harsh ko follow karta hai
//
// follower  = Rahul  (jo follow KAR RAHA hai)
// following = Harsh  (jisko follow KAR RAHE HAIN)
//
// EK FOLLOW DOCUMENT:
// {
//   follower:  "U2"  ← Rahul ka _id
//   following: "U1"  ← Harsh ka _id
// }
//
// "Harsh ke kitne followers hain?"
// → Follow.countDocuments({ following: Harsh._id })
//
// "Rahul kitno ko follow karta hai?"
// → Follow.countDocuments({ follower: Rahul._id })
// ─────────────────────────────────────────

const followSchema = new Schema(
  {
    follower: {
      type: Schema.Types.ObjectId,
      ref: "User",         // jo follow kar raha hai
      required: true,
    },
    following: {
      type: Schema.Types.ObjectId,
      ref: "User",         // jisko follow kar rahe hain
      required: true,
    },
  },
  { timestamps: true }
)

// ek user dusre ko sirf ek baar follow kar sake
followSchema.index({ follower: 1, following: 1 }, { unique: true })

export const Follow = mongoose.model("Follow", followSchema)
