import mongoose, { Schema } from "mongoose"

const postSchema = new Schema(
  {
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",         // kis user ne post banaya
      required: true,
      index: true,         // profile page pe fast query ke liye
    },
    title: {
      type: String,
      required: true,
      trim: true,
      index: true,         // search fast hogi
    },
    content: {
      type: String,        // rich text HTML — TinyMCE/Quill se aata hai
      default: "",
    },
    featuredImage: {
      type: String,        // cloudinary URL
      default: "",
    },
    slug: {
      type: String,        // URL friendly title — "my-first-post"
      unique: true,
      lowercase: true,
      trim: true,
    },

    // post ka type kya hai
    type: {
      type: String,
      enum: ["text", "image", "video"],
      default: "text",
    },

    // isPrivate:
    // false → global feed mein dikhega (sabko)
    // true  → sirf owner ko dikhega (private room)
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

    // counts yahan bhi rakhte hain fast queries ke liye
    // actual data like.model / comment.model mein hoga
    likesCount:    { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
    savesCount:    { type: Number, default: 0 },

    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
)

export const Post = mongoose.model("Post", postSchema)
