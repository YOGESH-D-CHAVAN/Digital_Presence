import { Router } from "express";
import healthRoutes from "./health.route";
import exampleRoutes from "./example.route";
import portfolioRoutes from "./portfolio.route";
import authRoutes from "./auth.route";
import achievementRoutes from "./achievement.route";
import tagRoutes from "./tag.route";
import resourceRoutes from "./resource.route";
import analyticsRoutes from "./analytics.route";
import announcementRoutes from "./announcement.route";
import publicationRoutes from "./publication.route";
import inquiryRoutes from "./inquiry.route";

const router = Router();

router.use("/health", healthRoutes);
router.use("/items", exampleRoutes);
router.use("/portfolio", portfolioRoutes);
router.use("/auth", authRoutes);
router.use("/achievements", achievementRoutes);
router.use("/tags", tagRoutes);
router.use("/resources", resourceRoutes);
router.use("/analytics", analyticsRoutes);
router.use("/announcements", announcementRoutes);
router.use("/publications", publicationRoutes);
router.use("/inquiries", inquiryRoutes);

export default router;
