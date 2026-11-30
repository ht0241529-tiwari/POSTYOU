// import { useEffect, useState } from "react"
// import { Link } from "react-router-dom"
// import Navbar from "../components/Navbar.jsx"
// import Avatar from "../components/ui/Avatar.jsx"
// import { getNotificationsApi, markAllAsReadApi } from "../api/notification.api.js"

// const messages = {
//   like:    (sender) => `${sender} liked your post`,
//   comment: (sender) => `${sender} commented on your post`,
//   follow:  (sender) => `${sender} started following you`,
// }

// const Notifications = () => {
//   const [notifications, setNotifications] = useState([])
//   const [loading, setLoading] = useState(true)

//   useEffect(() => {
//     const fetchNotifs = async () => {
//       try {
//         const res = await getNotificationsApi()
//         setNotifications(res.data.data.notifications)
//         await markAllAsReadApi()   // page khulte hi sab read mark karo
//       } catch (err) {
//         console.error(err)
//       } finally {
//         setLoading(false)
//       }
//     }
//     fetchNotifs()
//   }, [])

//   return (
//     <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
//       <Navbar />

//       <div className="max-w-xl mx-auto px-4 py-6">
//         <h1 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
//           Notifications
//         </h1>

//         {loading ? (
//           <div className="flex flex-col gap-2">
//             {[1, 2, 3].map((i) => (
//               <div key={i} className="h-12 bg-white dark:bg-gray-900 rounded-lg animate-pulse" />
//             ))}
//           </div>
//         ) : notifications.length === 0 ? (
//           <p className="text-sm text-gray-400 text-center py-10">No notifications yet</p>
//         ) : (
//           <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl divide-y divide-gray-100 dark:divide-gray-800">
//             {notifications.map((n) => (
//               <Link
//                 key={n._id}
//                 to={n.type === "follow" ? `/profile/${n.sender.username}` : n.onModel === "Video" ? `/videos/${n.notifiableId?._id}` : `/posts/${n.notifiableId?._id}`}
//                 className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
//               >
//                 <Avatar src={n.sender?.avatar} name={n.sender?.fullName} size="md" />
//                 <p className="text-sm text-gray-700 dark:text-gray-300 flex-1">
//                   <span className="font-medium text-gray-900 dark:text-white">{n.sender?.username}</span>{" "}
//                   {messages[n.type] ? messages[n.type]("").trim() : "interacted with you"}
//                 </p>
//                 <span className="text-xs text-gray-400 flex-shrink-0">
//                   {new Date(n.createdAt).toLocaleDateString()}
//                 </span>
//               </Link>
//             ))}
//           </div>
//         )}
//       </div>
//     </div>
//   )
// }

// export default Notifications
import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import Navbar from "../components/Navbar.jsx"
import Avatar from "../components/ui/Avatar.jsx"
import { getNotificationsApi, markAllAsReadApi } from "../api/notification.api.js"

const messages = {
  like: "liked your post",
  comment: "commented on your post",
  follow: "started following you",
}

const Notifications = () => {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let cancelled = false

    const fetchNotifs = async () => {
      try {
        setLoading(true)
        setError("")

        const res = await getNotificationsApi()
        if (cancelled) return

        setNotifications(res.data.data.notifications || [])

        try {
          await markAllAsReadApi()
        } catch (markErr) {
          console.error("Failed to mark notifications as read", markErr)
        }
      } catch (err) {
        if (cancelled) return
        console.error(err)
        setError(err.response?.data?.message || "Failed to load notifications")
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchNotifs()

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <Navbar />

      <div className="max-w-xl mx-auto px-4 py-6">
        <h1 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Notifications
        </h1>

        {error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
            {error}
          </div>
        ) : loading ? (
          <div className="flex flex-col gap-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 bg-white dark:bg-gray-900 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-10">No notifications yet</p>
        ) : (
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl divide-y divide-gray-100 dark:divide-gray-800">
            {notifications.map((n) => (
              <Link
                key={n._id}
                to={
                  n.type === "follow"
                    ? `/profile/${n.sender.username}`
                    : n.onModel === "Video"
                    ? `/videos/${n.notifiableId?._id}`
                    : `/posts/${n.notifiableId?._id}`
                }
                className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <Avatar src={n.sender?.avatar} name={n.sender?.fullName} size="md" />
                <p className="text-sm text-gray-700 dark:text-gray-300 flex-1">
                  <span className="font-medium text-gray-900 dark:text-white">
                    {n.sender?.username}
                  </span>{" "}
                  {messages[n.type] || "interacted with you"}
                </p>
                <span className="text-xs text-gray-400 flex-shrink-0">
                  {new Date(n.createdAt).toLocaleDateString()}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Notifications