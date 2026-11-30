// import { useEffect, useState, useRef } from "react"
// import { useParams, useNavigate, Link } from "react-router-dom"
// import Navbar from "../components/Navbar.jsx"
// import Avatar from "../components/ui/Avatar.jsx"
// import Button from "../components/ui/Button.jsx"
// import CommentSection from "../components/CommentSection.jsx"
// import SuggestedUsers from "../components/SuggestedUsers.jsx"
// import { useAuth } from "../hooks/useAuth.js"
// import { getVideoByIdApi, incrementViewApi, deleteVideoApi } from "../api/video.api.js"
// import { toggleLikeApi } from "../api/like.api.js"
// import { toggleSaveApi } from "../api/save.api.js"
// import { toggleFollowApi, checkIsFollowingApi } from "../api/follow.api.js"

// const VideoDetail = () => {
//   const { videoId } = useParams()
//   const { user } = useAuth()
//   const navigate = useNavigate()
//   const hasCountedView = useRef(false)

//   const [video, setVideo]       = useState(null)
//   const [loading, setLoading]   = useState(true)
//   const [liked, setLiked]       = useState(false)
//   const [saved, setSaved]       = useState(false)
//   const [likeCount, setLikeCount] = useState(0)
//   const [following, setFollowing] = useState(false)

//   useEffect(() => {
//     const fetchVideo = async () => {
//       setLoading(true)
//       try {
//         const res = await getVideoByIdApi(videoId)
//         setVideo(res.data.data)
//         setLiked(res.data.data.isLiked)
//         setSaved(res.data.data.isSaved)
//         setLikeCount(res.data.data.likesCount)

//         if (res.data.data.owner._id !== user?._id) {
//           const followRes = await checkIsFollowingApi(res.data.data.owner._id)
//           setFollowing(followRes.data.data.isFollowing)
//         }
//       } catch (err) {
//         console.error(err)
//       } finally {
//         setLoading(false)
//       }
//     }
//     fetchVideo()
//   }, [videoId, user?._id])

//   // view count sirf ek baar increment ho — bar bar nahi
//   const handlePlay = () => {
//     if (!hasCountedView.current) {
//       incrementViewApi(videoId)
//       hasCountedView.current = true
//     }
//   }

//   const handleLike = async () => {
//     const res = await toggleLikeApi(videoId, "Video")
//     setLiked(res.data.data.isLiked)
//     setLikeCount((prev) => res.data.data.isLiked ? prev + 1 : prev - 1)
//   }

//   const handleSave = async () => {
//     const res = await toggleSaveApi(videoId, "Video")
//     setSaved(res.data.data.isSaved)
//   }

//   const handleFollow = async () => {
//     await toggleFollowApi(video.owner._id)
//     setFollowing((prev) => !prev)
//   }

//   const handleDelete = async () => {
//     if (!confirm("Delete this video permanently?")) return
//     await deleteVideoApi(videoId)
//     navigate("/home")
//   }

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
//         <Navbar />
//         <div className="max-w-4xl mx-auto px-4 py-6">
//           <div className="h-80 bg-white dark:bg-gray-900 rounded-xl animate-pulse" />
//         </div>
//       </div>
//     )
//   }

//   if (!video) return null

//   const isOwner = video.owner._id === user?._id

//   return (
//     <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
//       <Navbar />

//       <div className="max-w-5xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-5">
//         <div>
//           <video
//             src={video.videoFile}
//             poster={video.thumbnail}
//             controls
//             onPlay={handlePlay}
//             className="w-full rounded-xl mb-4 bg-black"
//           />

//           <h1 className="text-xl font-semibold text-gray-900 dark:text-white mb-1">
//             {video.title}
//           </h1>
//           <p className="text-xs text-gray-400 mb-4">{video.views} views</p>

//           <div className="flex items-center gap-3 mb-4">
//             <Link to={`/profile/${video.owner.username}`}>
//               <Avatar src={video.owner.avatar} name={video.owner.fullName} size="md" />
//             </Link>
//             <div>
//               <Link to={`/profile/${video.owner.username}`} className="text-sm font-medium text-gray-900 dark:text-white hover:underline">
//                 {video.owner.fullName}
//               </Link>
//             </div>
//             {!isOwner && (
//               <Button
//                 size="sm"
//                 variant={following ? "secondary" : "outline"}
//                 className="ml-auto"
//                 onClick={handleFollow}
//               >
//                 {following ? "Following" : "Follow"}
//               </Button>
//             )}
//             {isOwner && (
//               <button onClick={handleDelete} className="ml-auto text-sm text-red-500 hover:text-red-700">
//                 Delete video
//               </button>
//             )}
//           </div>

