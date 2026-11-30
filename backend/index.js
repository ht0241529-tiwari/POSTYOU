// import dotenv from "dotenv"
// import { createServer } from "http"
// import { Server } from "socket.io"
// import connectDB from "./src/db/index.js"
// import { app } from "./src/app.js"

// dotenv.config({ path: "./.env" })

// // ─────────────────────────────────────────
// // HTTP Server — express ko wrap karo
// // Socket.io ko http server chahiye
// // directly express nahi chalega
// // ─────────────────────────────────────────
// const httpServer = createServer(app)

// // ─────────────────────────────────────────
// // Socket.io Setup
// // ─────────────────────────────────────────
// const io = new Server(httpServer, {
//   cors: {
//     origin:      process.env.CORS_ORIGIN,
//     credentials: true,
//   },
// })

// // io globally accessible karo
// // controllers mein: const io = req.app.get("io")
// app.set("io", io)

// // ─────────────────────────────────────────
// // Socket Events
// // ─────────────────────────────────────────
// io.on("connection", (socket) => {
//   console.log("User connected:", socket.id)

//   // user apne _id se room join karta hai
//   // taaki sirf usko notification jaaye
//   socket.on("join", (userId) => {
//     socket.join(userId)
//     console.log(`User ${userId} joined room`)
//   })

//   socket.on("disconnect", () => {
//     console.log("User disconnected:", socket.id)
//   })
// })

// // ─────────────────────────────────────────
// // DB Connect → Server Start
// // ─────────────────────────────────────────
// connectDB()
//   .then(() => {
//     httpServer.listen(process.env.PORT || 8000, () => {
//       console.log(`Server running on port: ${process.env.PORT || 8000}`)
//     })
//   })
//   .catch((error) => {
//     console.log("MongoDB connection failed:", error)
//     process.exit(1)
//   })

// export { io }


// ─────────────────────────────────────────
// IMPORTANT: Ye SABSE PEHLA import hona chahiye
// Ye khud .env file load kar deta hai
// Kisi bhi doosre import se pehle hona zaroori hai
// warna un files ke top-level code (jaise cloudinary.config())
// env variables load hone se pehle chal jaate hain
// ─────────────────────────────────────────
import "dotenv/config"

import { createServer } from "http"
import { Server } from "socket.io"
import connectDB from "./src/db/index.js"
import { app } from "./src/app.js"

// ─────────────────────────────────────────
// HTTP Server — express ko wrap karo
// ─────────────────────────────────────────
const httpServer = createServer(app)

// ─────────────────────────────────────────
// Socket.io Setup
// ─────────────────────────────────────────
const io = new Server(httpServer, {
  cors: {
    origin:      process.env.CORS_ORIGIN,
    credentials: true,
  },
})

app.set("io", io)

io.on("connection", (socket) => {
  console.log("User connected:", socket.id)

  socket.on("join", (userId) => {
    socket.join(userId)
    console.log(`User ${userId} joined room`)
  })

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id)
  })
})

// ─────────────────────────────────────────
// DB Connect → Server Start
// ─────────────────────────────────────────
connectDB()
  .then(() => {
    httpServer.listen(process.env.PORT || 8000, () => {
      console.log(`Server running on port: ${process.env.PORT || 8000}`)
    })
  })
  .catch((error) => {
    console.log("MongoDB connection failed:", error)
    process.exit(1)
  })

export { io }
