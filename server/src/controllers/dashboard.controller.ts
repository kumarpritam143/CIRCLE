import type { Request, Response } from "express";
import { getDashboard } from "../services/dashboard.service.js";
import { requireCurrentUser } from "../utils/errors.js";

export async function readDashboard(_req: Request, res: Response) {
  const dashboard = await getDashboard(requireCurrentUser(res));
  res.json({ success: true, data: dashboard });
}
