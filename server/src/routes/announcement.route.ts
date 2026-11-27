import { Router, Request, Response, NextFunction } from "express";
import { readDb, writeDb, Announcement } from "../utils/jsonDb";
import { ApiResponse } from "../utils/apiResponse";
import { ApiError } from "../utils/apiError";
import { requireAdmin } from "../middleware/auth";

const router = Router();

router.get("/", (_req: Request, res: Response) => {
  const db = readDb();
  const sorted = [...db.announcements].sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
  res.status(200).json(ApiResponse.success(sorted, "Announcements retrieved"));
});

router.post("/", requireAdmin, (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, message, tag, isPinned } = req.body;
    if (!title || !message) {
      throw new ApiError(400, "Title and message are required");
    }
    const db = readDb();
    const item: Announcement = {
      id: `ann-${Date.now()}`,
      title: String(title).trim(),
      message: String(message).trim(),
      tag: tag ? String(tag).trim() : "Notice",
      isPinned: Boolean(isPinned),
      createdAt: new Date().toISOString(),
    };
    db.announcements.unshift(item);
    writeDb(db);
    res.status(201).json(ApiResponse.success(item, "Announcement posted"));
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", requireAdmin, (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const db = readDb();
    const idx = db.announcements.findIndex((a) => a.id === id);
    if (idx === -1) throw new ApiError(404, "Announcement not found");
    const [removed] = db.announcements.splice(idx, 1);
    writeDb(db);
    res.status(200).json(ApiResponse.success(removed, "Announcement deleted"));
  } catch (error) {
    next(error);
  }
});

export default router;
