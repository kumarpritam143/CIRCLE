import { Router } from "express";
import {
  editProfile,
  editSettings,
  readDiscover,
  readProfile,
  readPublicProfile,
  readSettings,
} from "../controllers/user.controller.js";
import { asyncHandler } from "../utils/errors.js";

const router = Router();

router.get("/me", asyncHandler(readProfile));
router.patch("/me", asyncHandler(editProfile));
router.get("/me/settings", asyncHandler(readSettings));
router.patch("/me/settings", asyncHandler(editSettings));
router.get("/discover", asyncHandler(readDiscover));
router.get("/:userId", asyncHandler(readPublicProfile));

export default router;
