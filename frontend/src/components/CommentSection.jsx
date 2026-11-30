import { useEffect, useState } from "react"
import Avatar from "./ui/Avatar.jsx"
import Button from "./ui/Button.jsx"
import { useAuth } from "../hooks/useAuth.js"
import {
  getPostCommentsApi, addCommentToPostApi,
  getVideoCommentsApi, addCommentToVideoApi,
  deleteCommentApi,
} from "../api/comment.api.js"

const MAX_LENGTH = 500   // backend Comment model bhi 500 hi allow karta hai

// ─────────────────────────────────────────
// CommentSection — reusable for Post AND Video
// targetType: "post" | "video"
// targetId: postId ya videoId
// ─────────────────────────────────────────
const CommentSection = ({ targetId, targetType }) => {
  const { user } = useAuth()
  const [comments, setComments]     = useState([])
  const [text, setText]             = useState("")
  const [loading, setLoading]       = useState(true)
  const [posting, setPosting]       = useState(false)
  const [deletingId, setDeletingId] = useState(null)   // FIX: per-comment delete loading
  const [error, setError]           = useState("")

  const fetchComments = async () => {
    setLoading(true)
    try {
      console.log(`[CommentSection] fetching comments for ${targetType}:`, targetId)
      const res = targetType === "post"
        ? await getPostCommentsApi(targetId)
        : await getVideoCommentsApi(targetId)
      setComments(res.data.data.comments)
    } catch (err) {
      console.log("[CommentSection] fetch failed:", err.response?.data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // DEBUG: agar targetId hi missing aaya (parent component se galat prop)
    if (!targetId) {
      console.log("[CommentSection] WARNING: targetId is missing — check parent component prop")
      return
    }
    fetchComments()
  }, [targetId, targetType])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) return

    setError("")
    setPosting(true)
    try {
      const res = targetType === "post"
        ? await addCommentToPostApi(targetId, trimmed)
        : await addCommentToVideoApi(targetId, trimmed)

      console.log("[CommentSection] comment added:", res.data.data._id)
      setComments((prev) => [res.data.data, ...prev])
      setText("")
    } catch (err) {
      console.log("[CommentSection] add comment failed:", err.response?.data)
      setError(err.response?.data?.message || "Failed to post comment")
    } finally {
      setPosting(false)
    }
  }

  const handleDelete = async (commentId) => {
    if (deletingId) return
    setDeletingId(commentId)
    try {
      await deleteCommentApi(commentId)
      console.log("[CommentSection] comment deleted:", commentId)
      setComments((prev) => prev.filter((c) => c._id !== commentId))
    } catch (err) {
      console.log("[CommentSection] delete failed:", err.response?.data)
    } finally {
      setDeletingId(null)
    }
  }

  const charsLeft = MAX_LENGTH - text.length

  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
        Comments ({comments.length})
      </h3>

      {/* Comment input */}
      <form onSubmit={handleSubmit} className="mb-4">
        <div className="flex items-center gap-2">
          <Avatar src={user?.avatar} name={user?.fullName} size="sm" />
          <input
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, MAX_LENGTH))}
            placeholder="Add a comment..."
            className="flex-1 h-9 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow"
          />
          <Button type="submit" size="sm" loading={posting} disabled={!text.trim()}>
            Post
          </Button>
        </div>
        {/* char counter — sirf tab dikhao jab limit ke paas ho, taaki UI clutter na ho */}
        {text.length > MAX_LENGTH - 50 && (
          <p className={`text-xs mt-1 ml-8 ${charsLeft < 0 ? "text-red-500" : "text-gray-400"}`}>
            {charsLeft} characters left
          </p>
        )}
        {error && (
          <p className="text-xs text-red-500 mt-1 ml-8">{error}</p>
        )}
      </form>

      {/* Comments list */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="flex gap-2">
              <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700 animate-pulse" />
              <div className="h-3 w-40 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
            </div>
          ))}
        </div>
      ) : comments.length === 0 ? (
        <p className="text-sm text-gray-400">No comments yet. Be the first!</p>
      ) : (
        <div className="flex flex-col gap-3">
          {comments.map((c) => (
            <div key={c._id} className="flex gap-2">
              <Avatar src={c.commentedBy?.avatar} name={c.commentedBy?.fullName} size="sm" />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {c.commentedBy?.username || "unknown"}
                  </span>
                  <span className="text-xs text-gray-400">
                    {new Date(c.createdAt).toLocaleDateString()}
                  </span>
                  {c.commentedBy?._id === user?._id && (
                    <button
                      onClick={() => handleDelete(c._id)}
                      disabled={deletingId === c._id}
                      className="text-xs text-red-500 hover:text-red-700 ml-auto disabled:opacity-50"
                    >
                      {deletingId === c._id ? "Deleting..." : "Delete"}
                    </button>
                  )}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300 break-words">{c.content}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default CommentSection
