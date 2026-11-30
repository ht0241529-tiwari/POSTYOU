// import { useEffect, useState } from "react"
// import { useParams } from "react-router-dom"
// import Navbar from "../components/Navbar.jsx"
// import Avatar from "../components/ui/Avatar.jsx"
// import Button from "../components/ui/Button.jsx"
// import PostCard from "../components/PostCard.jsx"
// import VideoCard from "../components/VideoCard.jsx"
// import { useAuth } from "../hooks/useAuth.js"
// import { getUserProfileApi } from "../api/user.api.js"
// import { toggleFollowApi } from "../api/follow.api.js"
// import { getUserPostsApi } from "../api/post.api.js"
// import { getUserVideosApi } from "../api/video.api.js"

// // ─────────────────────────────────────────
// // Profile — kisi bhi user ka profile page
// // username URL param se aata hai
// // ─────────────────────────────────────────
// const Profile = () => {
//   const { username } = useParams()
//   const { user: currentUser } = useAuth()

//   const [profile, setProfile]   = useState(null)
//   const [posts, setPosts]       = useState([])
//   const [videos, setVideos]     = useState([])
//   const [activeTab, setActiveTab] = useState("posts")
//   const [loading, setLoading]   = useState(true)
//   const [following, setFollowing] = useState(false)

//   useEffect(() => {
//     const fetchProfile = async () => {
//       setLoading(true)
//       try {
//         const res = await getUserProfileApi(username)
//         setProfile(res.data.data)
//         setFollowing(res.data.data.isFollowing)

//         const [postsRes, videosRes] = await Promise.all([
//           getUserPostsApi(res.data.data._id),
//           getUserVideosApi(res.data.data._id),
//         ])
//         setPosts(postsRes.data.data)
//         setVideos(videosRes.data.data)
//       } catch (err) {
//         console.error(err)
//       } finally {
//         setLoading(false)
//       }
//     }
//     fetchProfile()
//   }, [username])

//   const handleFollow = async () => {
//     await toggleFollowApi(profile._id)
//     setFollowing((prev) => !prev)
//     setProfile((prev) => ({
//       ...prev,
//       followersCount: following ? prev.followersCount - 1 : prev.followersCount + 1,
//     }))
//   }

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
//         <Navbar />
//         <div className="max-w-4xl mx-auto px-4 py-6">
//           <div className="h-40 bg-white dark:bg-gray-900 rounded-xl animate-pulse" />
//         </div>
//       </div>
//     )
//   }

//   if (!profile) return null

//   const isOwnProfile = profile._id === currentUser?._id

//   return (
//     <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
//       <Navbar />

//       <div className="max-w-4xl mx-auto px-4 py-6">

//         {/* Profile header */}
//         <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden mb-5">
//           <div className="h-20 bg-gradient-to-br from-indigo-100 to-indigo-300 dark:from-indigo-900 dark:to-indigo-700" />
//           <div className="px-5 pb-5">
//             <div className="flex items-end justify-between -mt-7 mb-3">
//               <Avatar src={profile.avatar} name={profile.fullName} size="xl" className="border-4 border-white dark:border-gray-900" />
//               {isOwnProfile ? (
//                 <Button variant="secondary" size="sm">Edit profile</Button>
//               ) : (
//                 <Button
//                   size="sm"
//                   variant={following ? "secondary" : "primary"}
//                   onClick={handleFollow}
//                 >
//                   {following ? "Following" : "Follow"}
//                 </Button>
//               )}
//             </div>

//             <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
//               {profile.fullName}
//             </h1>
//             <p className="text-sm text-gray-400 mb-1">@{profile.username}</p>
//             {profile.bio && (
//               <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">{profile.bio}</p>
//             )}

//             <div className="flex gap-5">
//               <div className="text-center">
//                 <p className="text-sm font-semibold text-gray-900 dark:text-white">{profile.postsCount}</p>
//                 <p className="text-xs text-gray-400">Posts</p>
//               </div>
//               <div className="text-center">
//                 <p className="text-sm font-semibold text-gray-900 dark:text-white">{profile.followersCount}</p>
//                 <p className="text-xs text-gray-400">Followers</p>
//               </div>
//               <div className="text-center">
//                 <p className="text-sm font-semibold text-gray-900 dark:text-white">{profile.followingCount}</p>
//                 <p className="text-xs text-gray-400">Following</p>
//               </div>
//             </div>
//           </div>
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
//           {activeTab === "posts" ? (
//             posts.length === 0 ? (
//               <p className="text-sm text-gray-400 col-span-full text-center py-10">No posts yet</p>
//             ) : (
//               posts.map((p) => <PostCard key={p._id} post={p} />)
//             )
//           ) : (
//             videos.length === 0 ? (
//               <p className="text-sm text-gray-400 col-span-full text-center py-10">No videos yet</p>
//             ) : (
//               videos.map((v) => <VideoCard key={v._id} video={v} />)
//             )
//           )}
//         </div>
//       </div>
//     </div>
//   )
// }

// export default Profile
import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import Navbar from "../components/Navbar.jsx"
import Avatar from "../components/ui/Avatar.jsx"
import Button from "../components/ui/Button.jsx"
import PostCard from "../components/PostCard.jsx"
import VideoCard from "../components/VideoCard.jsx"
import { useAuth } from "../hooks/useAuth.js"
import { getUserProfileApi, updateAccountApi, updateAvatarApi } from "../api/user.api.js"
import { toggleFollowApi } from "../api/follow.api.js"
import { getUserPostsApi } from "../api/post.api.js"
import { getUserVideosApi } from "../api/video.api.js"


