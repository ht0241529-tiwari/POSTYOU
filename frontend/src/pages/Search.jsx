import { useState, useEffect, useCallback } from "react"
import { Link } from "react-router-dom"
import Navbar from "../components/Navbar.jsx"
import Avatar from "../components/ui/Avatar.jsx"
import Button from "../components/ui/Button.jsx"
import PostCard from "../components/PostCard.jsx"
import VideoCard from "../components/VideoCard.jsx"
import { globalSearchApi } from "../api/search.api.js"
import { toggleFollowApi } from "../api/follow.api.js"

const tabs = ["all", "posts", "videos", "people"]

const Search = () => {
  const [query, setQuery] = useState("")
  const [activeTab, setActiveTab] = useState("all")
  const [results, setResults] = useState({ posts: [], videos: [], users: [] })
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)

  const handleSearch = useCallback(async (e) => {
    e?.preventDefault()
    if (!query.trim()) return

    setLoading(true)
    setSearched(true)
    try {
      const res = await globalSearchApi(query)
      setResults(res.data.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [query])

  useEffect(() => {
    if (!query.trim()) return

    const timer = setTimeout(() => {
      handleSearch()
    }, 400)

    return () => clearTimeout(timer)
  }, [query, handleSearch])

  const handleFollow = async (userId) => {
    await toggleFollowApi(userId)
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />

      <div className="max-w-3xl mx-auto px-4 py-6">
        <h1 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Search
        </h1>

        <form onSubmit={handleSearch} className="flex gap-2 mb-4">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search posts, videos, people..."
            className="flex-1 h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <Button type="submit" loading={loading}>Search</Button>
        </form>

        <div className="flex gap-2 mb-5">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 text-sm rounded-lg capitalize transition-colors ${
                activeTab === tab
                  ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300"
                  : "bg-white dark:bg-gray-900 text-gray-500 border border-gray-200 dark:border-gray-800"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {!searched ? (
          <p className="text-sm text-gray-400 text-center py-16">
            Search for posts, videos, or people to get started
          </p>
        ) : (
          <div className="flex flex-col gap-6">
            {(activeTab === "all" || activeTab === "posts") && results.posts.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">Posts</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {results.posts.map((p) => (
                    <PostCard key={p._id} post={p} />
                  ))}
                </div>
              </div>
            )}

            {(activeTab === "all" || activeTab === "videos") && results.videos.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">Videos</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {results.videos.map((v) => (
                    <VideoCard key={v._id} video={v} />
                  ))}
                </div>
              </div>
            )}

            {(activeTab === "all" || activeTab === "people") && results.users.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">People</h3>
                <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl divide-y divide-gray-100 dark:divide-gray-800">
                  {results.users.map((u) => (
                    <div key={u._id} className="flex items-center gap-3 px-4 py-3">
                      <Link to={`/profile/${u.username}`}>
                        <Avatar src={u.avatar} name={u.fullName} size="md" />
                      </Link>
                      <Link to={`/profile/${u.username}`} className="flex-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {u.fullName}
                        </p>
                        <p className="text-xs text-gray-400">@{u.username}</p>
                      </Link>
                      <Button size="sm" variant="outline" onClick={() => handleFollow(u._id)}>
                        Follow
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!loading &&
              results.posts.length === 0 &&
              results.videos.length === 0 &&
              results.users.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-10">
                  No results found for "{query}"
                </p>
              )}
          </div>
        )}
      </div>
    </div>
  )
}

export default Search