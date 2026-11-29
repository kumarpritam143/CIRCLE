
import { Router } from "express";
import { verifyFirebaseToken } from "../middleware/auth.middleware.js";
import { asyncHandler } from "../utils/errors.js";
import { verifyAuth } from "../controllers/auth.controller.js";

const router = Router();

router.post("/verify", verifyFirebaseToken, asyncHandler(verifyAuth));

export default router;
