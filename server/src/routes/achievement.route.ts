import { Router, Request, Response, NextFunction } from "express";
import { readDb, writeDb, Achievement } from "../utils/jsonDb";
import { ApiResponse } from "../utils/apiResponse";
import { ApiError } from "../utils/apiError";
import { requireAdmin } from "../middleware/auth";
import { uploadImage } from "../middleware/upload";
import { cloudinaryService } from "../services/cloudinary.service";

const router = Router();

// Public: Get all achievements & felicitations
router.get("/", (_req: Request, res: Response) => {
  const db = readDb();
  const sorted = [...db.achievements].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  res.status(200).json(ApiResponse.success(sorted, "Achievements retrieved successfully"));
});

// Admin: Upload achievement/felicitation photo + details to Cloudinary
router.post(
  "/",
  requireAdmin,
  uploadImage.single("image"),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { title, description, category, date } = req.body;
      if (!title || !description) {
        throw new ApiError(400, "Title and description are required");
      }
      if (!req.file) {
        throw new ApiError(400, "Achievement/Felicitation photo is required");
      }

      const uploadRes = await cloudinaryService.uploadFile(req.file, "achievements", "image");

      const db = readDb();
      const newAchievement: Achievement = {
        id: `ach-${Date.now()}`,
        title: String(title).trim(),
        description: String(description).trim(),
        category: category ? String(category).trim() : "Achievement",
        date: date ? String(date).trim() : new Date().toISOString().split("T")[0],
        imageUrl: uploadRes.url,
        cloudinaryPublicId: uploadRes.publicId,
        createdAt: new Date().toISOString(),
      };

      db.achievements.unshift(newAchievement);
      writeDb(db);

      res.status(201).json(
        ApiResponse.success(
          { ...newAchievement, storageProvider: uploadRes.provider },
          "Achievement uploaded successfully"
        )
      );
    } catch (error) {
      next(error);
    }
  }
);

// Admin: Delete achievement
router.delete("/:id", requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const db = readDb();
    const index = db.achievements.findIndex((a) => a.id === id);
    if (index === -1) {
      throw new ApiError(404, "Achievement not found");
    }

    const [removed] = db.achievements.splice(index, 1);
    writeDb(db);

    if (removed.cloudinaryPublicId) {
      await cloudinaryService.deleteFile(removed.cloudinaryPublicId, "image");
    }

    res.status(200).json(ApiResponse.success(removed, "Achievement deleted successfully"));
  } catch (error) {
    next(error);
  }
});

export default router;