//           <div className="flex items-center gap-4 pb-5 mb-5 border-b border-gray-200 dark:border-gray-800">
//             <button
//               onClick={handleLike}
//               className={`flex items-center gap-1.5 text-sm font-medium ${liked ? "text-red-500" : "text-gray-500"}`}
//             >
//               <svg className="w-5 h-5" fill={liked ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
//               </svg>
//               {likeCount} likes
//             </button>
//             <button
//               onClick={handleSave}
//               className={`flex items-center gap-1.5 text-sm font-medium ${saved ? "text-indigo-600" : "text-gray-500"}`}
//             >
//               <svg className="w-5 h-5" fill={saved ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
//               </svg>
//               {saved ? "Saved" : "Save"}
//             </button>
//           </div>

//           {video.description && (
//             <p className="text-sm text-gray-600 dark:text-gray-300 mb-5">{video.description}</p>
//           )}

//           <CommentSection targetId={videoId} targetType="video" />
//         </div>

//         <div className="hidden lg:flex flex-col gap-4">
//           <SuggestedUsers />
//         </div>
//       </div>
//     </div>
//   )
// }

// export default VideoDetail
import { useEffect, useState, useRef } from "react"
import { useParams, useNavigate, Link } from "react-router-dom"
import Navbar from "../components/Navbar.jsx"
import Avatar from "../components/ui/Avatar.jsx"
import Button from "../components/ui/Button.jsx"
import CommentSection from "../components/CommentSection.jsx"
import SuggestedUsers from "../components/SuggestedUsers.jsx"
import { useAuth } from "../hooks/useAuth.js"
import { getVideoByIdApi, incrementViewApi, deleteVideoApi } from "../api/video.api.js"
import { toggleLikeApi } from "../api/like.api.js"
import { toggleSaveApi } from "../api/save.api.js"
import { toggleFollowApi, checkIsFollowingApi } from "../api/follow.api.js"

