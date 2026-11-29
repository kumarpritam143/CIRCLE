import { z } from "zod";
import type { Request, Response } from "express";
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../services/notification.service.js";
import { getPathParam, requireCurrentUser, parseInput } from "../utils/errors.js";

const notificationQuerySchema = z.object({
  unreadOnly: z.enum(["true", "false"]).default("false"),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export async function readNotifications(req: Request, res: Response) {
  const query = parseInput(notificationQuerySchema, req.query);
  const notifications = await listNotifications(
    requireCurrentUser(res),
    query.unreadOnly === "true",
    query.limit
  );
  res.json({ success: true, data: notifications });
}

export async function readOneNotification(req: Request, res: Response) {
  const notification = await markNotificationRead(
    requireCurrentUser(res),
    getPathParam(req, "notificationId")
  );
  res.json({ success: true, data: notification });
}

export async function readAllNotifications(_req: Request, res: Response) {
  const result = await markAllNotificationsRead(requireCurrentUser(res));
  res.json({ success: true, data: result });
}
