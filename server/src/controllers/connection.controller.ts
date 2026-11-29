import { z } from "zod";
import type { Request, Response } from "express";
import {
  likeUser,
  listConnections,
  listIncomingLikes,
  removeConnection,
  respondToLike,
} from "../services/connection.service.js";
import { getPathParam, requireCurrentUser, parseInput } from "../utils/errors.js";

const responseSchema = z.object({ action: z.enum(["accept", "decline"]) });

export async function connectToUser(req: Request, res: Response) {
  const result = await likeUser(requireCurrentUser(res), getPathParam(req, "userId"));
  res.status(result.status === "pending" ? 201 : 200).json({ success: true, data: result });
}

export async function readConnections(_req: Request, res: Response) {
  const connections = await listConnections(requireCurrentUser(res));
  res.json({ success: true, data: connections });
}

export async function readIncomingLikes(_req: Request, res: Response) {
  const likes = await listIncomingLikes(requireCurrentUser(res));
  res.json({ success: true, data: likes });
}

export async function respondToConnection(req: Request, res: Response) {
  const { action } = parseInput(responseSchema, req.body);
  const result = await respondToLike(
    requireCurrentUser(res),
    getPathParam(req, "connectionId"),
    action
  );
  res.json({ success: true, data: result });
}

export async function disconnectFromUser(req: Request, res: Response) {
  await removeConnection(requireCurrentUser(res), getPathParam(req, "userId"));
  res.status(204).end();
}