// ─────────────────────────────────────────
// Profile — kisi bhi user ka profile page
// username URL param se aata hai
// ─────────────────────────────────────────
const Profile = () => {
  const { username } = useParams()
  const { user: currentUser } = useAuth()

  const [profile, setProfile] = useState(null)
  const [posts, setPosts] = useState([])
  const [videos, setVideos] = useState([])
  const [activeTab, setActiveTab] = useState("posts")
  const [loading, setLoading] = useState(true)
  const [following, setFollowing] = useState(false)

  const [isEditing, setIsEditing] = useState(false)
  const [editFullName, setEditFullName] = useState("")
  const [editBio, setEditBio] = useState("")
  const [newAvatarFile, setNewAvatarFile] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState("")

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true)
      try {
        const res = await getUserProfileApi(username)
        setProfile(res.data.data)
        setFollowing(res.data.data.isFollowing)

        const [postsRes, videosRes] = await Promise.all([
          getUserPostsApi(res.data.data._id),
          getUserVideosApi(res.data.data._id),
        ])
        setPosts(postsRes.data.data)
        setVideos(videosRes.data.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [username])

  useEffect(() => {
    if (!newAvatarFile) {
      setAvatarPreview("")
      return
    }

    const previewUrl = URL.createObjectURL(newAvatarFile)
    setAvatarPreview(previewUrl)

    return () => {
      URL.revokeObjectURL(previewUrl)
    }
  }, [newAvatarFile])

  const handleFollow = async () => {
    await toggleFollowApi(profile._id)
    setFollowing((prev) => !prev)
    setProfile((prev) => ({
      ...prev,
      followersCount: following ? prev.followersCount - 1 : prev.followersCount + 1,
    }))
  }

  const handleSaveProfile = async () => {
    try {
      let nextProfile = { ...profile }

      if (newAvatarFile) {
        const formData = new FormData()
        formData.append("avatar", newAvatarFile)

        const avatarRes = await updateAvatarApi(formData)
        const avatarData = avatarRes?.data?.data

        nextProfile = {
          ...nextProfile,
          avatar: avatarData?.avatar || nextProfile.avatar,
        }
      }

      const accountRes = await updateAccountApi({
        fullName: editFullName,
        bio: editBio,
      })

      const accountData = accountRes?.data?.data

      nextProfile = {
        ...nextProfile,
        fullName: accountData?.fullName || editFullName,
        bio: accountData?.bio || editBio,
      }

      setProfile(nextProfile)
      setIsEditing(false)
      setNewAvatarFile(null)
      setAvatarPreview("")
    } catch (err) {
      console.error(err)
    }
  }

  const handleCancelEdit = () => {
    setIsEditing(false)
    setEditFullName("")
    setEditBio("")
    setNewAvatarFile(null)
    setAvatarPreview("")
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="h-40 bg-white dark:bg-gray-900 rounded-xl animate-pulse" />
        </div>
      </div>
    )
  }

  if (!profile) return null

  const isOwnProfile = profile._id === currentUser?._id

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />

      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden mb-5">
          <div className="h-20 bg-gradient-to-br from-indigo-100 to-indigo-300 dark:from-indigo-900 dark:to-indigo-700" />

          <div className="px-5 pb-5">
            <div className="flex items-end justify-between -mt-7 mb-3">
              <Avatar
                src={avatarPreview || profile.avatar}
                name={profile.fullName}
                size="xl"
                className="border-4 border-white dark:border-gray-900"
              />

              {isOwnProfile ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setEditFullName(profile.fullName || "")
                    setEditBio(profile.bio || "")
                    setNewAvatarFile(null)
                    setAvatarPreview("")
                    setIsEditing(true)
                  }}
                >
                  Edit profile
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant={following ? "secondary" : "primary"}
                  onClick={handleFollow}
                >
                  {following ? "Following" : "Follow"}
                </Button>
              )}
            </div>

            <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
              {profile.fullName}
            </h1>

            <p className="text-sm text-gray-400 mb-1">@{profile.username}</p>

            {profile.bio && (
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                {profile.bio}
              </p>
            )}

            {isEditing && (
              <div className="mb-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950/40 p-4 space-y-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
                    Avatar
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setNewAvatarFile(e.target.files?.[0] || null)}
                    className="block w-full text-sm text-gray-600 dark:text-gray-300"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
                    Full name
                  </label>
                  <input
                    type="text"
                    value={editFullName}
                    onChange={(e) => setEditFullName(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-white outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">
                    Bio
                  </label>
                  <textarea
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    rows={3}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-white outline-none"
                  />
                </div>

                <div className="flex gap-2">
                  <Button size="sm" onClick={handleSaveProfile}>
                    Save
                  </Button>
                  <Button variant="secondary" size="sm" onClick={handleCancelEdit}>
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            <div className="flex gap-5">
              <div className="text-center">
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {profile.postsCount}
                </p>
                <p className="text-xs text-gray-400">Posts</p>
              </div>
              <div className="text-center">
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {profile.followersCount}
                </p>
                <p className="text-xs text-gray-400">Followers</p>
              </div>
              <div className="text-center">
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {profile.followingCount}
                </p>
                <p className="text-xs text-gray-400">Following</p>
              </div>
            </div>
          </div>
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeTab === "posts" ? (
            posts.length === 0 ? (
              <p className="text-sm text-gray-400 col-span-full text-center py-10">
                No posts yet
              </p>
            ) : (
              posts.map((p) => <PostCard key={p._id} post={p} />)
            )
          ) : videos.length === 0 ? (
            <p className="text-sm text-gray-400 col-span-full text-center py-10">
              No videos yet
            </p>
          ) : (
            videos.map((v) => <VideoCard key={v._id} video={v} />)
          )}
        </div>
      </div>
    </div>
  )
}

export default Profile