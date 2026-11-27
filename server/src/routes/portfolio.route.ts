import { Router, Request, Response, NextFunction } from "express";
import { getPortfolio, updatePortfolio } from "../controllers/portfolio.controller";
import { requireAdmin } from "../middleware/auth";
import { uploadImage, uploadDocument } from "../middleware/upload";
import { cloudinaryService } from "../services/cloudinary.service";
import { portfolioService } from "../services/portfolio.service";
import { ApiResponse } from "../utils/apiResponse";
import { ApiError } from "../utils/apiError";

const router = Router();

router.get("/", getPortfolio);
router.put("/", requireAdmin, updatePortfolio);

// Admin: Upload Hero Portrait to Cloudinary
router.post(
  "/portrait",
  requireAdmin,
  uploadImage.single("image"),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) throw new ApiError(400, "Portrait image is required");
      const uploadRes = await cloudinaryService.uploadFile(req.file, "profile", "image");
      const updated = portfolioService.updatePortfolio({
        hero: {
          ...portfolioService.getPortfolio().hero,
          heroImageUrl: uploadRes.url,
        },
      });
      res.status(200).json(ApiResponse.success(updated, "Portrait updated successfully"));
    } catch (error) {
      next(error);
    }
  }
);

// Admin: Upload CV PDF to Cloudinary
router.post(
  "/cv",
  requireAdmin,
  uploadDocument.single("file"),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) throw new ApiError(400, "CV document file is required");
      const uploadRes = await cloudinaryService.uploadFile(req.file, "cv", "raw");
      const updated = portfolioService.updatePortfolio({
        about: {
          ...portfolioService.getPortfolio().about,
          cvUrl: uploadRes.url,
        },
      });
      res.status(200).json(ApiResponse.success(updated, "CV uploaded successfully"));
    } catch (error) {
      next(error);
    }
  }
);

export default router;
