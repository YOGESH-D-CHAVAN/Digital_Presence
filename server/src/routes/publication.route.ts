import { Router, Request, Response, NextFunction } from "express";
import { readDb, writeDb, Publication } from "../utils/jsonDb";
import { ApiResponse } from "../utils/apiResponse";
import { ApiError } from "../utils/apiError";
import { requireAdmin } from "../middleware/auth";

const router = Router();

router.get("/", (_req: Request, res: Response) => {
  const db = readDb();
  const sorted = [...db.publications].sort((a, b) => Number(b.year) - Number(a.year));
  res.status(200).json(ApiResponse.success(sorted, "Publications retrieved"));
});

router.post("/", requireAdmin, (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, authors, journal, year, doiUrl, abstract } = req.body;
    if (!title || !authors || !journal || !year) {
      throw new ApiError(400, "Title, authors, journal, and year are required");
    }
    const db = readDb();
    const pub: Publication = {
      id: `pub-${Date.now()}`,
      title: String(title).trim(),
      authors: String(authors).trim(),
      journal: String(journal).trim(),
      year: String(year).trim(),
      doiUrl: doiUrl ? String(doiUrl).trim() : "",
      abstract: abstract ? String(abstract).trim() : "",
      createdAt: new Date().toISOString(),
    };
    db.publications.unshift(pub);
    writeDb(db);
    res.status(201).json(ApiResponse.success(pub, "Publication added"));
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", requireAdmin, (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const db = readDb();
    const idx = db.publications.findIndex((p) => p.id === id);
    if (idx === -1) throw new ApiError(404, "Publication not found");
    const [removed] = db.publications.splice(idx, 1);
    writeDb(db);
    res.status(200).json(ApiResponse.success(removed, "Publication deleted"));
  } catch (error) {
    next(error);
  }
});

export default router;
