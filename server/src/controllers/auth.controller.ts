import type { Request, Response } from "express";
import { syncFirebaseUser } from "../services/auth.service.js";
import { HttpError, requireCurrentUser } from "../utils/errors.js";

export async function verifyAuth(_req: Request, res: Response) {
  const firebaseUser = res.locals.firebaseUser;
  if (!firebaseUser) throw new HttpError(401, "Authentication required");

  const user = await syncFirebaseUser(firebaseUser);
  res.status(200).json({
    success: true,
    message: "CIRCLE login successful",
    data: user,
  });
}

export async function getAuthenticatedProfile(_req: Request, res: Response) {
  res.json({ success: true, data: requireCurrentUser(res) });
}
