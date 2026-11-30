// import { useEffect, useState } from "react"
// import { Link } from "react-router-dom"
// import Navbar from "../components/Navbar.jsx"
// import PostCard from "../components/PostCard.jsx"
// import VideoCard from "../components/VideoCard.jsx"
// import Button from "../components/ui/Button.jsx"
// import { getPrivatePostsApi, deletePostApi } from "../api/post.api.js"
// import { getPrivateVideosApi, deleteVideoApi } from "../api/video.api.js"

// // ─────────────────────────────────────────
// // PrivateRoom — sirf owner ko apne private posts/videos dikhte hain
// // Backend khud filter kar deta hai isPrivate:true wale
// // ─────────────────────────────────────────
// const PrivateRoom = () => {
//   const [posts, setPosts]       = useState([])
//   const [videos, setVideos]     = useState([])
//   const [activeTab, setActiveTab] = useState("posts")
//   const [loading, setLoading]   = useState(true)

//   useEffect(() => {
//     const fetchPrivate = async () => {
//       try {
//         const [postsRes, videosRes] = await Promise.all([
//           getPrivatePostsApi(),
//           getPrivateVideosApi(),
//         ])
//         setPosts(postsRes.data.data)
//         setVideos(videosRes.data.data)
//       } catch (err) {
//         console.error(err)
//       } finally {
//         setLoading(false)
//       }
//     }
//     fetchPrivate()
//   }, [])

//   const handleDeletePost = async (id) => {
//     if (!confirm("Delete this private post?")) return
//     await deletePostApi(id)
//     setPosts((prev) => prev.filter((p) => p._id !== id))
//   }

//   const handleDeleteVideo = async (id) => {
//     if (!confirm("Delete this private video?")) return
//     await deleteVideoApi(id)
//     setVideos((prev) => prev.filter((v) => v._id !== id))
//   }

//   return (
//     <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
//       <Navbar />

//       <div className="max-w-4xl mx-auto px-4 py-6">

//         {/* Header */}
//         <div className="flex items-center justify-between mb-4">
//           <div>
//             <h1 className="text-lg font-semibold text-gray-900 dark:text-white">Private room</h1>
//             <p className="text-sm text-gray-400">Only you can see this content</p>
//           </div>
//           <Link to="/create-post" state={{ defaultPrivate: true }}>
//             <Button size="sm">+ Add private</Button>
//           </Link>
//         </div>

//         {/* Banner */}
//         <div className="flex items-center gap-2 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 rounded-xl px-4 py-3 mb-5">
//           <svg className="w-5 h-5 text-indigo-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 11c0 .552-.448 1-1 1s-1-.448-1-1 .448-1 1-1 1 .448 1 1zm0 0v3m-9 4h18a2 2 0 002-2v-7a2 2 0 00-2-2H3a2 2 0 00-2 2v7a2 2 0 002 2z" />
//           </svg>
//           <p className="text-sm text-indigo-700 dark:text-indigo-300">
//             This is your personal vault — these posts never appear in the global or following feed.
//           </p>
//         </div>

//         {/* Tabs */}
//         <div className="flex gap-1 border-b border-gray-200 dark:border-gray-800 mb-4">
//           {["posts", "videos"].map((tab) => (
//             <button
//               key={tab}
//               onClick={() => setActiveTab(tab)}
//               className={`px-4 py-2 text-sm capitalize border-b-2 transition-colors ${
//                 activeTab === tab
//                   ? "border-indigo-600 text-indigo-600 font-medium"
//                   : "border-transparent text-gray-500"
//               }`}
//             >
//               {tab}
//             </button>
//           ))}
//         </div>

