import { Router, Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config";
import { ApiResponse } from "../utils/apiResponse";
import { ApiError } from "../utils/apiError";
import { requireAdmin, AuthRequest } from "../middleware/auth";

const router = Router();

router.post("/login", (req: Request, res: Response, next: NextFunction) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      throw new ApiError(400, "Username and password are required");
    }

    if (username !== config.admin.username || password !== config.admin.password) {
      throw new ApiError(401, "Invalid admin credentials");
    }

    const token = jwt.sign({ username }, config.admin.jwtSecret, { expiresIn: "7d" });
    res.status(200).json(ApiResponse.success({ token, username }, "Login successful"));
  } catch (error) {
    next(error);
  }
});

router.get("/verify", requireAdmin, (req: AuthRequest, res: Response) => {
  res.status(200).json(ApiResponse.success({ username: req.admin?.username }, "Token is valid"));
});

export default router;
