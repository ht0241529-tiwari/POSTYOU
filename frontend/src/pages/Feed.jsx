// import { useEffect, useState, useCallback } from "react"
// import { Link } from "react-router-dom"
// import Navbar from "../components/Navbar.jsx"
// import PostCard from "../components/PostCard.jsx"
// import VideoCard from "../components/VideoCard.jsx"
// import Button from "../components/ui/Button.jsx"
// import { getFollowingFeedApi } from "../api/post.api.js"
// import { getFollowingVideosApi } from "../api/video.api.js"

// // ─────────────────────────────────────────
// // Feed — Following Feed
// // Sirf un logo ke posts/videos jinhe tum follow karte ho
// // Backend khud empty state ka message bhejta hai
// // ─────────────────────────────────────────
// const Feed = () => {
//   const [items, setItems]     = useState([])
//   const [loading, setLoading] = useState(true)
//   const [isEmpty, setIsEmpty] = useState(false)

//   const fetchFeed = useCallback(async () => {
//     setLoading(true)
//     try {
//       const [postsRes, videosRes] = await Promise.all([
//         getFollowingFeedApi(1, 10),
//         getFollowingVideosApi(1, 10),
//       ])

//       const posts  = postsRes.data.data.posts.map((p) => ({ ...p, _kind: "post" }))
//       const videos = videosRes.data.data.videos.map((v) => ({ ...v, _kind: "video" }))

//       const merged = [...posts, ...videos].sort(
//         (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
//       )

//       setItems(merged)
//       setIsEmpty(merged.length === 0)
//     } catch (err) {
//       console.error(err)
//     } finally {
//       setLoading(false)
//     }
//   }, [])

//   useEffect(() => {
//     fetchFeed()
//   }, [fetchFeed])

//   return (
//     <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
//       <Navbar />

//       <div className="max-w-3xl mx-auto px-4 py-6">
//         <h1 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
//           Following feed
//         </h1>

//         {loading ? (
//           <div className="flex flex-col gap-4">
//             {[1, 2].map((i) => (
//               <div key={i} className="h-64 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl animate-pulse" />
//             ))}
//           </div>
//         ) : isEmpty ? (
//           <div className="text-center py-20">
//             <p className="text-gray-900 dark:text-white font-medium mb-1">Your feed is empty!</p>
//             <p className="text-sm text-gray-400 mb-4">Follow some creators to see their posts here.</p>
//             <Link to="/search">
//               <Button>Find people to follow</Button>
//             </Link>
//           </div>
//         ) : (
//           <div className="flex flex-col gap-4">
//             {items.map((item) =>
//               item._kind === "post" ? (
//                 <PostCard key={item._id} post={item} />
//               ) : (
//                 <VideoCard key={item._id} video={item} />
//               )
//             )}
//           </div>
//         )}
//       </div>
//     </div>
//   )
// }

// export default Feed
import { useEffect, useState, useCallback } from "react"
import { Link } from "react-router-dom"
import Navbar from "../components/Navbar.jsx"
import PostCard from "../components/PostCard.jsx"
import VideoCard from "../components/VideoCard.jsx"
import Button from "../components/ui/Button.jsx"
import { getFollowingFeedApi } from "../api/post.api.js"
import { getFollowingVideosApi } from "../api/video.api.js"

const Feed = () => {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [isEmpty, setIsEmpty] = useState(false)
  const [error, setError] = useState("")

  const fetchFeed = useCallback(async (signal) => {
    setLoading(true)
    setError("")

    try {
      const [postsRes, videosRes] = await Promise.all([
        getFollowingFeedApi(1, 10),
        getFollowingVideosApi(1, 10),
      ])

      if (signal.cancelled) return

      const posts = (postsRes.data.data.posts || []).map((p) => ({ ...p, _kind: "post" }))
      const videos = (videosRes.data.data.videos || []).map((v) => ({ ...v, _kind: "video" }))

      const merged = [...posts, ...videos].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      )

      setItems(merged)
      setIsEmpty(merged.length === 0)
    } catch (err) {
      if (signal.cancelled) return
      console.error(err)
      setError(err.response?.data?.message || "Failed to load following feed")
    } finally {
      if (!signal.cancelled) {
        setLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    const signal = { cancelled: false }
    fetchFeed(signal)
    return () => {
      signal.cancelled = true
    }
  }, [fetchFeed])

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />

      <div className="max-w-3xl mx-auto px-4 py-6">
        <h1 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Following feed
        </h1>

        {error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
            {error}
          </div>
        ) : loading ? (
          <div className="flex flex-col gap-4">
            {[1, 2].map((i) => (
              <div key={i} className="h-64 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : isEmpty ? (
          <div className="text-center py-20">
            <p className="text-gray-900 dark:text-white font-medium mb-1">Your feed is empty!</p>
            <p className="text-sm text-gray-400 mb-4">Follow some creators to see their posts here.</p>
            <Link to="/search">
              <Button>Find people to follow</Button>
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {items.map((item) =>
              item._kind === "post" ? (
                <PostCard key={item._id} post={item} />
              ) : (
                <VideoCard key={item._id} video={item} />
              )
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default Feed