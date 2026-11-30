// import { useState, useRef } from "react"
// import { useNavigate, useLocation } from "react-router-dom"
// import Navbar from "../components/Navbar.jsx"
// import Input from "../components/ui/Input.jsx"
// import Button from "../components/ui/Button.jsx"
// import { uploadVideoApi } from "../api/video.api.js"

// const UploadVideo = () => {
//   const navigate = useNavigate()
//   const location = useLocation()
//   const defaultPrivate = location.state?.defaultPrivate || false
//   const fileInputRef = useRef(null)

//   const [title, setTitle]             = useState("")
//   const [description, setDescription] = useState("")
//   const [tags, setTags]               = useState("")
//   const [isPrivate, setIsPrivate]     = useState(defaultPrivate)
//   const [videoFile, setVideoFile]     = useState(null)
//   const [thumbnailFile, setThumbnailFile] = useState(null)
//   const [submitting, setSubmitting]   = useState(false)
//   const [error, setError]             = useState("")

//   const handleDrop = (e) => {
//     e.preventDefault()
//     const file = e.dataTransfer.files[0]
//     if (file) setVideoFile(file)
//   }

//   const handleSubmit = async (e) => {
//     e.preventDefault()
//     if (!title.trim()) return setError("Title is required")
//     if (!videoFile) return setError("Video file is required")
//     if (!thumbnailFile) return setError("Thumbnail is required")

//     setSubmitting(true)
//     setError("")
//     try {
//       const formData = new FormData()
//       formData.append("title", title)
//       formData.append("description", description)
//       formData.append("tags", tags)
//       formData.append("isPrivate", isPrivate)
//       formData.append("videoFile", videoFile)
//       formData.append("thumbnail", thumbnailFile)

//       const res = await uploadVideoApi(formData)
//       navigate(`/videos/${res.data.data._id}`)
//     } catch (err) {
//       setError(err.response?.data?.message || "Failed to upload video")
//     } finally {
//       setSubmitting(false)
//     }
//   }

//   return (
//     <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
//       <Navbar />

//       <div className="max-w-2xl mx-auto px-4 py-6">
//         <h1 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
//           Upload a video
//         </h1>
//         <p className="text-sm text-gray-400 mb-5">
//           Share tutorials, vlogs, or any video content
//         </p>

//         {error && (
//           <div className="mb-4 p-2.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
//             {error}
//           </div>
//         )}

//         <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 flex flex-col gap-4">

//           {/* Drag and drop zone */}
//           <div
//             onDrop={handleDrop}
//             onDragOver={(e) => e.preventDefault()}
//             onClick={() => fileInputRef.current.click()}
//             className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-8 text-center cursor-pointer hover:border-indigo-400 transition-colors"
//           >
//             <svg className="w-10 h-10 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
//             </svg>
//             {videoFile ? (
//               <p className="text-sm text-gray-700 dark:text-gray-300 font-medium">{videoFile.name}</p>
//             ) : (
//               <>
//                 <p className="text-sm text-gray-500">Drag and drop video here, or click to browse</p>
//                 <p className="text-xs text-gray-400 mt-1">MP4, MOV, WEBM up to 100MB</p>
//               </>
//             )}
//             <input
//               ref={fileInputRef}
//               type="file"
//               accept="video/*"
//               onChange={(e) => setVideoFile(e.target.files[0])}
//               className="hidden"
//             />
//           </div>

//           <Input
//             label="Title"
//             placeholder="Video title"
//             value={title}
//             onChange={(e) => setTitle(e.target.value)}
//           />

//           <div>
//             <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">
//               Description
//             </label>
//             <textarea
//               value={description}
//               onChange={(e) => setDescription(e.target.value)}
//               placeholder="Describe your video..."
//               rows={3}
//               className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
//             />
//           </div>

//           <div>
//             <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">
//               Thumbnail
//             </label>
//             <input
//               type="file"
//               accept="image/*"
//               onChange={(e) => setThumbnailFile(e.target.files[0])}
//               className="w-full text-xs text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-gray-100 dark:file:bg-gray-800 file:text-gray-700 dark:file:text-gray-300 file:text-xs"
//             />
//           </div>

//           <Input
//             label="Tags"
//             placeholder="tutorial, coding"
//             value={tags}
//             onChange={(e) => setTags(e.target.value)}
//           />

//           <label className="flex items-center gap-2 cursor-pointer">
//             <input
//               type="checkbox"
//               checked={isPrivate}
//               onChange={(e) => setIsPrivate(e.target.checked)}
//               className="w-4 h-4 rounded"
//             />
//             <span className="text-sm text-gray-600 dark:text-gray-300 flex items-center gap-1">
//               <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 11c0 .552-.448 1-1 1s-1-.448-1-1 .448-1 1-1 1 .448 1 1zm0 0v3m-9 4h18a2 2 0 002-2v-7a2 2 0 00-2-2H3a2 2 0 00-2 2v7a2 2 0 002 2z" />
//               </svg>
//               Add to private room
//             </span>
//           </label>

