import { io } from "socket.io-client"

// ─────────────────────────────────────────
// SOCKET INSTANCE — ek baar banao
//
// autoConnect: false kyun?
// App start hote hi connection nahi chahiye
// Sirf jab user login kare tab connect karo
// Bina login ke socket connect karna waste hai
// ─────────────────────────────────────────
const socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:8000", {
  autoConnect: false,       // manually connect karenge login ke baad
  withCredentials: true,    // cookies socket ke saath bhi bhejni hain
})

// Debug ke liye — development mein helpful
// Production mein ye console.log nahi dikhenge
if (import.meta.env.DEV) {
  socket.on("connect", () => {
    console.log("Socket connected:", socket.id)
  })
  socket.on("disconnect", () => {
    console.log("Socket disconnected")
  })
}

export default socket
