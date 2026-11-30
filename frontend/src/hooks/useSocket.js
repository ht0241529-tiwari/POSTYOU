import { useEffect, useState } from "react"
import socket from "../socket/socket.js"
import { useAuth } from "./useAuth.js"

// ─────────────────────────────────────────
// useSocket — Custom Hook
//
// YE HOOK KYA KARTA HAI:
// 1. User login kare → socket connect karo
// 2. Socket ke saath apna room join karo (userId se)
// 3. Real-time notifications suno
// 4. User logout kare → socket disconnect karo
// 5. Component unmount pe cleanup karo (memory leak avoid)
//
// YE HOOK KYUN CHAHIYE:
// Agar ye sab Navbar.jsx mein directly likhte
// toh component unmount pe cleanup nahi hoti
// aur memory leak ho jata
// Hook mein likhne se cleanup automatic hoti hai
// ─────────────────────────────────────────
export const useSocket = () => {
  const { user } = useAuth()

  const [notifications, setNotifications]   = useState([])
  const [unreadCount,   setUnreadCount]     = useState(0)

  useEffect(() => {
    // user login nahi hai → kuch mat karo
    if (!user?._id) return

    // ─────────────────────────────────────────
    // CONNECT + JOIN ROOM
    // socket.connect() → backend se connection banta hai
    // "join" event → apne userId ke room mein dakhil hote hain
    // Room matlab: sirf tujhe hi teri notifications milengi
    // ─────────────────────────────────────────
    socket.connect()
    socket.emit("join", user._id)

    // ─────────────────────────────────────────
    // NOTIFICATION SUNO
    // Backend sendNotification util se
    // io.to(userId).emit("notification", data) aata hai
    // Hum yahan sun ke state update karte hain
    // ─────────────────────────────────────────
    const handleNotification = (notification) => {
      setNotifications((prev) => [notification, ...prev])
      // naya notification list ke upar add karo
      setUnreadCount((prev) => prev + 1)
      // unread count badhao → Navbar pe bell icon mein dikhega
    }

    socket.on("notification", handleNotification)

    // ─────────────────────────────────────────
    // CLEANUP — bahut important
    // Jab user logout ho ya component unmount ho
    // tab ye sab hata do warna:
    // - same event pe multiple listeners ban jaate hain
    // - memory leak hota hai
    // - logout ke baad bhi notifications aati rehti hain
    // ─────────────────────────────────────────
    return () => {
      socket.off("notification", handleNotification)
      socket.disconnect()
    }
  }, [user?._id])
  // dependency: user._id change hone pe effect dobara chale
  // login → user._id milta hai → connect
  // logout → user._id null → cleanup

  // ─────────────────────────────────────────
  // MARK ALL READ — bell icon click pe
  // ─────────────────────────────────────────
  const clearUnreadCount = () => setUnreadCount(0)

  return {
    notifications,
    unreadCount,
    clearUnreadCount,
  }
}
