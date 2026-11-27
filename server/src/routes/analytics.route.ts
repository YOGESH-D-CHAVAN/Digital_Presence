import { Router, Request, Response } from "express";
import { readDb, writeDb, VisitLog } from "../utils/jsonDb";
import { ApiResponse } from "../utils/apiResponse";
import { requireAdmin } from "../middleware/auth";
import { cloudinaryService } from "../services/cloudinary.service";

const router = Router();

function getClientIp(req: Request): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string") {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || req.socket.remoteAddress || "unknown";
}

// Public: Track website visit
router.post("/visit", (req: Request, res: Response) => {
  const { page, referrer } = req.body || {};
  const db = readDb();

  const visit: VisitLog = {
    id: `vis-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    page: page ? String(page) : "/",
    ipAddress: getClientIp(req),
    userAgent: req.headers["user-agent"] || "unknown",
    referrer: referrer ? String(referrer) : "Direct",
    visitedAt: new Date().toISOString(),
  };

  db.visitLogs.unshift(visit);
  // Keep latest 500 visit logs to avoid unbounded growth
  if (db.visitLogs.length > 500) {
    db.visitLogs = db.visitLogs.slice(0, 500);
  }
  writeDb(db);

  res.status(201).json(ApiResponse.success({ id: visit.id }, "Visit recorded"));
});

// Admin: Full analytics dashboard (visitors + resource downloads + cloudinary status)
router.get("/", requireAdmin, (_req: Request, res: Response) => {
  const db = readDb();

  const uniqueVisitorIps = new Set(db.visitLogs.map((v) => v.ipAddress)).size;

  res.status(200).json(
    ApiResponse.success(
      {
        summary: {
          totalVisits: db.visitLogs.length,
          uniqueVisitors: uniqueVisitorIps,
          totalDownloads: db.downloadLogs.length,
          totalResources: db.resources.length,
          totalAchievements: db.achievements.length,
          totalTags: db.tags.length,
          cloudinaryConfigured: cloudinaryService.isConfigured(),
        },
        downloadLogs: db.downloadLogs,
        visitLogs: db.visitLogs,
      },
      "Analytics retrieved successfully"
    )
  );
});

export default router;
