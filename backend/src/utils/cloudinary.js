import { v2 as cloudinary } from "cloudinary"
import fs from "fs"

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})
console.log("Cloudinary Config Check:", {
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET ? "EXISTS" : "MISSING",
})
// ─────────────────────────────────────────
// uploadOnCloudinary
// Local temp file → cloudinary pe upload karo
// Upload ke baad local temp file delete karo
// ─────────────────────────────────────────
const uploadOnCloudinary = async (localFilePath) => {
  try {
    if (!localFilePath) return null

    const response = await cloudinary.uploader.upload(localFilePath, {
      resource_type: "auto",  // image/video/raw sab handle karta hai
    })

    console.log("File uploaded on cloudinary:", response.url)
    fs.unlinkSync(localFilePath)  // temp file delete karo
    return response

  } catch (error) {
    // upload fail hone pe bhi temp file delete karo
     console.log("CLOUDINARY UPLOAD ERROR:", error)
    if (fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath)
    }
    return null
  }
}

// ─────────────────────────────────────────
// deleteFromCloudinary
// Cloudinary se file delete karo publicId se
//
// publicId URL se kaise nikalo:
// URL: https://res.cloudinary.com/cloud/image/upload/v123/abcd1234.jpg
// publicId = "abcd1234"
//
// Code:
// const publicId = url.split("/").pop().split(".")[0]
// await deleteFromCloudinary(publicId, "image")
//
// resourceType:
// "image" → photos, thumbnails, avatars
// "video" → video files
// ─────────────────────────────────────────
const deleteFromCloudinary = async (publicId, resourceType = "image") => {
  try {
    if (!publicId) return null

    const response = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    })

    // response.result === "ok"        → deleted successfully
    // response.result === "not found" → already deleted or wrong publicId
    return response

  } catch (error) {
    return null
  }
}

export { uploadOnCloudinary, deleteFromCloudinary }
