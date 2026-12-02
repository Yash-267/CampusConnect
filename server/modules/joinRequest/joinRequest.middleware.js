import mongoose from "mongoose";
import JoinRequest from "./joinRequest.model.js";
import Project from "../project/project.model.js";

export function validateRequestId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid join request ID" });
  }
  next();
}

export async function loadJoinRequestAndProject(req, res, next) {
  try {
    const joinRequest = await JoinRequest.findById(req.params.id);
    if (!joinRequest) {
      return res.status(404).json({ message: "Join request not found" });
    }

    const project = await Project.findById(joinRequest.projectId);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    req.joinRequest = joinRequest;
    req.project = project;
    next();
  } catch (err) {
    next(err);
  }
}

export function requireRequestProjectOwner(req, res, next) {
  if (req.project.creatorId.toString() !== req.dbUser._id.toString()) {
    return res
      .status(403)
      .json({ message: "Only the owner can update join requests" });
  }
  next();
}

export function requirePendingRequest(req, res, next) {
  if (req.joinRequest.status !== "pending") {
    return res
      .status(400)
      .json({ message: "This request has already been processed" });
  }
  next();
}
