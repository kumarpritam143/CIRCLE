
import type {
  Request,
  Response,
  NextFunction,
} from "express";
import type { DecodedIdToken } from "firebase-admin/auth";

import { adminAuth } from "../config/firebaseAdmin.js";
import User from "../models/User.js";
import { HttpError } from "../utils/errors.js";

export const verifyFirebaseToken = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    // Check authorization header
    if (!authHeader?.startsWith("Bearer ")) {
      res.status(401).json({
        success: false,
        message: "Authentication token required",
      });
      return;
    }

    // Extract Firebase ID token
    const token = authHeader.split(" ")[1];

    if (!token) {
      res.status(401).json({
        success: false,
        message: "Invalid authentication token",
      });
      return;
    }

    // Verify Firebase ID token
    const decodedToken: DecodedIdToken = await adminAuth.verifyIdToken(token);

    // Make authenticated user available to routes
    res.locals.firebaseUser = decodedToken;

    next();

  } catch (error: unknown) {
    console.error("Firebase token verification failed:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      typeof error.code === "string" &&
      error.code.startsWith("auth/")
    ) {
      res.status(401).json({
        success: false,
        message: "Invalid or expired authentication token",
      });
      return;
    }

    next(error);
  }
};

export const loadCurrentUser = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const firebaseUser = res.locals.firebaseUser;
    if (!firebaseUser) {
      throw new HttpError(401, "Authentication required");
    }

    const user = await User.findOne({ firebaseUid: firebaseUser.uid });
    if (!user) {
      throw new HttpError(403, "Verify your Firebase account before accessing CIRCLE");
    }

    res.locals.currentUser = user;
    next();
  } catch (error) {
    next(error);
  }
};
