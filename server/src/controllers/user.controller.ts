import { z } from "zod";
import type { Request, Response } from "express";
import { getPathParam, requireCurrentUser, parseInput } from "../utils/errors.js";
import {
  discoverUsers,
  getProfile,
  getPublicProfile,
  updateProfile,
} from "../services/user.service.js";
import { getSettings, updateSettings } from "../services/settings.service.js";

const profileSchema = z.object({
  displayName: z.string().trim().min(1).max(100).optional(),
  bio: z.string().trim().max(500).optional(),
  city: z.string().trim().max(100).optional(),
  profession: z.string().trim().max(100).optional(),
  education: z.string().trim().max(150).optional(),
  interests: z.array(z.string().trim().min(1).max(50)).max(30).optional(),
  languages: z.array(z.string().trim().min(1).max(50)).max(15).optional(),
  lookingFor: z.string().trim().max(200).optional(),
  preferredMeetup: z.string().trim().max(200).optional(),
  availability: z.string().trim().max(100).optional(),
}).refine((value) => Object.keys(value).length > 0, "Provide at least one profile field");

const settingsSchema = z.object({
  notificationPreferences: z.object({
    matches: z.boolean().optional(),
    messages: z.boolean().optional(),
    followers: z.boolean().optional(),
    plans: z.boolean().optional(),
    email: z.boolean().optional(),
  }).partial().optional(),
  privacy: z.object({
    showOnline: z.boolean().optional(),
    publicProfile: z.boolean().optional(),
    showLocation: z.boolean().optional(),
    discoverable: z.boolean().optional(),
  }).partial().optional(),
  security: z.object({
    twoFactorEnabled: z.boolean().optional(),
    loginNotifications: z.boolean().optional(),
  }).partial().optional(),
  appearance: z.object({
    language: z.string().trim().min(2).max(40).optional(),
    theme: z.enum(["dark", "light", "system"]).optional(),
  }).partial().optional(),
}).refine((value) => Object.values(value).some((section) => section && Object.keys(section).length > 0),
  "Provide at least one settings field");

const discoverQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  interest: z.string().trim().max(50).optional(),
  onlineOnly: z.enum(["true", "false"]).default("false"),
  limit: z.coerce.number().int().min(1).max(100).default(30),
});

export async function readProfile(_req: Request, res: Response) {
  const user = await getProfile(requireCurrentUser(res));
  res.json({ success: true, data: user });
}

export async function editProfile(req: Request, res: Response) {
  const changes = parseInput(profileSchema, req.body);
  const user = await updateProfile(requireCurrentUser(res), changes);
  res.json({ success: true, data: user });
}

export async function readDiscover(req: Request, res: Response) {
  const query = parseInput(discoverQuerySchema, req.query);
  const users = await discoverUsers(requireCurrentUser(res), {
    search: query.search,
    interest: query.interest,
    onlineOnly: query.onlineOnly === "true",
    limit: query.limit,
  });
  res.json({ success: true, data: users });
}

export async function readPublicProfile(req: Request, res: Response) {
  const profile = await getPublicProfile(getPathParam(req, "userId"));
  res.json({ success: true, data: profile });
}

export async function readSettings(_req: Request, res: Response) {
  const settings = await getSettings(requireCurrentUser(res));
  res.json({ success: true, data: settings });
}

export async function editSettings(req: Request, res: Response) {
  const changes = parseInput(settingsSchema, req.body);
  const settings = await updateSettings(requireCurrentUser(res), changes);
  res.json({ success: true, data: settings });
}
