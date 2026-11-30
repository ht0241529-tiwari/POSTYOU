// import { useEffect, useState } from "react"
// import { useParams, useNavigate, Link } from "react-router-dom"
// import parse from "html-react-parser"
// import Navbar from "../components/Navbar.jsx"
// import Avatar from "../components/ui/Avatar.jsx"
// import Button from "../components/ui/Button.jsx"
// import CommentSection from "../components/CommentSection.jsx"
// import SuggestedUsers from "../components/SuggestedUsers.jsx"
// import { useAuth } from "../hooks/useAuth.js"
// import { getPostByIdApi, deletePostApi } from "../api/post.api.js"
// import { toggleLikeApi } from "../api/like.api.js"
// import { toggleSaveApi } from "../api/save.api.js"
// import { toggleFollowApi, checkIsFollowingApi } from "../api/follow.api.js"

// // ─────────────────────────────────────────
// // PostDetail — single post page
// // html-react-parser TinyMCE ka HTML content render karta hai
// // ─────────────────────────────────────────
// const PostDetail = () => {
//   const { postId } = useParams()
//   const { user } = useAuth()
//   const navigate = useNavigate()

//   const [post, setPost]         = useState(null)
//   const [loading, setLoading]   = useState(true)
//   const [liked, setLiked]       = useState(false)
//   const [saved, setSaved]       = useState(false)
//   const [likeCount, setLikeCount] = useState(0)
//   const [following, setFollowing] = useState(false)

//   useEffect(() => {
//     const fetchPost = async () => {
//       setLoading(true)
//       try {
//         const res = await getPostByIdApi(postId)
//         setPost(res.data.data)
//         setLiked(res.data.data.isLiked)
//         setSaved(res.data.data.isSaved)
//         setLikeCount(res.data.data.likesCount)

//         // owner khud nahi hai toh follow status check karo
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
//     fetchPost()
//   }, [postId, user?._id])

//   const handleLike = async () => {
//     const res = await toggleLikeApi(postId, "Post")
//     setLiked(res.data.data.isLiked)
//     setLikeCount((prev) => res.data.data.isLiked ? prev + 1 : prev - 1)
//   }

//   const handleSave = async () => {
//     const res = await toggleSaveApi(postId, "Post")
//     setSaved(res.data.data.isSaved)
//   }

//   const handleFollow = async () => {
//     await toggleFollowApi(post.owner._id)
//     setFollowing((prev) => !prev)
//   }

//   const handleDelete = async () => {
//     if (!confirm("Delete this post permanently?")) return
//     await deletePostApi(postId)
//     navigate("/home")
//   }

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
//         <Navbar />
//         <div className="max-w-4xl mx-auto px-4 py-6">
//           <div className="h-64 bg-white dark:bg-gray-900 rounded-xl animate-pulse" />
//         </div>
//       </div>
//     )
//   }

//   if (!post) return null

//   const isOwner = post.owner._id === user?._id

//   return (
//     <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
//       <Navbar />

//       <div className="max-w-5xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-5">
//         <div>
//           {post.featuredImage && (
//             <img
//               src={post.featuredImage}
//               alt={post.title}
//               className="w-full h-72 object-cover rounded-xl mb-4"
//             />
//           )}

//           {/* Author row */}
//           <div className="flex items-center gap-3 mb-4">
//             <Link to={`/profile/${post.owner.username}`}>
//               <Avatar src={post.owner.avatar} name={post.owner.fullName} size="md" />
//             </Link>
//             <div>
//               <Link to={`/profile/${post.owner.username}`} className="text-sm font-medium text-gray-900 dark:text-white hover:underline">
//                 {post.owner.fullName}
//               </Link>
//               <p className="text-xs text-gray-400">
//                 {new Date(post.createdAt).toLocaleDateString()}
//               </p>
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
//                 Delete post
//               </button>
//             )}
//           </div>

//           <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">
//             {post.title}
//           </h1>

//           {/* TinyMCE HTML content render */}
//           <div className="prose prose-sm dark:prose-invert max-w-none mb-5 text-gray-700 dark:text-gray-300">
//             {parse(post.content || "")}
//           </div>

//           {/* Tags */}
//           {post.tags?.length > 0 && (
//             <div className="flex gap-2 mb-5">
//               {post.tags.map((tag) => (
//                 <span key={tag} className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-full">
//                   #{tag}
//                 </span>
//               ))}
//             </div>
//           )}

//           {/* Actions */}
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

//           <CommentSection targetId={postId} targetType="post" />
//         </div>

//         <div className="hidden lg:flex flex-col gap-4">
//           <SuggestedUsers />
//         </div>
//       </div>
//     </div>
//   )
// }

import { useEffect, useState } from "react"
import { useParams, useNavigate, Link } from "react-router-dom"
import parse from "html-react-parser"
import toast from "react-hot-toast"
import Navbar from "../components/Navbar.jsx"
import Avatar from "../components/ui/Avatar.jsx"
import Button from "../components/ui/Button.jsx"
import CommentSection from "../components/CommentSection.jsx"
import SuggestedUsers from "../components/SuggestedUsers.jsx"
import { useAuth } from "../hooks/useAuth.js"
import { getPostByIdApi, deletePostApi } from "../api/post.api.js"
import { toggleLikeApi } from "../api/like.api.js"
import { toggleSaveApi } from "../api/save.api.js"
import { toggleFollowApi, checkIsFollowingApi } from "../api/follow.api.js"

