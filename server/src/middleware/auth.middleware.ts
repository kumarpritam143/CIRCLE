
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import { adminAuth } from "../config/firebaseAdmin.js";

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
    const decodedToken = await adminAuth.verifyIdToken(token);

    // Make authenticated user available to routes
    res.locals.firebaseUser = decodedToken;

    next();

  } catch (error) {
    console.error("Firebase token verification failed:", error);

    res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token",
    });
  }
};
