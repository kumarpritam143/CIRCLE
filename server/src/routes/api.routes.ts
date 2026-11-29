import { Router } from "express";
import authRoutes from "./auth.routes.js";
import connectionRoutes from "./connection.routes.js";
import dashboardRoutes from "./dashboard.routes.js";
import messageRoutes from "./message.routes.js";
import momentRoutes from "./moment.routes.js";
import notificationRoutes from "./notification.routes.js";
import planRoutes from "./plan.routes.js";
import userRoutes from "./user.routes.js";
import { loadCurrentUser, verifyFirebaseToken } from "../middleware/auth.middleware.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/users", verifyFirebaseToken, loadCurrentUser, userRoutes);
router.use("/dashboard", verifyFirebaseToken, loadCurrentUser, dashboardRoutes);
router.use("/connections", verifyFirebaseToken, loadCurrentUser, connectionRoutes);
router.use("/plans", verifyFirebaseToken, loadCurrentUser, planRoutes);
router.use("/moments", verifyFirebaseToken, loadCurrentUser, momentRoutes);
router.use("/messages", verifyFirebaseToken, loadCurrentUser, messageRoutes);
router.use("/notifications", verifyFirebaseToken, loadCurrentUser, notificationRoutes);

export default router;