const VideoDetail = () => {
  const { videoId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const hasCountedView = useRef(false)

  const [video, setVideo]         = useState(null)
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState("")   // FIX: error state missing tha
  const [liked, setLiked]         = useState(false)
  const [saved, setSaved]         = useState(false)
  const [likeCount, setLikeCount] = useState(0)
  const [following, setFollowing] = useState(false)

  // FIX: loading guards missing the, double-click se duplicate request jaati thi
  const [likeLoading, setLikeLoading]     = useState(false)
  const [saveLoading, setSaveLoading]     = useState(false)
  const [followLoading, setFollowLoading] = useState(false)
  const [deleting, setDeleting]           = useState(false)

  useEffect(() => {
    let isMounted = true

    const fetchVideo = async () => {
      setLoading(true)
      setError("")
      try {
        console.log("[VideoDetail] fetching video:", videoId)
        const res = await getVideoByIdApi(videoId)
        if (!isMounted) return

        setVideo(res.data.data)
        setLiked(res.data.data.isLiked)
        setSaved(res.data.data.isSaved)
        setLikeCount(res.data.data.likesCount)

        if (res.data.data.owner._id !== user?._id) {
          const followRes = await checkIsFollowingApi(res.data.data.owner._id)
          if (isMounted) setFollowing(followRes.data.data.isFollowing)
        }
      } catch (err) {
        console.log("[VideoDetail] fetch failed:", err.response?.data)
        if (isMounted) {
          setError(err.response?.status === 404 ? "Video not found" : "Failed to load video")
        }
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    fetchVideo()
    return () => { isMounted = false }
  }, [videoId, user?._id])

  const handlePlay = () => {
    if (hasCountedView.current) return
    hasCountedView.current = true
    console.log("[VideoDetail] counting view for:", videoId)
    incrementViewApi(videoId).catch((err) =>
      console.log("[VideoDetail] view count failed (non-critical):", err.response?.data)
    )
  }

  const handleLike = async () => {
    if (likeLoading) return
    setLikeLoading(true)
    try {
      const res = await toggleLikeApi(videoId, "Video")
      setLiked(res.data.data.isLiked)
      setLikeCount((prev) => res.data.data.isLiked ? prev + 1 : prev - 1)
    } catch (err) {
      console.log("[VideoDetail] like failed:", err.response?.data)
    } finally {
      setLikeLoading(false)
    }
  }

  const handleSave = async () => {
    if (saveLoading) return
    setSaveLoading(true)
    try {
      const res = await toggleSaveApi(videoId, "Video")
      setSaved(res.data.data.isSaved)
    } catch (err) {
      console.log("[VideoDetail] save failed:", err.response?.data)
    } finally {
      setSaveLoading(false)
    }
  }

  const handleFollow = async () => {
    if (followLoading) return
    setFollowLoading(true)
    try {
      await toggleFollowApi(video.owner._id)
      setFollowing((prev) => !prev)
    } catch (err) {
      console.log("[VideoDetail] follow failed:", err.response?.data)
    } finally {
      setFollowLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm("Delete this video permanently?")) return
    setDeleting(true)
    try {
      await deleteVideoApi(videoId)
      navigate("/home")
    } catch (err) {
      console.log("[VideoDetail] delete failed:", err.response?.data)
      setDeleting(false)
      alert(err.response?.data?.message || "Failed to delete video")
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="h-80 bg-white dark:bg-gray-900 rounded-xl animate-pulse" />
        </div>
      </div>
    )
  }

  // FIX: error case ab properly handle hota hai, blank screen nahi
  if (error || !video) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-6 text-center py-20">
          <p className="text-gray-900 dark:text-white font-medium mb-1">{error || "Video not found"}</p>
          <Link to="/home" className="text-sm text-indigo-600 hover:underline">
            Back to home
          </Link>
        </div>
      </div>
    )
  }

  const isOwner = video.owner._id === user?._id

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-5">
        <div>
          <video
            src={video.videoFile}
            poster={video.thumbnail}
            controls
            onPlay={handlePlay}
            className="w-full rounded-xl mb-4 bg-black aspect-video"
          />

          <h1 className="text-xl font-semibold text-gray-900 dark:text-white mb-1">
            {video.title}
          </h1>
          <p className="text-xs text-gray-400 mb-4">{video.views ?? 0} views</p>

          <div className="flex items-center gap-3 mb-4">
            <Link to={`/profile/${video.owner.username}`}>
              <Avatar src={video.owner.avatar} name={video.owner.fullName} size="md" />
            </Link>
            <div>
              <Link to={`/profile/${video.owner.username}`} className="text-sm font-medium text-gray-900 dark:text-white hover:underline">
                {video.owner.fullName}
              </Link>
            </div>
            {!isOwner && (
              <Button
                size="sm"
                variant={following ? "secondary" : "outline"}
                loading={followLoading}
                className="ml-auto"
                onClick={handleFollow}
              >
                {following ? "Following" : "Follow"}
              </Button>
            )}
            {isOwner && (
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="ml-auto text-sm text-red-500 hover:text-red-700 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete video"}
              </button>
            )}
          </div>

          <div className="flex items-center gap-4 pb-5 mb-5 border-b border-gray-200 dark:border-gray-800">
            <button
              onClick={handleLike}
              disabled={likeLoading}
              className={`flex items-center gap-1.5 text-sm font-medium transition-colors disabled:opacity-60 ${liked ? "text-red-500" : "text-gray-500 hover:text-red-500"}`}
            >
              <svg className={`w-5 h-5 transition-transform ${liked ? "scale-110" : ""}`} fill={liked ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              {likeCount} likes
            </button>
            <button
              onClick={handleSave}
              disabled={saveLoading}
              className={`flex items-center gap-1.5 text-sm font-medium transition-colors disabled:opacity-60 ${saved ? "text-indigo-600" : "text-gray-500 hover:text-indigo-600"}`}
            >
              <svg className="w-5 h-5" fill={saved ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
              {saved ? "Saved" : "Save"}
            </button>
          </div>

          {video.description && (
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-5 whitespace-pre-wrap">{video.description}</p>
          )}

          <CommentSection targetId={videoId} targetType="video" />
        </div>

        <div className="hidden lg:flex flex-col gap-4">
          <SuggestedUsers />
        </div>
      </div>
    </div>
  )
}

export default VideoDetail
