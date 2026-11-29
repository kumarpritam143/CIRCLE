import { Router } from "express";
import {
  connectToUser,
  disconnectFromUser,
  readConnections,
  readIncomingLikes,
  respondToConnection,
} from "../controllers/connection.controller.js";
import { asyncHandler } from "../utils/errors.js";

const router = Router();

router.get("/", asyncHandler(readConnections));
router.get("/likes", asyncHandler(readIncomingLikes));
router.post("/:userId", asyncHandler(connectToUser));
router.patch("/:connectionId", asyncHandler(respondToConnection));
router.delete("/:userId", asyncHandler(disconnectFromUser));

export default router;
