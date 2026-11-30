// // // export default PostCard
// // import { useState } from "react"
// // import { Link } from "react-router-dom"
// // import { Heart, MessageCircle, Bookmark, Share2 } from "lucide-react"
// // import toast from "react-hot-toast"

// // export default function PostCard({ post, onLike, onSave }) {
// //   const [imageError, setImageError] = useState(false)
// //   const [likeLoading, setLikeLoading] = useState(false)
// //   const [saveLoading, setSaveLoading] = useState(false)

// //   const handleLike = async () => {
// //     if (likeLoading) return
// //     try {
// //       setLikeLoading(true)
// //       await onLike?.(post._id)
// //     } finally {
// //       setLikeLoading(false)
// //     }
// //   }

// //   const handleSave = async () => {
// //     if (saveLoading) return
// //     try {
// //       setSaveLoading(true)
// //       const res = await onSave?.(post._id)
// //       toast.success(res?.data?.data?.isSaved ? "Post saved" : "Removed from saved")
// //     } catch (err) {
// //       toast.error(err?.response?.data?.message || "Failed to update saved post")
// //     } finally {
// //       setSaveLoading(false)
// //     }
// //   }

// //   return (
// //     <article className="rounded-2xl border border-white/10 bg-gray-900 p-5 shadow-md transition duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/20">
// //       <div className="mb-4 flex items-center gap-3">
// //         <img
// //           src={post?.owner?.avatar || "/default-avatar.png"}
// //           alt={post?.owner?.username || "user"}
// //           className="h-11 w-11 rounded-full object-cover ring-1 ring-white/10"
// //         />
// //         <div className="min-w-0">
// //           <Link
// //             to={`/profile/${post?.owner?.username}`}
// //             className="truncate font-semibold text-white hover:text-indigo-400"
// //           >
// //             {post?.owner?.fullName || post?.owner?.username || "Unknown user"}
// //           </Link>
// //           <p className="text-xs text-gray-400">
// //             @{post?.owner?.username || "unknown"}
// //           </p>
// //         </div>
// //       </div>

// //       {post?.content && (
// //         <p className="mb-4 whitespace-pre-wrap break-words text-sm leading-6 text-gray-200">
// //           {post.content}
// //         </p>
// //       )}

// //       {post?.image && !imageError && (
// //         <div className="mb-4 overflow-hidden rounded-xl border border-white/10 bg-black">
// //           <img
// //             src={post.image}
// //             alt="Post"
// //             onError={() => setImageError(true)}
// //             className="max-h-[500px] w-full object-cover"
// //           />
// //         </div>
// //       )}

// //       <div className="flex items-center justify-between border-t border-white/10 pt-3 text-sm text-gray-300">
// //         <div className="flex items-center gap-2 sm:gap-3">
// //           <button
// //             type="button"
// //             onClick={handleLike}
// //             disabled={likeLoading}
// //             className="inline-flex items-center gap-2 rounded-lg px-3 py-2 transition hover:bg-white/5 active:scale-95 disabled:opacity-60"
// //           >
// //             <Heart className="h-4 w-4" />
// //             <span>{post?.likesCount || 0}</span>
// //           </button>

// //           <Link
// //             to={`/posts/${post?._id}`}
// //             className="inline-flex items-center gap-2 rounded-lg px-3 py-2 transition hover:bg-white/5"
// //           >
// //             <MessageCircle className="h-4 w-4" />
// //             <span>{post?.commentsCount || 0}</span>
// //           </Link>
// //         </div>

// //         <div className="flex items-center gap-2">
// //           <button
// //             type="button"
// //             onClick={handleSave}
// //             disabled={saveLoading}
// //             className="rounded-lg p-2 transition hover:bg-white/5 active:scale-95 disabled:opacity-60"
// //           >
// //             <Bookmark className="h-4 w-4" />
// //           </button>

// //           <button
// //             type="button"
// //             className="rounded-lg p-2 transition hover:bg-white/5 active:scale-95"
// //           >
// //             <Share2 className="h-4 w-4" />
// //           </button>
// //         </div>
// //       </div>
// //     </article>
// //   )
// // }
// import { useState } from "react";
// import { Link } from "react-router-dom";
// import { Heart, MessageCircle, Bookmark, Share2 } from "lucide-react";
// import toast from "react-hot-toast";

// export default function PostCard({ post, onLike, onSave }) {
//   const [imageError, setImageError] = useState(false);
//   const [likeLoading, setLikeLoading] = useState(false);
//   const [saveLoading, setSaveLoading] = useState(false);

//   const hasImage = Boolean(post?.image) && !imageError;
//   const hasShortText = (post?.content || "").trim().length > 0 && (post?.content || "").trim().length < 80;

