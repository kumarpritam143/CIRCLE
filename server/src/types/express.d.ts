import type { DecodedIdToken } from "firebase-admin/auth";
import type { HydratedDocument } from "mongoose";
import type { User } from "../models/User.js";

declare global {
  namespace Express {
    interface Locals {
      firebaseUser?: DecodedIdToken;
      currentUser?: HydratedDocument<User>;
    }
  }
}

export {};
