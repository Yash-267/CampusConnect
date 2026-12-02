import express from "express";
import { seedProjects } from "./dev.controller.js";

const router = express.Router();

// Endpoint: GET or POST /api/dev/seed-projects
router.all("/seed-projects", seedProjects);

export default router;
