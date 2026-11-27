import { Router, Request, Response, NextFunction } from "express";
import { readDb, writeDb, Tag } from "../utils/jsonDb";
import { ApiResponse } from "../utils/apiResponse";
import { ApiError } from "../utils/apiError";
import { requireAdmin } from "../middleware/auth";

const router = Router();

// Public: Get all filter tags
router.get("/", (_req: Request, res: Response) => {
  const db = readDb();
  res.status(200).json(ApiResponse.success(db.tags, "Tags retrieved successfully"));
});

// Admin: Create a new filter tag
router.post("/", requireAdmin, (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name } = req.body;
    if (!name || !String(name).trim()) {
      throw new ApiError(400, "Tag name is required");
    }

    const cleanName = String(name).trim();
    const slug = cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const db = readDb();
    const exists = db.tags.some(
      (t) => t.name.toLowerCase() === cleanName.toLowerCase() || t.slug === slug
    );
    if (exists) {
      throw new ApiError(409, `Tag "${cleanName}" already exists`);
    }

    const newTag: Tag = {
      id: `tag-${Date.now()}`,
      name: cleanName,
      slug,
      createdAt: new Date().toISOString(),
    };

    db.tags.push(newTag);
    writeDb(db);

    res.status(201).json(ApiResponse.success(newTag, "Tag created successfully"));
  } catch (error) {
    next(error);
  }
});

// Admin: Delete a tag
router.delete("/:id", requireAdmin, (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const db = readDb();
    const index = db.tags.findIndex((t) => t.id === id);
    if (index === -1) {
      throw new ApiError(404, "Tag not found");
    }

    const [removed] = db.tags.splice(index, 1);
    writeDb(db);

    res.status(200).json(ApiResponse.success(removed, "Tag deleted successfully"));
  } catch (error) {
    next(error);
  }
});

export default router;
