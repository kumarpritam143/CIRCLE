import { Router } from "express";
import {
  commentOnMoment,
  createNewMoment,
  editMoment,
  readMoments,
  removeMoment,
  removeMomentComment,
  updateMomentLike,
} from "../controllers/moment.controller.js";
import { asyncHandler } from "../utils/errors.js";

const router = Router();

router.get("/", asyncHandler(readMoments));
router.post("/", asyncHandler(createNewMoment));
router.patch("/:momentId", asyncHandler(editMoment));
router.delete("/:momentId", asyncHandler(removeMoment));
router.put("/:momentId/like", asyncHandler(updateMomentLike));
router.post("/:momentId/comments", asyncHandler(commentOnMoment));
router.delete("/:momentId/comments/:commentId", asyncHandler(removeMomentComment));

export default router;
