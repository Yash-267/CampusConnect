import express from "express";
import { validateProfileUpdate } from "./user.middleware.js";
import * as userController from "./user.controller.js";

const router = express.Router();

router.get("/me", userController.getMe);
router.get("/me/notifications", userController.getNotifications);
router.get("/me/dashboard", userController.getDashboard);
router.put("/profile", validateProfileUpdate, userController.updateProfile);

export default router;
