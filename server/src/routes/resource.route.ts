import { Router, Request, Response, NextFunction } from "express";
import path from "path";
import { readDb, writeDb, Resource, DownloadLog } from "../utils/jsonDb";
import { ApiResponse } from "../utils/apiResponse";
import { ApiError } from "../utils/apiError";
import { requireAdmin } from "../middleware/auth";
import { uploadDocument } from "../middleware/upload";
import { cloudinaryService } from "../services/cloudinary.service";

const router = Router();

function getClientIp(req: Request): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string") {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || req.socket.remoteAddress || "unknown";
}

// Public: List resources with optional ?tag= and ?search= filtering
router.get("/", (req: Request, res: Response) => {
  const db = readDb();
  let list = [...db.resources].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const tagFilter = req.query.tag ? String(req.query.tag).trim().toLowerCase() : "";
  const searchFilter = req.query.search ? String(req.query.search).trim().toLowerCase() : "";

  if (tagFilter && tagFilter !== "all") {
    list = list.filter((r) => r.tags.some((t) => t.toLowerCase() === tagFilter));
  }

  if (searchFilter) {
    list = list.filter(
      (r) =>
        r.title.toLowerCase().includes(searchFilter) ||
        r.description.toLowerCase().includes(searchFilter) ||
        r.tags.some((t) => t.toLowerCase().includes(searchFilter))
    );
  }

  res.status(200).json(ApiResponse.success(list, "Resources retrieved successfully"));
});

// Sample document fallback endpoint for pre-seeded demo items
router.get("/sample/:filename", (req: Request, res: Response) => {
  const filename = Array.isArray(req.params.filename)
    ? req.params.filename[0]
    : req.params.filename;
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="${filename.replace(".pdf", ".txt")}"`);
  res.send(
    `Sample Lecture Resource: ${filename}\n\nUploaded via Professor Digital Presence Portal.\nUpload real PDFs, DOCX, or PPTX files from the Admin Dashboard (/admin) to store them on Cloudinary.`
  );
});

// Admin: Upload a document resource to Cloudinary
router.post(
  "/",
  requireAdmin,
  uploadDocument.single("file"),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { title, description, tags } = req.body;
      if (!title || !description) {
        throw new ApiError(400, "Title and description are required");
      }
      if (!req.file) {
        throw new ApiError(400, "Document file is required");
      }

      let parsedTags: string[] = [];
      if (tags) {
        if (Array.isArray(tags)) {
          parsedTags = tags.map((t) => String(t).trim()).filter(Boolean);
        } else {
          try {
            const json = JSON.parse(String(tags));
            parsedTags = Array.isArray(json)
              ? json.map((t) => String(t).trim()).filter(Boolean)
              : [String(tags).trim()];
          } catch {
            parsedTags = String(tags)
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean);
          }
        }
      }

      const uploadRes = await cloudinaryService.uploadFile(req.file, "resources", "raw");
      const ext = path.extname(req.file.originalname).replace(".", "").toUpperCase() || "DOC";

      const db = readDb();
      const newResource: Resource = {
        id: `res-${Date.now()}`,
        title: String(title).trim(),
        description: String(description).trim(),
        tags: parsedTags,
        fileUrl: uploadRes.url,
        fileName: req.file.originalname,
        fileType: ext,
        fileSize: req.file.size,
        cloudinaryPublicId: uploadRes.publicId,
        downloadsCount: 0,
        createdAt: new Date().toISOString(),
      };

      db.resources.unshift(newResource);
      writeDb(db);

      res.status(201).json(
        ApiResponse.success(
          { ...newResource, storageProvider: uploadRes.provider },
          "Resource uploaded successfully"
        )
      );
    } catch (error) {
      next(error);
    }
  }
);

// Public: Record student download & return file URL
router.post("/:id/download", (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const { studentName, studentEmail, rollNumber } = req.body;

    if (!studentName || !studentEmail) {
      throw new ApiError(400, "Please provide your name and email to download this resource");
    }

    const db = readDb();
    const resource = db.resources.find((r) => r.id === id);
    if (!resource) {
      throw new ApiError(404, "Resource not found");
    }

    resource.downloadsCount = (resource.downloadsCount || 0) + 1;

    const log: DownloadLog = {
      id: `dl-${Date.now()}`,
      resourceId: resource.id,
      resourceTitle: resource.title,
      studentName: String(studentName).trim(),
      studentEmail: String(studentEmail).trim(),
      rollNumber: rollNumber ? String(rollNumber).trim() : "",
      ipAddress: getClientIp(req),
      userAgent: req.headers["user-agent"] || "unknown",
      downloadedAt: new Date().toISOString(),
    };

    db.downloadLogs.unshift(log);
    writeDb(db);

    res.status(200).json(
      ApiResponse.success(
        { fileUrl: resource.fileUrl, fileName: resource.fileName, downloadsCount: resource.downloadsCount },
        "Download recorded"
      )
    );
  } catch (error) {
    next(error);
  }
});

// Admin: Delete resource
router.delete("/:id", requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const db = readDb();
    const index = db.resources.findIndex((r) => r.id === id);
    if (index === -1) {
      throw new ApiError(404, "Resource not found");
    }

    const [removed] = db.resources.splice(index, 1);
    writeDb(db);

    if (removed.cloudinaryPublicId) {
      await cloudinaryService.deleteFile(removed.cloudinaryPublicId, "raw");
    }

    res.status(200).json(ApiResponse.success(removed, "Resource deleted successfully"));
  } catch (error) {
    next(error);
  }
});

export default router;