const PostDetail = () => {
  const { postId } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [liked, setLiked] = useState(false)
  const [saved, setSaved] = useState(false)
  const [likeCount, setLikeCount] = useState(0)
  const [following, setFollowing] = useState(false)

  const [likeLoading, setLikeLoading] = useState(false)
  const [saveLoading, setSaveLoading] = useState(false)
  const [followLoading, setFollowLoading] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    let isMounted = true

    const fetchPost = async () => {
      setLoading(true)
      setError("")
      try {
        console.log("[PostDetail] fetching post:", postId)
        const res = await getPostByIdApi(postId)
        if (!isMounted) return

        setPost(res.data.data)
        setLiked(res.data.data.isLiked)
        setSaved(res.data.data.isSaved)
        setLikeCount(res.data.data.likesCount)

        if (res.data.data.owner._id !== user?._id) {
          const followRes = await checkIsFollowingApi(res.data.data.owner._id)
          if (isMounted) setFollowing(followRes.data.data.isFollowing)
        }
      } catch (err) {
        console.log("[PostDetail] fetch failed:", err.response?.data)
        if (isMounted) {
          setError(err.response?.status === 404 ? "Post not found" : "Failed to load post")
        }
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    fetchPost()
    return () => {
      isMounted = false
    }
  }, [postId, user?._id])

  const handleLike = async () => {
    if (likeLoading) return
    setLikeLoading(true)
    try {
      const res = await toggleLikeApi(postId, "Post")
      setLiked(res.data.data.isLiked)
      setLikeCount((prev) => (res.data.data.isLiked ? prev + 1 : prev - 1))
    } catch (err) {
      console.log("[PostDetail] like failed:", err.response?.data)
    } finally {
      setLikeLoading(false)
    }
  }

  const handleSave = async () => {
    if (saveLoading) return
    setSaveLoading(true)
    try {
      const res = await toggleSaveApi(postId, "Post")
      setSaved(res.data.data.isSaved)
      toast.success(res.data.data.isSaved ? "Post saved" : "Removed from saved")
    } catch (err) {
      console.log("[PostDetail] save failed:", err.response?.data)
      toast.error(err?.response?.data?.message || "Failed to update saved post")
    } finally {
      setSaveLoading(false)
    }
  }

  const handleFollow = async () => {
    if (followLoading) return
    setFollowLoading(true)
    try {
      await toggleFollowApi(post.owner._id)
      setFollowing((prev) => !prev)
    } catch (err) {
      console.log("[PostDetail] follow failed:", err.response?.data)
    } finally {
      setFollowLoading(false)
    }
  }

  const handleDelete = async () => {
    if (deleting) return

    const confirmed = await confirm("Delete post?", "This cannot be undone.")
    if (!confirmed) return

    setDeleting(true)
    try {
      await deletePostApi(postId)
      toast.success("Post deleted")
      navigate("/home")
    } catch (err) {
      console.log("[PostDetail] delete failed:", err.response?.data)
      toast.error("Failed to delete post")
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="h-64 bg-white dark:bg-gray-900 rounded-xl animate-pulse" />
        </div>
      </div>
    )
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-6 text-center py-20">
          <p className="text-gray-900 dark:text-white font-medium mb-1">
            {error || "Post not found"}
          </p>
          <Link to="/home" className="text-sm text-indigo-600 hover:underline">
            Back to home
          </Link>
        </div>
      </div>
    )
  }

  const isOwner = post.owner._id === user?._id

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-5">
        <div>
          {post.featuredImage && (
            <img
              src={post.featuredImage}
              alt={post.title}
              className="w-full h-72 object-cover rounded-xl mb-4"
            />
          )}

          <div className="flex items-center gap-3 mb-4">
            <Link to={`/profile/${post.owner.username}`}>
              <Avatar src={post.owner.avatar} name={post.owner.fullName} size="md" />
            </Link>
            <div>
              <Link
                to={`/profile/${post.owner.username}`}
                className="text-sm font-medium text-gray-900 dark:text-white hover:underline"
              >
                {post.owner.fullName}
              </Link>
              <p className="text-xs text-gray-400">
                {new Date(post.createdAt).toLocaleDateString()}
              </p>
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
                {deleting ? "Deleting..." : "Delete post"}
              </button>
            )}
          </div>

          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">
            {post.title}
          </h1>

          <div className="prose prose-sm dark:prose-invert max-w-none mb-5 text-gray-700 dark:text-gray-300">
            {parse(post.content || "")}
          </div>

          {post.tags?.length > 0 && (
            <div className="flex gap-2 mb-5 flex-wrap">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-full"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center gap-4 pb-5 mb-5 border-b border-gray-200 dark:border-gray-800">
            <button
              onClick={handleLike}
              disabled={likeLoading}
              className={`flex items-center gap-1.5 text-sm font-medium transition-colors disabled:opacity-60 ${
                liked ? "text-red-500" : "text-gray-500 hover:text-red-500"
              }`}
            >
              <svg
                className={`w-5 h-5 transition-transform ${liked ? "scale-110" : ""}`}
                fill={liked ? "currentColor" : "none"}
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
              {likeCount} likes
            </button>

            <button
              onClick={handleSave}
              disabled={saveLoading}
              className={`flex items-center gap-1.5 text-sm font-medium transition-colors disabled:opacity-60 ${
                saved ? "text-indigo-600" : "text-gray-500 hover:text-indigo-600"
              }`}
            >
              <svg className="w-5 h-5" fill={saved ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                />
              </svg>
              {saved ? "Saved" : "Save"}
            </button>
          </div>

          <CommentSection targetId={postId} targetType="post" />
        </div>

        <div className="hidden lg:flex flex-col gap-4">
          <SuggestedUsers />
        </div>
      </div>
    </div>
  )
}

export default PostDetail