// import { useState } from "react"
// import { useNavigate, useLocation } from "react-router-dom"
// import { Editor } from "@tinymce/tinymce-react"
// import Navbar from "../components/Navbar.jsx"
// import Input from "../components/ui/Input.jsx"
// import Button from "../components/ui/Button.jsx"
// import { createPostApi } from "../api/post.api.js"

// // ─────────────────────────────────────────
// // CreatePost
// // TinyMCE rich text editor — same jaisa project 1 mein use kiya tha
// // FormData backend ko bhejte hain — title, content, image, tags, isPrivate
// // ─────────────────────────────────────────
// const CreatePost = () => {
//   const navigate = useNavigate()
//   const location = useLocation()
//   // PrivateRoom se "Add private" click karke aaye ho toh default checked
//   const defaultPrivate = location.state?.defaultPrivate || false

//   const [title, setTitle]       = useState("")
//   const [content, setContent]   = useState("")
//   const [tags, setTags]         = useState("")
//   const [isPrivate, setIsPrivate] = useState(defaultPrivate)
//   const [imageFile, setImageFile] = useState(null)
//   const [submitting, setSubmitting] = useState(false)
//   const [error, setError]       = useState("")

//   const handleSubmit = async (e) => {
//     e.preventDefault()
//     if (!title.trim()) {
//       setError("Title is required")
//       return
//     }

//     setSubmitting(true)
//     setError("")
//     try {
//       const formData = new FormData()
//       formData.append("title", title)
//       formData.append("content", content)
//       formData.append("tags", tags)
//       formData.append("isPrivate", isPrivate)
//       formData.append("type", imageFile ? "image" : "text")
//       if (imageFile) formData.append("featuredImage", imageFile)

//       const res = await createPostApi(formData)
//       navigate(`/posts/${res.data.data._id}`)
//     } catch (err) {
//       setError(err.response?.data?.message || "Failed to create post")
//     } finally {
//       setSubmitting(false)
//     }
//   }

//   return (
//     <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
//       <Navbar />

//       <div className="max-w-2xl mx-auto px-4 py-6">
//         <h1 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
//           Create a new post
//         </h1>
//         <p className="text-sm text-gray-400 mb-5">
//           Share your knowledge, stories, or insights with the community
//         </p>

//         {error && (
//           <div className="mb-4 p-2.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
//             {error}
//           </div>
//         )}

//         <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 flex flex-col gap-4">

//           <Input
//             label="Title"
//             placeholder="Your post title"
//             value={title}
//             onChange={(e) => setTitle(e.target.value)}
//           />

//           <div>
//             <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">
//               Content
//             </label>
//             <Editor
//               apiKey={import.meta.env.VITE_TINYMCE_API_KEY}
//               value={content}
//               onEditorChange={(newContent) => setContent(newContent)}
//               init={{
//                 height: 280,
//                 menubar: false,
//                 plugins: ["link", "lists", "image", "autolink"],
//                 toolbar: "bold italic | bullist numlist | link image | h1 h2",
//               }}
//             />
//           </div>

//           <div>
//             <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">
//               Featured image (optional)
//             </label>
//             <input
//               type="file"
//               accept="image/*"
//               onChange={(e) => setImageFile(e.target.files[0])}
//               className="w-full text-xs text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-gray-100 dark:file:bg-gray-800 file:text-gray-700 dark:file:text-gray-300 file:text-xs"
//             />
//           </div>

//           <Input
//             label="Tags"
//             placeholder="tech, coding, react"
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
//             Publish post
//           </Button>
//         </form>
//       </div>
//     </div>
//   )
// }

// export default CreatePost
import { useState } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import { Editor } from "@tinymce/tinymce-react"
import Navbar from "../components/Navbar.jsx"
import Input from "../components/ui/Input.jsx"
import Button from "../components/ui/Button.jsx"
import { createPostApi } from "../api/post.api.js"

// ─────────────────────────────────────────
// CreatePost
// TinyMCE rich text editor — same jaisa project 1 mein use kiya tha
// FormData backend ko bhejte hain — title, content, image, tags, isPrivate
// ─────────────────────────────────────────
const CreatePost = () => {
  const navigate = useNavigate()
  const location = useLocation()
  // PrivateRoom se "Add private" click karke aaye ho toh default checked
  const defaultPrivate = location.state?.defaultPrivate || false

  const [title, setTitle]       = useState("")
  const [content, setContent]   = useState("")
  const [tags, setTags]         = useState("")
  const [isPrivate, setIsPrivate] = useState(defaultPrivate)
  const [imageFile, setImageFile] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError]       = useState("")

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title.trim()) {
      setError("Title is required")
      return
    }

    setSubmitting(true)
    setError("")
    try {
      const formData = new FormData()
      formData.append("title", title)
      formData.append("content", content)
      formData.append("tags", tags)
      formData.append("isPrivate", isPrivate)
      formData.append("type", imageFile ? "image" : "text")
      if (imageFile) formData.append("featuredImage", imageFile)

      const res = await createPostApi(formData)
      navigate(`/posts/${res.data.data._id}`)
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create post")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />

      <div className="max-w-2xl mx-auto px-4 py-6">
        <h1 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
          Create a new post
        </h1>
        <p className="text-sm text-gray-400 mb-5">
          Share your knowledge, stories, or insights with the community
        </p>

        {error && (
          <div className="mb-4 p-2.5 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 flex flex-col gap-4">

          <Input
            label="Title"
            placeholder="Your post title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">
              Content
            </label>
            <Editor
              apiKey={import.meta.env.VITE_TINYMCE_API_KEY}
              value={content}
              onEditorChange={(newContent) => setContent(newContent)}
              init={{
                height: 280,
                menubar: false,
                plugins: ["link", "lists", "image", "autolink"],
                toolbar: "bold italic | bullist numlist | link image | h1 h2",
              }}
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">
              Featured image (optional)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files[0])}
              className="w-full text-xs text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-gray-100 dark:file:bg-gray-800 file:text-gray-700 dark:file:text-gray-300 file:text-xs"
            />
          </div>

          <Input
            label="Tags"
            placeholder="tech, coding, react"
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

          <Button type="submit" loading={submitting} className="w-full">
            Publish post
          </Button>
        </form>
      </div>
    </div>
  )
}

export default CreatePost
