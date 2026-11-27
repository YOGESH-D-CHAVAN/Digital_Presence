import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config";
import { ApiError } from "../utils/apiError";

export interface AuthRequest extends Request {
  admin?: { username: string };
}

export const requireAdmin = (req: AuthRequest, _res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new ApiError(401, "Unauthorized: Admin token required");
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, config.admin.jwtSecret) as { username: string };
    req.admin = decoded;
    next();
  } catch (error) {
    if (error instanceof ApiError) {
      next(error);
    } else {
      next(new ApiError(401, "Unauthorized: Invalid or expired admin token"));
    }
  }
};
