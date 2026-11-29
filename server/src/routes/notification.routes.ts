import { Router } from "express";
import {
  readAllNotifications,
  readNotifications,
  readOneNotification,
} from "../controllers/notification.controller.js";
import { asyncHandler } from "../utils/errors.js";

const router = Router();

router.get("/", asyncHandler(readNotifications));
router.patch("/read-all", asyncHandler(readAllNotifications));
router.patch("/:notificationId/read", asyncHandler(readOneNotification));

export default router;