//         {/* Grid */}
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
//           {loading ? (
//             [1, 2, 3].map((i) => (
//               <div key={i} className="h-48 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl animate-pulse" />
//             ))
//           ) : activeTab === "posts" ? (
//             posts.length === 0 ? (
//               <p className="text-sm text-gray-400 col-span-full text-center py-10">
//                 No private posts yet
//               </p>
//             ) : (
//               posts.map((p) => <PostCard key={p._id} post={p} onDelete={handleDeletePost} />)
//             )
//           ) : (
//             videos.length === 0 ? (
//               <p className="text-sm text-gray-400 col-span-full text-center py-10">
//                 No private videos yet
//               </p>
//             ) : (
//               videos.map((v) => <VideoCard key={v._id} video={v} onDelete={handleDeleteVideo} />)
//             )
//           )}
//         </div>
//       </div>
//     </div>
//   )
// }

// export default PrivateRoom
import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import Navbar from "../components/Navbar.jsx"
import PostCard from "../components/PostCard.jsx"
import VideoCard from "../components/VideoCard.jsx"
import Button from "../components/ui/Button.jsx"
import { getPrivatePostsApi, deletePostApi } from "../api/post.api.js"
import { getPrivateVideosApi, deleteVideoApi } from "../api/video.api.js"

const PrivateRoom = () => {
  const [posts, setPosts] = useState([])
  const [videos, setVideos] = useState([])
  const [activeTab, setActiveTab] = useState("posts")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let cancelled = false

    const fetchPrivate = async () => {
      try {
        setLoading(true)
        setError("")

        const [postsRes, videosRes] = await Promise.all([
          getPrivatePostsApi(),
          getPrivateVideosApi(),
        ])

        if (cancelled) return

        setPosts(postsRes.data.data || [])
        setVideos(videosRes.data.data || [])
      } catch (err) {
        if (cancelled) return
        console.error(err)
        setError(err.response?.data?.message || "Failed to load private room")
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchPrivate()

    return () => {
      cancelled = true
    }
  }, [])

  const handleDeletePost = async (id) => {
    if (!window.confirm("Delete this private post?")) return
    await deletePostApi(id)
    setPosts((prev) => prev.filter((p) => p._id !== id))
  }

  const handleDeleteVideo = async (id) => {
    if (!window.confirm("Delete this private video?")) return
    await deleteVideoApi(id)
    setVideos((prev) => prev.filter((v) => v._id !== id))
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-lg font-semibold text-gray-900 dark:text-white">Private room</h1>
            <p className="text-sm text-gray-400">Only you can see this content</p>
          </div>
          <Link to="/create-post" state={{ defaultPrivate: true }}>
            <Button size="sm">+ Add private</Button>
          </Link>
        </div>

        <div className="flex items-center gap-2 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 rounded-xl px-4 py-3 mb-5">
          <svg className="w-5 h-5 text-indigo-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 11c0 .552-.448 1-1 1s-1-.448-1-1 .448-1 1-1 1 .448 1 1zm0 0v3m-9 4h18a2 2 0 002-2v-7a2 2 0 00-2-2H3a2 2 0 00-2 2v7a2 2 0 002 2z" />
          </svg>
          <p className="text-sm text-indigo-700 dark:text-indigo-300">
            This is your personal vault — these posts never appear in the global or following feed.
          </p>
        </div>

        <div className="flex gap-1 border-b border-gray-200 dark:border-gray-800 mb-4">
          {["posts", "videos"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm capitalize border-b-2 transition-colors ${
                activeTab === tab
                  ? "border-indigo-600 text-indigo-600 font-medium"
                  : "border-transparent text-gray-500"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
            {error}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {loading ? (
              [1, 2, 3].map((i) => (
                <div key={i} className="h-48 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl animate-pulse" />
              ))
            ) : activeTab === "posts" ? (
              posts.length === 0 ? (
                <p className="text-sm text-gray-400 col-span-full text-center py-10">
                  No private posts yet
                </p>
              ) : (
                posts.map((p) => <PostCard key={p._id} post={p} onDelete={handleDeletePost} />)
              )
            ) : videos.length === 0 ? (
              <p className="text-sm text-gray-400 col-span-full text-center py-10">
                No private videos yet
              </p>
            ) : (
              videos.map((v) => <VideoCard key={v._id} video={v} onDelete={handleDeleteVideo} />)
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default PrivateRoom