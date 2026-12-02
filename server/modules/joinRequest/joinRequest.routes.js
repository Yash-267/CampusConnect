import express from "express";
import {
  loadJoinRequestAndProject,
  requirePendingRequest,
  requireRequestProjectOwner,
  validateRequestId,
} from "./joinRequest.middleware.js";
import { acceptRequest, rejectRequest } from "./joinRequest.controller.js";

const router = express.Router();

const decisionChain = [
  validateRequestId,
  loadJoinRequestAndProject,
  requireRequestProjectOwner,
  requirePendingRequest,
];

router.put("/:id/accept", ...decisionChain, acceptRequest);
router.put("/:id/reject", ...decisionChain, rejectRequest);

export default router;
