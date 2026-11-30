// import { Link } from "react-router-dom"
// import { useState } from "react"
// import Avatar from "./ui/Avatar.jsx"
// import { toggleLikeApi } from "../api/like.api.js"

// // FIX (Bug): agar duration undefined/0/NaN ho toh "NaN:NaN" dikhta tha
// // ab guard lagaya — invalid duration pe kuch bhi nahi dikhega
// const formatDuration = (secs) => {
//   if (!secs || isNaN(secs) || secs < 0) return null
//   const m = Math.floor(secs / 60)
//   const s = Math.floor(secs % 60)
//   return `${m}:${s.toString().padStart(2, "0")}`
// }

// const VideoCard = ({ video, onDelete }) => {
//   const [liked,       setLiked]       = useState(video.isLiked || false)
//   const [likeCount,   setLikeCount]   = useState(video.likesCount || 0)
//   const [likeLoading, setLikeLoading] = useState(false)   // FIX: double-click guard tha missing
//   const [imgError,    setImgError]    = useState(false)

//   const handleLike = async (e) => {
//     e.preventDefault()
//     if (likeLoading) return
//     setLikeLoading(true)
//     try {
//       const res = await toggleLikeApi(video._id, "Video")
//       console.log("[VideoCard] like toggled:", video._id, "→", res.data.data.isLiked)
//       setLiked(res.data.data.isLiked)
//       setLikeCount((prev) => res.data.data.isLiked ? prev + 1 : prev - 1)
//     } catch (err) {
//       console.log("[VideoCard] like failed:", err.response?.data)
//     } finally {
//       setLikeLoading(false)
//     }
//   }

//   const durationLabel = formatDuration(video.duration)

//   return (
//     <Link to={`/videos/${video._id}`} className="block group">
//       <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-sm transition-all">

//         {/* Thumbnail */}
//         <div className="relative h-44 overflow-hidden bg-gray-100 dark:bg-gray-800">
//           {video.thumbnail && !imgError ? (
//             <img
//               src={video.thumbnail}
//               alt={video.title}
//               className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
//               onError={() => {
//                 console.log("[VideoCard] thumbnail failed to load:", video.thumbnail)
//                 setImgError(true)
//               }}
//             />
//           ) : (
//             <div className="w-full h-full flex items-center justify-center">
//               <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
//               </svg>
//             </div>
//           )}

//           {/* Play icon on hover — nice touch for "video" feel */}
//           <div className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/20 transition-colors">
//             <div className="w-10 h-10 rounded-full bg-white/0 group-hover:bg-white/90 flex items-center justify-center scale-75 group-hover:scale-100 transition-all opacity-0 group-hover:opacity-100">
//               <svg className="w-5 h-5 text-gray-900 ml-0.5" fill="currentColor" viewBox="0 0 24 24">
//                 <path d="M8 5v14l11-7z" />
//               </svg>
//             </div>
//           </div>

//           {/* Duration badge — FIX: ab sirf tab dikhega jab valid ho */}
//           {durationLabel && (
//             <span className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-1.5 py-0.5 rounded">
//               {durationLabel}
//             </span>
//           )}

//           {/* Views badge */}
//           <span className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-0.5 rounded-full">
//             {video.views ?? 0} views
//           </span>
//         </div>

//         <div className="p-4">
//           <div className="flex items-center gap-2 mb-2">
//             <Avatar src={video.owner?.avatar} name={video.owner?.fullName} size="sm" />
//             <span className="text-sm text-gray-500">{video.owner?.username || "unknown"}</span>
//             <span className="text-xs text-gray-400 ml-auto">
//               {video.createdAt ? new Date(video.createdAt).toLocaleDateString() : ""}
//             </span>
//           </div>

//           <h3 className="text-base font-semibold text-gray-900 dark:text-white line-clamp-2 mb-3">
//             {video.title}
//           </h3>

