import { Request, Response } from "express";
import { portfolioService } from "../services/portfolio.service";
import { ApiResponse } from "../utils/apiResponse";

export const getPortfolio = (_req: Request, res: Response) => {
  const data = portfolioService.getPortfolio();
  res.status(200).json(ApiResponse.success(data, "Portfolio data retrieved successfully"));
};

export const updatePortfolio = (req: Request, res: Response) => {
  const updated = portfolioService.updatePortfolio(req.body);
  res.status(200).json(ApiResponse.success(updated, "Portfolio data updated successfully"));
};
