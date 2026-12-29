import express from "express";
import { protectRoute } from "../middleware/protectRoute.js";
import {
  createSession,
  endSession,
  getActiveSessions,
  getMyRecentSessions,
  getSessionById,
  getSessionRecordings,
  joinSession,
} from "../controllers/sessionController.js";

import { syncEditor } from "../controllers/editorController.js";

const router = express.Router();
router.param("id", (req, res, next, id) => {
  if (!/^[a-f0-9]{24}$/i.test(id)) return res.status(404).json({ message: "Session not found" });
  next();
});
router.post("/:id/editor", protectRoute, syncEditor);

router.post("/", protectRoute, createSession);
router.get("/active", protectRoute, getActiveSessions);
router.get("/my-recent", protectRoute, getMyRecentSessions);

router.get("/:id/recordings", protectRoute, getSessionRecordings);
router.get("/:id", protectRoute, getSessionById);
router.post("/:id/join", protectRoute, joinSession);
router.post("/:id/end", protectRoute, endSession);

export default router;
