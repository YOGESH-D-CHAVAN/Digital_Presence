import { Request, Response } from "express";
import { ApiResponse } from "../utils/apiResponse";

export const getHealth = (_req: Request, res: Response) => {
  const healthData = {
    status: "healthy",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
  };

  res.status(200).json(ApiResponse.success(healthData, "Backend server is running smoothly"));
};
