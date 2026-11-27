import { Router, Request, Response, NextFunction } from "express";
import { readDb, writeDb, Inquiry } from "../utils/jsonDb";
import { ApiResponse } from "../utils/apiResponse";
import { ApiError } from "../utils/apiError";
import { requireAdmin } from "../middleware/auth";

const router = Router();

// Public: Submit contact message, office hours request, or missing notes request
router.post("/", (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, subject, message, type, preferredSlot } = req.body;
    if (!name || !email || !message) {
      throw new ApiError(400, "Name, email, and message are required");
    }
    const validType =
      type === "resource_request" || type === "office_hours" ? type : "contact";

    const db = readDb();
    const inquiry: Inquiry = {
      id: `inq-${Date.now()}`,
      name: String(name).trim(),
      email: String(email).trim(),
      subject: subject ? String(subject).trim() : "General Inquiry",
      message: String(message).trim(),
      type: validType,
      preferredSlot: preferredSlot ? String(preferredSlot).trim() : "",
      status: "new",
      createdAt: new Date().toISOString(),
    };
    db.inquiries.unshift(inquiry);
    writeDb(db);
    res.status(201).json(ApiResponse.success(inquiry, "Message submitted successfully"));
  } catch (error) {
    next(error);
  }
});

// Admin: View all inquiries
router.get("/", requireAdmin, (_req: Request, res: Response) => {
  const db = readDb();
  res.status(200).json(ApiResponse.success(db.inquiries, "Inquiries retrieved"));
});

// Admin: Mark reviewed
router.patch("/:id", requireAdmin, (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const db = readDb();
    const inquiry = db.inquiries.find((i) => i.id === id);
    if (!inquiry) throw new ApiError(404, "Inquiry not found");
    inquiry.status = req.body.status === "new" ? "new" : "reviewed";
    writeDb(db);
    res.status(200).json(ApiResponse.success(inquiry, "Inquiry updated"));
  } catch (error) {
    next(error);
  }
});

// Admin: Delete inquiry
router.delete("/:id", requireAdmin, (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const db = readDb();
    const idx = db.inquiries.findIndex((i) => i.id === id);
    if (idx === -1) throw new ApiError(404, "Inquiry not found");
    const [removed] = db.inquiries.splice(idx, 1);
    writeDb(db);
    res.status(200).json(ApiResponse.success(removed, "Inquiry deleted"));
  } catch (error) {
    next(error);
  }
});

export default router;
