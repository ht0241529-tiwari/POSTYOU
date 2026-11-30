// export default SuggestedUsers
import { Link } from "react-router-dom"
import { useEffect, useState } from "react"
import Avatar from "./ui/Avatar.jsx"
import Button from "./ui/Button.jsx"
import { getSuggestedUsersApi } from "../api/user.api.js"
import { toggleFollowApi } from "../api/follow.api.js"

const INITIAL_VISIBLE = 5

const SuggestedUsers = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [followLoadingId, setFollowLoadingId] = useState(null)
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE)

useEffect(() => {
  const controller = new AbortController()

  const fetchSuggested = async () => {
    try {
      const res = await getSuggestedUsersApi({ signal: controller.signal })
      const fetchedUsers = (res?.data?.data || []).map((u) => ({
        ...u,
        isFollowing: Boolean(u.isFollowing),
      }))
      setUsers(fetchedUsers)
    } catch (err) {
      if (err.name === "CanceledError" || err.name === "AbortError") return
      console.log("[SuggestedUsers] fetch failed:", err.response?.data)
    } finally {
      if (!controller.signal.aborted) setLoading(false)
    }
  }

  fetchSuggested()

  return () => controller.abort()
}, [])

  const handleFollow = async (userId) => {
    if (followLoadingId) return
    setFollowLoadingId(userId)

    try {
      const res = await toggleFollowApi(userId)
      const isFollowing = Boolean(res?.data?.data?.isFollowing)

      console.log("[SuggestedUsers] follow toggled:", userId, "→", isFollowing)

      setUsers((prev) =>
        prev.map((u) =>
          u._id === userId ? { ...u, isFollowing } : u
        )
      )
    } catch (err) {
      console.log("[SuggestedUsers] follow failed:", err.response?.data)
    } finally {
      setFollowLoadingId(null)
    }
  }

  const visibleUsers = users.slice(0, visibleCount)
  const hasMore = visibleCount < users.length

  if (loading) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#131a2a]/95 p-5 shadow-lg shadow-black/20">
        <div className="mb-4">
          <div className="mb-2 h-5 w-36 animate-pulse rounded bg-gray-700" />
          <div className="h-3 w-40 animate-pulse rounded bg-gray-800" />
        </div>

        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-3 py-3">
            <div className="h-9 w-9 animate-pulse rounded-full bg-gray-700" />
            <div className="flex-1">
              <div className="mb-2 h-3 w-24 animate-pulse rounded bg-gray-700" />
              <div className="h-3 w-16 animate-pulse rounded bg-gray-800" />
            </div>
            <div className="h-8 w-20 animate-pulse rounded-lg bg-gray-800" />
          </div>
        ))}
      </div>
    )
  }

  if (users.length === 0) {
    return (
      <div className="rounded-2xl border border-white/10 bg-gray-900/80 p-4 shadow-lg shadow-black/20">
        <h3 className="mb-3 text-base font-semibold text-white">
          People to follow
        </h3>
        <p className="text-sm text-gray-400">No suggestions right now.</p>

        <div className="mt-5 border-t border-white/10 pt-4">
          <h4 className="text-sm font-medium text-white">Following</h4>
          <Link
            to="/feed"
            className="mt-2 inline-flex text-sm font-medium text-indigo-400 hover:text-indigo-300"
          >
            View people you follow
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-gray-900/80 p-4 shadow-lg shadow-black/20">
      <div className="mb-5">
  <h3 className="text-lg font-semibold text-white">People to follow</h3>
  <p className="mt-1 text-sm text-slate-400">
    Discover people you may know.
   </p>
</div>

      <div className="flex flex-col">
        {visibleUsers.map((u) => (
          <div
          key={u._id}
          className="flex items-center gap-3 border-b border-white/10 py-4 last:border-none"
          >
            <Link to={`/profile/${u.username}`} className="shrink-0">
              <Avatar src={u.avatar} name={u.fullName} size="sm" />
            </Link>

            <Link to={`/profile/${u.username}`} className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">
                {u.fullName}
              </p>
              <p className="truncate text-xs text-gray-400">@{u.username}</p>
            </Link>

            <Button
              size="sm"
              variant={u.isFollowing ? "secondary" : "primary"}
              loading={followLoadingId === u._id}
              onClick={() => handleFollow(u._id)}
            >
              {u.isFollowing ? "Following" : "Follow"}
            </Button>
          </div>
        ))}
      </div>

      {hasMore && (
        <button
          type="button"
          onClick={() => setVisibleCount((prev) => prev + INITIAL_VISIBLE)}
          className="mt-4 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm font-medium text-indigo-400 transition hover:bg-white/10 hover:text-indigo-300"
        >
          See more
        </button>
      )}

      <div className="mt-6 border-t border-white/10 pt-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-medium text-white">Following</h4>
            <p className="mt-1 text-xs text-gray-400">
              See posts from people you already follow.
            </p>
          </div>

          <Link
            to="/feed"
            className="shrink-0 text-sm font-medium text-indigo-400 hover:text-indigo-300"
          >
            View all
          </Link>
        </div>
      </div>
    </div>
  )
}

export default SuggestedUsers