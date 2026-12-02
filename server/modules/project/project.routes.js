import express from "express";
import {
  loadProject,
  requireProjectOwner,
  validateCreateProject,
  validateProjectId,
  validateUpdateProject,
} from "./project.middleware.js";
import * as projectController from "./project.controller.js";

const router = express.Router();

router.post("/", validateCreateProject, projectController.create);
router.get("/", projectController.list);
router.get("/:id", validateProjectId, projectController.getOne);
router.put(
  "/:id",
  validateProjectId,
  loadProject,
  requireProjectOwner("Only the owner can edit this project"),
  validateUpdateProject,
  projectController.update
);
router.post("/:id/join", validateProjectId, loadProject, projectController.join);
router.delete(
  "/:id/members/me",
  validateProjectId,
  loadProject,
  projectController.leave
);
router.get(
  "/:id/requests",
  validateProjectId,
  loadProject,
  requireProjectOwner("Only the owner can view join requests"),
  projectController.listRequests
);
router.delete(
  "/:id",
  validateProjectId,
  loadProject,
  requireProjectOwner("Only the owner can delete this project"),
  projectController.remove
);

export default router;
