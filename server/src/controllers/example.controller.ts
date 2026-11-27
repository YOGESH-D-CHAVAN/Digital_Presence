import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { exampleService } from "../services/example.service";
import { ApiResponse } from "../utils/apiResponse";
import { ApiError } from "../utils/apiError";

const createItemSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
});

export const getItems = (_req: Request, res: Response) => {
  const items = exampleService.getAll();
  res.status(200).json(ApiResponse.success(items, "Items retrieved successfully"));
};

export const getItemById = (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const item = exampleService.getById(id);
    if (!item) {
      throw new ApiError(404, `Item with id ${id} not found`);
    }
    res.status(200).json(ApiResponse.success(item, "Item retrieved successfully"));
  } catch (error) {
    next(error);
  }
};

export const createItem = (req: Request, res: Response, next: NextFunction) => {
  try {
    const parseResult = createItemSchema.safeParse(req.body);
    if (!parseResult.success) {
      const errorMsg = parseResult.error.errors.map((e) => e.message).join(", ");
      throw new ApiError(400, errorMsg);
    }

    const { title, description } = parseResult.data;
    const newItem = exampleService.create(title, description);
    res.status(201).json(ApiResponse.success(newItem, "Item created successfully"));
  } catch (error) {
    next(error);
  }
};
