import { Router } from "express";
import { readDashboard } from "../controllers/dashboard.controller.js";
import { asyncHandler } from "../utils/errors.js";

const router = Router();
router.get("/", asyncHandler(readDashboard));
export default router;
