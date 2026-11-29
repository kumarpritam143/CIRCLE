import { z } from "zod";
import type { Request, Response } from "express";
import {
  listConversations,
  listMessages,
  sendMessage,
} from "../services/message.service.js";
import { getPathParam, requireCurrentUser, parseInput } from "../utils/errors.js";

const messageSchema = z.object({
  text: z.string().trim().min(1).max(2000),
});
const limitSchema = z.object({
  limit: z.coerce.number().int().min(1).max(200).default(100),
});

export async function readConversations(_req: Request, res: Response) {
  const conversations = await listConversations(requireCurrentUser(res));
  res.json({ success: true, data: conversations });
}

export async function readMessages(req: Request, res: Response) {
  const { limit } = parseInput(limitSchema, req.query);
  const messages = await listMessages(
    requireCurrentUser(res),
    getPathParam(req, "conversationId"),
    limit
  );
  res.json({ success: true, data: messages });
}

export async function createMessage(req: Request, res: Response) {
  const { text } = parseInput(messageSchema, req.body);
  const message = await sendMessage(
    requireCurrentUser(res),
    getPathParam(req, "conversationId"),
    text
  );
  res.status(201).json({ success: true, data: message });
}
