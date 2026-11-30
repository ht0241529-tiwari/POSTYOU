import express       from "express"
import cors          from "cors"
import cookieParser  from "cookie-parser"
import { globalErrorHandler } from "./middleware/error.middleware.js"
import authRouter         from "./routes/auth.routes.js"
import userRouter         from "./routes/user.routes.js"
import postRouter         from "./routes/post.routes.js"
import videoRouter        from "./routes/video.routes.js"
import followRouter       from "./routes/follow.routes.js"
import likeRouter         from "./routes/like.routes.js"
import commentRouter      from "./routes/comment.routes.js"
import saveRouter         from "./routes/save.routes.js"
import notificationRouter from "./routes/notification.routes.js"
import searchRouter       from "./routes/search.routes.js"

const app = express()

app.use(cors({
  origin: function (origin, callback) {
    if (!origin) return callback(null, true)
    const allowedOrigins = [
      process.env.CORS_ORIGIN,
      "http://localhost:5173",
      "http://localhost:3000",
    ]
    if (allowedOrigins.includes(origin)) {
      callback(null, true)
    } else {
      callback(new Error("Not allowed by CORS"))
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}))

app.use(express.json({ limit: "16kb" }))
app.use(express.urlencoded({ extended: true, limit: "16kb" }))
app.use(express.static("public"))
app.use(cookieParser())
app.use((req, res, next) => {
  console.log("Incoming Cookies:", req.cookies)
  next()
})

app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    status:  "ok",
    message: "PostYou server is running",
    time:    new Date().toISOString(),
  })
})

app.use("/api/v1/auth",          authRouter)
app.use("/api/v1/users",         userRouter)
app.use("/api/v1/posts",         postRouter)
app.use("/api/v1/videos",        videoRouter)
app.use("/api/v1/follows",       followRouter)
app.use("/api/v1/likes",         likeRouter)
app.use("/api/v1/comments",      commentRouter)
app.use("/api/v1/saves",         saveRouter)
app.use("/api/v1/notifications", notificationRouter)
app.use("/api/v1/search",        searchRouter)

app.use((req, res) => {
  res.status(404).json({
    statusCode: 404,
    message:    `Route ${req.originalUrl} not found`,
    success:    false,
  })
})

app.use(globalErrorHandler)

export { app }
