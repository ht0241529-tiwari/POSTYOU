import { Router } from "express"
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} from "../controllers/notification.controller.js"
import { verifyJWT } from "../middleware/auth.middleware.js"

const router = Router()

// ─────────────────────────────────────────
// ALL NOTIFICATION ROUTES PROTECTED
// notifications personal hoti hain
// ─────────────────────────────────────────
router.get   ("/",                        verifyJWT, getNotifications)
router.patch ("/mark-all-read",           verifyJWT, markAllAsRead)         // specific se pehle
router.patch ("/:notificationId/read",    verifyJWT, markAsRead)
router.delete("/:notificationId",         verifyJWT, deleteNotification)

export default router