//   const handleLike = async () => {
//     if (likeLoading) return;
//     try {
//       setLikeLoading(true);
//       await onLike?.(post._id);
//     } finally {
//       setLikeLoading(false);
//     }
//   };

//   const handleSave = async () => {
//     if (saveLoading) return;
//     try {
//       setSaveLoading(true);
//       const res = await onSave?.(post._id);
//       toast.success(res?.data?.data?.isSaved ? "Post saved" : "Removed from saved");
//     } catch (err) {
//       toast.error(err?.response?.data?.message || "Failed to update saved post");
//     } finally {
//       setSaveLoading(false);
//     }
//   };

//   return (
//     <article
//       className={`rounded-2xl border border-white/10 bg-[#131a2a] shadow-md shadow-black/20 transition duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/30 ${
//         hasImage ? "p-5" : hasShortText ? "p-4" : "p-5"
//       }`}
//     >
//       <div className="mb-3 flex items-center gap-3">
//         <img
//           src={post?.owner?.avatar || "/default-avatar.png"}
//           alt={post?.owner?.username || "user"}
//           className="h-11 w-11 rounded-full object-cover ring-1 ring-white/10"
//         />

//         <div className="min-w-0 flex-1">
//           <Link
//             to={`/profile/${post?.owner?.username}`}
//             className="block truncate text-[15px] font-semibold text-white transition hover:text-indigo-400"
//           >
//             {post?.owner?.fullName || post?.owner?.username || "Unknown user"}
//           </Link>

//           <p className="truncate text-xs text-slate-400">
//             @{post?.owner?.username || "unknown"}
//           </p>
//         </div>

//         <span className="rounded-full bg-indigo-500/10 px-2.5 py-1 text-[11px] font-medium uppercase tracking-wide text-indigo-300">
//           Text
//         </span>
//       </div>

//       {post?.content && (
//         <p
//           className={`whitespace-pre-wrap break-words text-slate-100 ${
//             hasShortText ? "mb-3 text-[15px] leading-6" : "mb-4 text-sm leading-7"
//           }`}
//         >
//           {post.content}
//         </p>
//       )}

//       {hasImage && (
//         <div className="mb-4 overflow-hidden rounded-2xl border border-white/10 bg-black">
//           <img
//             src={post.image}
//             alt="Post"
//             onError={() => setImageError(true)}
//             className="max-h-[500px] w-full object-cover"
//           />
//         </div>
//       )}

//       <div className="flex items-center justify-between border-t border-white/10 pt-3 text-sm text-slate-300">
//         <div className="flex items-center gap-1 sm:gap-2">
//           <button
//             type="button"
//             onClick={handleLike}
//             disabled={likeLoading}
//             className="inline-flex items-center gap-2 rounded-xl px-3 py-2 transition hover:bg-white/5 active:scale-95 disabled:opacity-60"
//           >
//             <Heart className="h-4 w-4" />
//             <span>{post?.likesCount || 0}</span>
//           </button>

//           <Link
//             to={`/posts/${post?._id}`}
//             className="inline-flex items-center gap-2 rounded-xl px-3 py-2 transition hover:bg-white/5"
//           >
//             <MessageCircle className="h-4 w-4" />
//             <span>{post?.commentsCount || 0}</span>
//           </Link>
//         </div>

//         <div className="flex items-center gap-1">
//           <button
//             type="button"
//             onClick={handleSave}
//             disabled={saveLoading}
//             className="rounded-xl p-2.5 transition hover:bg-white/5 active:scale-95 disabled:opacity-60"
//           >
//             <Bookmark className="h-4 w-4" />
//           </button>

//           <button
//             type="button"
//             className="rounded-xl p-2.5 transition hover:bg-white/5 active:scale-95"
//           >
//             <Share2 className="h-4 w-4" />
//           </button>
//         </div>
//       </div>
//     </article>
//   );
// }
import { Link } from "react-router-dom"
import { useState } from "react"
import Avatar from "./ui/Avatar.jsx"
import { toggleLikeApi } from "../api/like.api.js"
import { toggleSaveApi } from "../api/save.api.js"

// FIX: content mein agar HTML tags hain (<p>, <b> wagera) — chahe TinyMCE se
// aayi ho ya galti se Title field mein type ki ho — ye unhe strip karke
// clean plain text preview deta hai, aur lamba text truncate kar deta hai
const stripHtmlPreview = (html, maxLength = 120) => {
  if (!html) return ""
  const plainText = html.replace(/<[^>]*>/g, "").trim()
  if (plainText.length <= maxLength) return plainText
  return plainText.slice(0, maxLength).trim() + "…"
}

