import { Router } from "express"
import {
  searchPosts,
  searchVideos,
  globalSearch,
} from "../controllers/search.controller.js"

const router = Router()

// ─────────────────────────────────────────
// ALL SEARCH ROUTES PUBLIC
// search karne ke liye login nahi chahiye
//
// Query params:
// ?q=react          → search keyword
// ?page=1&limit=10  → pagination
// ─────────────────────────────────────────
router.get("/",        globalSearch)    // /api/v1/search?q=react → posts+videos+users
router.get("/posts",   searchPosts)     // /api/v1/search/posts?q=react
router.get("/videos",  searchVideos)    // /api/v1/search/videos?q=mongodb

export default router
