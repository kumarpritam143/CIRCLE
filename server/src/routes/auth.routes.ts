
import { Router } from "express";
import { verifyFirebaseToken } from "../middleware/auth.middleware.js";
import User from "../models/User.js";

const router = Router();

router.post("/verify", verifyFirebaseToken, async (req, res) => {
  try {
    const firebaseUser = res.locals.firebaseUser;

    const user = await User.findOneAndUpdate(
      { firebaseUid: firebaseUser.uid },
      {
        $set: {
          email: firebaseUser.email,
          displayName: firebaseUser.name || "",
          photoURL: firebaseUser.picture || "",
        },
        $setOnInsert: {
          firebaseUid: firebaseUser.uid,
        },
      },
      { returnDocument: "after", upsert: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "CIRCLE login successful",
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to save user profile",
    });
  }
});

export default router;