//           <Button type="submit" loading={submitting} className="w-full">
//             Upload video
//           </Button>
//         </form>
//       </div>
//     </div>
//   )
// }

// export default UploadVideo
import { useState, useRef } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import Navbar from "../components/Navbar.jsx"
import Input from "../components/ui/Input.jsx"
import Button from "../components/ui/Button.jsx"
import { uploadVideoApi } from "../api/video.api.js"

const UploadVideo = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const defaultPrivate = location.state?.defaultPrivate || false
  const fileInputRef = useRef(null)

  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [tags, setTags] = useState("")
  const [isPrivate, setIsPrivate] = useState(defaultPrivate)
  const [videoFile, setVideoFile] = useState(null)
  const [thumbnailFile, setThumbnailFile] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  const validateVideoFile = (file) => {
    if (!file) return "Video file is required"
    if (!file.type.startsWith("video/")) return "Please select a valid video file"
    return ""
  }

  const validateImageFile = (file) => {
    if (!file) return "Thumbnail is required"
    if (!file.type.startsWith("image/")) return "Please select a valid image file"
    return ""
  }

  const handleDrop = (e) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    const validationError = validateVideoFile(file)
    if (validationError) {
      setError(validationError)
      return
    }
    setError("")
    setVideoFile(file)
  }

  const handleVideoChange = (e) => {
    const file = e.target.files?.[0]
    const validationError = validateVideoFile(file)
    if (validationError) {
      setError(validationError)
      e.target.value = ""
      return
    }
    setError("")
    setVideoFile(file)
  }

  const handleThumbnailChange = (e) => {
    const file = e.target.files?.[0]
    const validationError = validateImageFile(file)
    if (validationError) {
      setError(validationError)
      e.target.value = ""
      return
    }
    setError("")
    setThumbnailFile(file)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const trimmedTitle = title.trim()
    const normalizedTags = tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean)
      .join(",")

    if (!trimmedTitle) return setError("Title is required")

    const videoError = validateVideoFile(videoFile)
    if (videoError) return setError(videoError)

    const thumbnailError = validateImageFile(thumbnailFile)
    if (thumbnailError) return setError(thumbnailError)

    setSubmitting(true)
    setError("")

    try {
      const formData = new FormData()
      formData.append("title", trimmedTitle)
      formData.append("description", description.trim())
      formData.append("tags", normalizedTags)
      formData.append("isPrivate", String(isPrivate))
      formData.append("videoFile", videoFile)
      formData.append("thumbnail", thumbnailFile)

      const res = await uploadVideoApi(formData)
      navigate(`/videos/${res.data.data._id}`)
    } catch (err) {
      setError(err.response?.data?.message || "Failed to upload video")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />

      <div className="max-w-2xl mx-auto px-4 py-6">
        <h1 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
          Upload a video
        </h1>
        <p className="text-sm text-gray-400 mb-5">
          Share tutorials, vlogs, or any video content
        </p>

        {error && (
          <div className="mb-4 p-2.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 flex flex-col gap-4"
        >
          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-8 text-center cursor-pointer hover:border-indigo-400 transition-colors"
          >
            <svg className="w-10 h-10 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            {videoFile ? (
              <p className="text-sm text-gray-700 dark:text-gray-300 font-medium">{videoFile.name}</p>
            ) : (
              <>
                <p className="text-sm text-gray-500">Drag and drop video here, or click to browse</p>
                <p className="text-xs text-gray-400 mt-1">MP4, MOV, WEBM up to 100MB</p>
              </>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*"
              onChange={handleVideoChange}
              className="hidden"
            />
          </div>

          <Input
            label="Title"
            placeholder="Video title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={150}
          />

          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your video..."
              rows={3}
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">
              Thumbnail
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleThumbnailChange}
              className="w-full text-xs text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-gray-100 dark:file:bg-gray-800 file:text-gray-700 dark:file:text-gray-300 file:text-xs"
            />
          </div>

          <Input
            label="Tags"
            placeholder="tutorial, coding"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
          />

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isPrivate}
              onChange={(e) => setIsPrivate(e.target.checked)}
              className="w-4 h-4 rounded"
            />
            <span className="text-sm text-gray-600 dark:text-gray-300 flex items-center gap-1">
              <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 11c0 .552-.448 1-1 1s-1-.448-1-1 .448-1 1-1 1 .448 1 1zm0 0v3m-9 4h18a2 2 0 002-2v-7a2 2 0 00-2-2H3a2 2 0 00-2 2v7a2 2 0 002 2z" />
              </svg>
              Add to private room
            </span>
          </label>

          <Button type="submit" loading={submitting} disabled={submitting} className="w-full">
            Upload video
          </Button>
        </form>
      </div>
    </div>
  )
}

export default UploadVideo