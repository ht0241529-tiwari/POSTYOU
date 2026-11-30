import multer from "multer"
import path from "path"
import { ApiError } from "../utils/ApiError.js"

// ─────────────────────────────────────────
// Multer kya karta hai?
// File ko directly cloudinary pe nahi bhej sakte
// Pehle server pe temporarily save karta hai
// Phir controller cloudinary pe upload karta hai
// Phir temp file delete ho jaati hai
//
// FLOW:
// User file select karta hai
//   → multer temp folder mein save karta hai
//   → controller ko localFilePath milta hai
//   → uploadOnCloudinary(localFilePath) call karo
//   → cloudinary URL milta hai → DB mein save karo
//   → temp file delete ho jaati hai (cloudinary util mein)
// ─────────────────────────────────────────

// Storage config — file kahan aur kis naam se save ho
const storage = multer.diskStorage({

  // temp folder — yahan temporarily save hogi file
  destination: function (req, file, cb) {
    cb(null, "./public/temp")
    // NOTE: make sure this folder exists
    // project root mein public/temp folder banao
  },

  // file ka naam — original naam rakho
  // taaki pata chale kya upload hua
  filename: function (req, file, cb) {
    // originalname mein spaces ho sakte hain
    // isliye unique naam banate hain
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9)
    cb(null, uniqueSuffix + path.extname(file.originalname))
    // e.g. → 1234567890-123456789.jpg
  },
})

// ─────────────────────────────────────────
// File filter — sirf allowed types accept karo
// ─────────────────────────────────────────
const fileFilter = (req, file, cb) => {

  // allowed image types
  const allowedImageTypes = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/gif",
  ]

  // allowed video types
  const allowedVideoTypes = [
    "video/mp4",
    "video/webm",
    "video/ogg",
    "video/quicktime",  // .mov files
  ]

  const allowedTypes = [...allowedImageTypes, ...allowedVideoTypes]

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true)   // accept karo
  } else {
    cb(
      new ApiError(400, "Invalid file type. Only images and videos are allowed"),
      false            // reject karo
    )
  }
}

// ─────────────────────────────────────────
// Size limits
// ─────────────────────────────────────────
const limits = {
  fileSize: 100 * 1024 * 1024,  // 100MB max
  // image ke liye alag limit lagana chahte ho toh
  // alag upload instance banao (neeche dekho)
}

// main upload instance
const upload = multer({
  storage,
  fileFilter,
  limits,
})

// ─────────────────────────────────────────
// Ready made upload configs
// Routes mein directly use karo
//
// SINGLE FILE (avatar update):
// router.patch("/avatar", verifyJWT, uploadSingle("avatar"), updateAvatar)
//
// VIDEO + THUMBNAIL:
// router.post("/", verifyJWT, uploadVideoWithThumbnail, createVideo)
//
// POST IMAGE:
// router.post("/", verifyJWT, uploadPostImage, createPost)
// ─────────────────────────────────────────

// single file — field name pass karo
const uploadSingle = (fieldName) => upload.single(fieldName)

// video upload — video file + thumbnail dono
const uploadVideoWithThumbnail = upload.fields([
  { name: "videoFile",  maxCount: 1 },
  { name: "thumbnail",  maxCount: 1 },
])

// post image upload — single image
const uploadPostImage = upload.single("featuredImage")

// multiple images (future use)
const uploadMultiple = (fieldName, maxCount = 5) =>
  upload.array(fieldName, maxCount)

export {
  upload,
  uploadSingle,
  uploadVideoWithThumbnail,
  uploadPostImage,
  uploadMultiple,
}
