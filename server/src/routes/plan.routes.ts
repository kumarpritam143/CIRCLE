import { Router } from "express";
import {
  createNewPlan,
  editPlan,
  joinCurrentPlan,
  leaveCurrentPlan,
  readPlan,
  readPlans,
  removePlan,
} from "../controllers/plan.controller.js";
import { asyncHandler } from "../utils/errors.js";

const router = Router();

router.get("/", asyncHandler(readPlans));
router.post("/", asyncHandler(createNewPlan));
router.get("/:planId", asyncHandler(readPlan));
router.patch("/:planId", asyncHandler(editPlan));
router.delete("/:planId", asyncHandler(removePlan));
router.post("/:planId/join", asyncHandler(joinCurrentPlan));
router.delete("/:planId/join", asyncHandler(leaveCurrentPlan));

export default router;
