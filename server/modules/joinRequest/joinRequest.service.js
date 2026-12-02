import JoinRequest from "./joinRequest.model.js";
import { AppError } from "../../middleware/error.middleware.js";

export async function decideJoinRequest(joinRequest, project, nextStatus) {
  if (nextStatus === "accepted") {
    const totalCurrent =
      (project.existingMembersCount || 0) + project.members.length;
    if (totalCurrent >= project.teamSize) {
      throw new AppError(400, "Team is already full");
    }

    if (project.members.map(String).includes(joinRequest.studentId.toString())) {
      throw new AppError(400, "Student is already a member");
    }

    joinRequest.status = "accepted";
    await joinRequest.save();

    project.members.push(joinRequest.studentId);

    const totalNew =
      (project.existingMembersCount || 0) + project.members.length;
    if (totalNew >= project.teamSize) {
      project.isOpen = false;
      await JoinRequest.updateMany(
        {
          projectId: project._id,
          status: "pending",
          _id: { $ne: joinRequest._id },
        },
        { status: "rejected" }
      );
    }

    await project.save();
    return { joinRequest, project };
  }

  joinRequest.status = "rejected";
  await joinRequest.save();
  return { joinRequest };
}

export async function applyToProject(project, userId, { message, appliedRole }) {
  if (!project.isOpen) {
    throw new AppError(400, "This project is no longer accepting members");
  }

  if (project.deadline < new Date()) {
    throw new AppError(400, "This project's deadline has passed");
  }

  if (project.members.map(String).includes(userId.toString())) {
    throw new AppError(400, "You are already a member");
  }

  const existing = await JoinRequest.findOne({
    projectId: project._id,
    studentId: userId,
  });

  if (existing) {
    if (existing.status === "pending") {
      throw new AppError(400, "Request already pending");
    }
    if (existing.status === "accepted") {
      throw new AppError(400, "You are already accepted");
    }
    existing.status = "pending";
    if (message !== undefined) existing.message = String(message).trim();
    if (appliedRole !== undefined) {
      existing.appliedRole = String(appliedRole).trim();
    }
    await existing.save();
    return existing;
  }

  return JoinRequest.create({
    projectId: project._id,
    studentId: userId,
    status: "pending",
    message: message ? String(message).trim() : "",
    appliedRole: appliedRole
      ? String(appliedRole).trim()
      : project.targetRole || "Collaborator",
  });
}

export async function getRequestsForProject(projectId) {
  return JoinRequest.find({ projectId })
    .populate(
      "studentId",
      "name email college branch year bio skills github linkedin headline preferredRoles"
    )
    .sort({ createdAt: -1 })
    .lean();
}
