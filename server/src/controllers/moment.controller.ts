import { z } from "zod";
import type { Request, Response } from "express";
import {
  addMomentComment,
  createMoment,
  deleteMoment,
  deleteMomentComment,
  listMoments,
  setMomentLike,
  updateMoment,
} from "../services/moment.service.js";
import { getPathParam, requireCurrentUser, parseInput } from "../utils/errors.js";

const momentSchema = z.object({
  text: z.string().trim().min(1).max(280),
  imageURL: z.union([z.string().url().max(2048), z.literal("")]).optional(),
});
const momentUpdateSchema = momentSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  "Provide at least one moment field"
);
const likeSchema = z.object({ liked: z.boolean() });
const commentSchema = z.object({ text: z.string().trim().min(1).max(500) });
const limitSchema = z.object({ limit: z.coerce.number().int().min(1).max(100).default(30) });

export async function readMoments(req: Request, res: Response) {
  const { limit } = parseInput(limitSchema, req.query);
  const moments = await listMoments(requireCurrentUser(res), limit);
  res.json({ success: true, data: moments });
}

export async function createNewMoment(req: Request, res: Response) {
  const input = parseInput(momentSchema, req.body);
  const moment = await createMoment(requireCurrentUser(res), input);
  res.status(201).json({ success: true, data: moment });
}

export async function editMoment(req: Request, res: Response) {
  const changes = parseInput(momentUpdateSchema, req.body);
  const moment = await updateMoment(
    requireCurrentUser(res),
    getPathParam(req, "momentId"),
    changes
  );
  res.json({ success: true, data: moment });
}

export async function removeMoment(req: Request, res: Response) {
  await deleteMoment(requireCurrentUser(res), getPathParam(req, "momentId"));
  res.status(204).end();
}

export async function updateMomentLike(req: Request, res: Response) {
  const { liked } = parseInput(likeSchema, req.body);
  const moment = await setMomentLike(
    requireCurrentUser(res),
    getPathParam(req, "momentId"),
    liked
  );
  res.json({ success: true, data: moment });
}

export async function commentOnMoment(req: Request, res: Response) {
  const { text } = parseInput(commentSchema, req.body);
  const moment = await addMomentComment(
    requireCurrentUser(res),
    getPathParam(req, "momentId"),
    text
  );
  res.status(201).json({ success: true, data: moment });
}

export async function removeMomentComment(req: Request, res: Response) {
  await deleteMomentComment(
    requireCurrentUser(res),
    getPathParam(req, "momentId"),
    getPathParam(req, "commentId")
  );
  res.status(204).end();
}
