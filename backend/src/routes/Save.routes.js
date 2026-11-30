import { Router } from "express"
import {
  toggleSave,
  getSavedItems,
} from "../controllers/save.controller.js"
import { verifyJWT } from "../middleware/auth.middleware.js"

const router = Router()

router.use(verifyJWT)

router.post("/", toggleSave)
router.get("/",  getSavedItems)

export default router