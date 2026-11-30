import mongoose, { Schema } from "mongoose"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

const userSchema = new Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,         // index:true → search fast hogi username se
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    avatar: {
      type: String,        // cloudinary URL
      default: "",
    },
    bio: {
      type: String,
      default: "",
      maxlength: 200,
    },
    googleId: {
      type: String,
      default: null,       // null = normal user, value = google user
    },

    // follow system
    // jab Rahul, Harsh ko follow karta hai:
    // Harsh.followers = [Rahul._id]
    // Rahul.following = [Harsh._id]
    followers: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    following: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    password: {
      type: String,
      required: [true, "Password is required"],
      select: false,       // select:false → password kabhi bhi query mein nahi aayega
    },
    refreshToken: {
      type: String,
      default: null,       // null = logged out, value = logged in
    },

    // forgot password fields
    resetPasswordToken: {
      type: String,
      default: null,
    },
    resetPasswordExpiry: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
)

// ─────────────────────────────────────────
// pre("save") hook — password hash karo save se pehle
// sirf tab jab password change hua ho
// ─────────────────────────────────────────
userSchema.pre("save", async function () {
  // agar password modify nahi hua → kuch mat karo
  if (!this.isModified("password")) return

  // password change hua hai → hash karo
  this.password = await bcrypt.hash(this.password, 10)
})

// password check karo — login ke time
userSchema.methods.isPasswordCorrect = async function (password) {
  return await bcrypt.compare(password, this.password)
}

// access token generate karo — short lived (15 min)
userSchema.methods.generateAccessToken = function () {
  return jwt.sign(
    {
      _id: this._id,
      username: this.username,
      email: this.email,
      fullName: this.fullName,
    },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRY }
  )
}

// refresh token generate karo — long lived (30 days)
// sirf _id rakho — minimum info
userSchema.methods.generateRefreshToken = function () {
  return jwt.sign(
    { _id: this._id },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRY }
  )
}

export const User = mongoose.model("User", userSchema)