//           <div className="flex items-center gap-3 pt-2 border-t border-gray-100 dark:border-gray-800">
//             <button
//               onClick={handleLike}
//               disabled={likeLoading}
//               className={`flex items-center gap-1.5 text-sm transition-colors disabled:opacity-60 ${
//                 liked ? "text-red-500" : "text-gray-500 hover:text-red-500"
//               }`}
//             >
//               <svg className={`w-4 h-4 transition-transform ${liked ? "scale-110" : ""}`} fill={liked ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
//               </svg>
//               {likeCount}
//             </button>
//             <span className="flex items-center gap-1.5 text-sm text-gray-500">
//               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
//               </svg>
//               {video.commentsCount || 0}
//             </span>
//             {onDelete && (
//               <button
//                 onClick={(e) => { e.preventDefault(); onDelete(video._id) }}
//                 className="ml-auto text-sm text-red-500 hover:text-red-700"
//               >
//                 Delete
//               </button>
//             )}
//           </div>
//         </div>
//       </div>
//     </Link>
//   )
// }

// export default VideoCard
import { Link } from "react-router-dom";
import { useState } from "react";
import Avatar from "./ui/Avatar.jsx";
import { toggleLikeApi } from "../api/like.api.js";

const formatDuration = (secs) => {
  if (!secs || isNaN(secs) || secs < 0) return null;
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
};

const VideoCard = ({ video, onDelete }) => {
  const [liked, setLiked] = useState(video.isLiked || false);
  const [likeCount, setLikeCount] = useState(video.likesCount || 0);
  const [likeLoading, setLikeLoading] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleLike = async (e) => {
    e.preventDefault();
    if (likeLoading) return;
    setLikeLoading(true);
    try {
      const res = await toggleLikeApi(video._id, "Video");
      setLiked(res.data.data.isLiked);
      setLikeCount((prev) => (res.data.data.isLiked ? prev + 1 : prev - 1));
    } catch (err) {
      console.log("[VideoCard] like failed:", err.response?.data);
    } finally {
      setLikeLoading(false);
    }
  };

  const durationLabel = formatDuration(video.duration);

  return (
    <Link to={`/videos/${video._id}`} className="group block">
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#131a2a] shadow-md shadow-black/20 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/30">
        <div className="relative aspect-video overflow-hidden bg-slate-950">
          {video.thumbnail && !imgError ? (
            <img
              src={video.thumbnail}
              alt={video.title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <svg className="h-12 w-12 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          )}

          <div className="absolute inset-0 flex items-center justify-center bg-black/10 transition-colors group-hover:bg-black/25">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/85 text-slate-900 shadow-lg transition-transform duration-300 group-hover:scale-105">
              <svg className="ml-0.5 h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </div>

          {durationLabel && (
            <span className="absolute bottom-3 right-3 rounded-lg bg-black/75 px-2 py-1 text-xs font-medium text-white">
              {durationLabel}
            </span>
          )}

          <span className="absolute left-3 top-3 rounded-full bg-black/65 px-2.5 py-1 text-xs font-medium text-white">
            {video.views ?? 0} views
          </span>
        </div>

        <div className="p-4">
          <div className="mb-3 flex items-center gap-2">
            <Avatar src={video.owner?.avatar} name={video.owner?.fullName} size="sm" />
            <span className="truncate text-sm text-slate-400">
              {video.owner?.username || "unknown"}
            </span>
            <span className="ml-auto text-xs text-slate-500">
              {video.createdAt ? new Date(video.createdAt).toLocaleDateString() : ""}
            </span>
          </div>

          <h3 className="mb-3 line-clamp-2 text-base font-semibold text-white">
            {video.title}
          </h3>

          <div className="flex items-center gap-4 border-t border-white/10 pt-3">
            <button
              onClick={handleLike}
              disabled={likeLoading}
              className={`flex items-center gap-1.5 text-sm transition-colors disabled:opacity-60 ${
                liked ? "text-red-400" : "text-slate-400 hover:text-red-400"
              }`}
            >
              <svg className={`h-4 w-4 transition-transform ${liked ? "scale-110" : ""}`} fill={liked ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              {likeCount}
            </button>

            <span className="flex items-center gap-1.5 text-sm text-slate-400">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              {video.commentsCount || 0}
            </span>

            {onDelete && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  onDelete(video._id);
                }}
                className="ml-auto text-sm text-red-400 transition hover:text-red-300"
              >
                Delete
              </button>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default VideoCard;