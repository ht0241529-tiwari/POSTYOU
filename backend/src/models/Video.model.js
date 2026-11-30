import mongoose, { Schema } from "mongoose"

const videoSchema = new Schema(
  {
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",         // kis user ne video upload ki
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      default: "",
    },

    // cloudinary URLs
    videoFile: {
      type: String,        // cloudinary video URL
      required: true,
    },
    thumbnail: {
      type: String,        // cloudinary image URL
      required: true,
    },

    // video specific fields — post model mein ye nahi hota
    duration: {
      type: Number,        // seconds mein — cloudinary response se aata hai
      default: 0,          // e.g. 125.4 = 2 min 5 sec
    },
    views: {
      type: Number,
      default: 0,          // jitni baar video play hui
    },

    // isPrivate:
    // false → global feed mein dikhega
    // true  → sirf owner ka private room
    isPrivate: {
      type: Boolean,
      default: false,
    },

    tags: [
      {
        type: String,
        lowercase: true,
        trim: true,
      },
    ],

    likesCount:    { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
    savesCount:    { type: Number, default: 0 },

    isPublished: {
      type: Boolean,
      default: true,       // false = draft mode
    },
  },
  { timestamps: true }
)

export const Video = mongoose.model("Video", videoSchema)
