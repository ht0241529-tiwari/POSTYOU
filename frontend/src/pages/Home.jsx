import { useEffect, useState, useCallback } from "react"
import Navbar from "../components/Navbar.jsx"
import PostCard from "../components/PostCard.jsx"
import VideoCard from "../components/VideoCard.jsx"
import SuggestedUsers from "../components/SuggestedUsers.jsx"
import { getGlobalFeedApi } from "../api/post.api.js"
import { getGlobalVideosApi } from "../api/video.api.js"

const Home = () => {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [error, setError] = useState("")

  const mergeUniqueByIdAndKind = (prev, next) => {
    const map = new Map()
    ;[...prev, ...next].forEach((item) => {
      map.set(`${item._kind}-${item._id}`, item)
    })

    return Array.from(map.values()).sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    )
  }

  const fetchFeed = useCallback(async (pageNum, signal) => {
    setLoading(true)
    setError("")

    try {
      console.log("[Home] fetching feed, page:", pageNum)
      const [postsRes, videosRes] = await Promise.all([
        getGlobalFeedApi(pageNum, 5),
        getGlobalVideosApi(pageNum, 5),
      ])

      if (signal?.cancelled) return

      const posts = (postsRes?.data?.data?.posts || []).map((p) => ({
        ...p,
        _kind: "post",
      }))

      const videos = (videosRes?.data?.data?.videos || []).map((v) => ({
        ...v,
        _kind: "video",
      }))

      const merged = [...posts, ...videos].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      )

      setItems((prev) =>
        pageNum === 1 ? merged : mergeUniqueByIdAndKind(prev, merged)
      )

      setHasMore(
        (postsRes?.data?.data?.totalPages || 0) > pageNum ||
          (videosRes?.data?.data?.totalPages || 0) > pageNum
      )
    } catch (err) {
      if (signal?.cancelled) return
      console.log("[Home] fetchFeed failed:", err?.response?.data)
      setError(err?.response?.data?.message || "Failed to load home feed")
    } finally {
      if (!signal?.cancelled) {
        setLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    const signal = { cancelled: false }
    fetchFeed(1, signal)

    return () => {
      signal.cancelled = true
    }
  }, [fetchFeed])

  const loadMore = async () => {
    if (loading || !hasMore) return
    const nextPage = page + 1
    setPage(nextPage)
    await fetchFeed(nextPage, { cancelled: false })
  }

  return (
    // FIX: pehle "bg-gray-950 text-gray-100" hardcoded tha — kabhi light
    // mode mein change nahi hota tha. Ab dono variants hain — light mode
    // pehle, dark: prefix ke baad
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors">
      <Navbar />

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:px-6">
        <section className="min-w-0">
          {/* FIX: header card — border, background, text sab ab dono modes mein sahi */}
          <div className="mb-5 rounded-2xl border border-gray-200 dark:border-white/10 bg-white dark:bg-gradient-to-br dark:from-gray-900 dark:to-gray-900/70 p-5 shadow-sm dark:shadow-lg dark:shadow-black/20">
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
              Home feed
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Latest posts and videos from the community.
            </p>
          </div>

          <div className="flex flex-col gap-5">
            {error ? (
              // FIX: error box — light mode mein bhi readable
              <div className="rounded-2xl border border-red-200 dark:border-red-500/20 bg-red-50 dark:bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-200">
                {error}
              </div>
            ) : loading && items.length === 0 ? (
              [1, 2, 3].map((i) => (
                // FIX: skeleton loader — dono modes mein visible
                <div
                  key={i}
                  className="h-64 animate-pulse rounded-2xl border border-gray-200 dark:border-white/10 bg-gray-100 dark:bg-gray-900/80 shadow-sm dark:shadow-md"
                />
              ))
            ) : items.length === 0 ? (
              // FIX: empty state box
              <div className="rounded-2xl border border-dashed border-gray-300 dark:border-white/10 bg-gray-50 dark:bg-gray-900/60 px-6 py-16 text-center">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  No posts yet. Be the first to share something.
                </p>
              </div>
            ) : (
              items.map((item) =>
                item._kind === "post" ? (
                  <PostCard key={`${item._kind}-${item._id}`} post={item} />
                ) : (
                  <VideoCard key={`${item._kind}-${item._id}`} video={item} />
                )
              )
            )}

            {hasMore && items.length > 0 && (
              <div className="flex justify-center pt-2">
                {/* FIX: load more button — light mode mein bhi sahi contrast */}
                <button
                  onClick={loadMore}
                  disabled={loading}
                  className="rounded-xl border border-gray-200 dark:border-white/10 bg-white dark:bg-gray-900 px-5 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-200 transition hover:-translate-y-0.5 hover:bg-gray-50 dark:hover:bg-gray-800 hover:shadow-md dark:hover:shadow-lg dark:hover:shadow-black/20 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? "Loading..." : "Load more"}
                </button>
              </div>
            )}
          </div>
        </section>

      <aside className="hidden lg:block">
  <div className="sticky top-24 max-h-[calc(100vh-6rem)] overflow-y-auto">
    <SuggestedUsers />
  </div>
</aside>
      </div>
    </div>
  )
}

export default Home
