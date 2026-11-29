import { z } from "zod";
import type { Request, Response } from "express";
import {
  createPlan,
  deletePlan,
  getPlan,
  joinPlan,
  leavePlan,
  listPlans,
  updatePlan,
} from "../services/plan.service.js";
import { getPathParam, requireCurrentUser, parseInput } from "../utils/errors.js";

const planSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().max(1000).optional(),
  category: z.enum(["Social", "Photography", "Professional", "Sports", "Other"]).optional(),
  date: z.coerce.date(),
  location: z.string().trim().min(2).max(200),
  city: z.string().trim().min(2).max(100),
  capacity: z.coerce.number().int().min(2).max(500),
  imageURL: z.union([z.string().url().max(2048), z.literal("")]).optional(),
});

const planUpdateSchema = planSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  "Provide at least one plan field"
);
const planQuerySchema = z.object({
  category: z.enum(["Social", "Photography", "Professional", "Sports", "Other"]).optional(),
  search: z.string().trim().max(100).optional(),
  city: z.string().trim().max(100).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(30),
});

export async function readPlans(req: Request, res: Response) {
  const filters = parseInput(planQuerySchema, req.query);
  const plans = await listPlans(filters);
  res.json({ success: true, data: plans });
}

export async function readPlan(req: Request, res: Response) {
  const plan = await getPlan(getPathParam(req, "planId"));
  res.json({ success: true, data: plan });
}

export async function createNewPlan(req: Request, res: Response) {
  const input = parseInput(planSchema, req.body);
  const plan = await createPlan(requireCurrentUser(res), {
    ...input,
    category: input.category ?? "Social",
  });
  res.status(201).json({ success: true, data: plan });
}

export async function editPlan(req: Request, res: Response) {
  const changes = parseInput(planUpdateSchema, req.body);
  const plan = await updatePlan(requireCurrentUser(res), getPathParam(req, "planId"), changes);
  res.json({ success: true, data: plan });
}

export async function removePlan(req: Request, res: Response) {
  await deletePlan(requireCurrentUser(res), getPathParam(req, "planId"));
  res.status(204).end();
}

export async function joinCurrentPlan(req: Request, res: Response) {
  const plan = await joinPlan(requireCurrentUser(res), getPathParam(req, "planId"));
  res.json({ success: true, data: plan });
}

export async function leaveCurrentPlan(req: Request, res: Response) {
  const plan = await leavePlan(requireCurrentUser(res), getPathParam(req, "planId"));
  res.json({ success: true, data: plan });
}