const PostCard = ({ post, onDelete }) => {
  const [liked,     setLiked]     = useState(post.isLiked || false)
  const [saved,     setSaved]     = useState(post.isSaved || false)
  const [likeCount, setLikeCount] = useState(post.likesCount || 0)
  const [likeLoading, setLikeLoading] = useState(false)
  const [saveLoading, setSaveLoading] = useState(false)
  const [imgError,  setImgError]  = useState(false)

  const handleLike = async (e) => {
    e.preventDefault()
    if (likeLoading) return
    setLikeLoading(true)
    try {
      const res = await toggleLikeApi(post._id, "Post")
      setLiked(res.data.data.isLiked)
      setLikeCount((prev) => res.data.data.isLiked ? prev + 1 : prev - 1)
    } catch (err) {
      console.log("[PostCard] like failed:", err.response?.data)
    } finally {
      setLikeLoading(false)
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (saveLoading) return
    setSaveLoading(true)
    try {
      const res = await toggleSaveApi(post._id, "Post")
      setSaved(res.data.data.isSaved)
    } catch (err) {
      console.log("[PostCard] save failed:", err.response?.data)
    } finally {
      setSaveLoading(false)
    }
  }

  // FIX (checklist): badge ab pill style, uppercase, smaller — "intentional" lagta hai
  const typeBadge = {
    image: "bg-emerald-500/10 text-emerald-400",
    video: "bg-indigo-500/10 text-indigo-300",
    text:  "bg-gray-500/10 text-gray-400 dark:bg-white/10 dark:text-gray-300",
  }

  // CHECKLIST: text-only posts compact rakho — bina media wali post kam
  // padding, kam min-height leti hai taaki "khaali" na lage
  const isTextOnly = post.type === "text" && !post.featuredImage

  return (
    <Link to={`/posts/${post._id}`} className="block group">
      <div className="rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-gray-900/80 overflow-hidden transition-all hover:border-indigo-300 dark:hover:border-indigo-500/40 hover:shadow-md dark:hover:shadow-lg dark:hover:shadow-black/20">

        {post.featuredImage && !imgError && (
          <div className="aspect-video overflow-hidden bg-gray-100 dark:bg-gray-800">
            <img
              src={post.featuredImage}
              alt={post.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={() => setImgError(true)}
            />
          </div>
        )}

        <div className={isTextOnly ? "p-4" : "p-5"}>
          {/* CHECKLIST: author name ab bold/prominent, username+date dim & chota */}
          <div className="flex items-center gap-2.5 mb-3">
            <Avatar src={post.owner?.avatar} name={post.owner?.fullName} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                {post.owner?.fullName || post.owner?.username || "Unknown"}
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500">
                @{post.owner?.username || "unknown"} · {post.createdAt ? new Date(post.createdAt).toLocaleDateString() : ""}
              </p>
            </div>
            <span className={`flex-shrink-0 rounded-full px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide ${typeBadge[post.type] || typeBadge.text}`}>
              {post.type}
            </span>
          </div>

          {/* CHECKLIST: content thoda bada, relaxed line-height — metadata se clearly alag */}
          <h3 className={`font-semibold text-gray-900 dark:text-gray-50 leading-snug ${isTextOnly ? "text-[15px] mb-1.5" : "text-base mb-1.5 line-clamp-2"}`}>
            {stripHtmlPreview(post.title, 100)}
          </h3>

          {/* NAYA: content ka clean preview — HTML tags strip karke, chota truncated */}
          {post.content && (
            <p className={`text-sm text-gray-500 dark:text-gray-400 leading-relaxed ${isTextOnly ? "mb-3" : "mb-4"} line-clamp-2`}>
              {stripHtmlPreview(post.content, 140)}
            </p>
          )}

          {/* CHECKLIST: consistent action row spacing, thoda upar gap */}
          <div className="flex items-center gap-4 pt-3 border-t border-gray-100 dark:border-white/5">
            <button
              onClick={handleLike}
              disabled={likeLoading}
              className={`flex items-center gap-1.5 text-sm font-medium transition-colors disabled:opacity-60 ${
                liked ? "text-red-500" : "text-gray-500 dark:text-gray-400 hover:text-red-500"
              }`}
            >
              <svg className={`w-4 h-4 transition-transform ${liked ? "scale-110" : ""}`} fill={liked ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              {likeCount}
            </button>

            <span className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              {post.commentsCount || 0}
            </span>

            <button
              onClick={handleSave}
              disabled={saveLoading}
              className={`ml-auto flex items-center gap-1 text-sm font-medium transition-colors disabled:opacity-60 ${
                saved ? "text-indigo-500 dark:text-indigo-400" : "text-gray-500 dark:text-gray-400 hover:text-indigo-500"
              }`}
            >
              <svg className="w-4 h-4" fill={saved ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
              </svg>
              {saved ? "Saved" : "Save"}
            </button>

            {onDelete && (
              <button
                onClick={(e) => { e.preventDefault(); onDelete(post._id) }}
                className="text-sm text-red-500 hover:text-red-600"
              >
                Delete
              </button>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}

export default PostCard
