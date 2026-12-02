import Project from "./project.model.js";
import JoinRequest from "../joinRequest/joinRequest.model.js";
import { AppError } from "../../middleware/error.middleware.js";

export async function createProject(userId, payload) {
  const {
    title,
    description,
    category,
    targetRole,
    stage,
    commitment,
    mode,
    requiredSkills,
    teamSize,
    existingMembersCount,
    deadline,
    whatsappNumber,
  } = payload;

  const skills = Array.isArray(requiredSkills) ? requiredSkills : [];
  const size = Number(teamSize);
  const existing = Math.max(0, parseInt(existingMembersCount, 10) || 0);
  const totalFilled = existing + 1;

  return Project.create({
    title,
    description,
    category,
    targetRole: targetRole ? String(targetRole).trim() : "Collaborator",
    stage: stage ? String(stage).trim() : "Planning",
    commitment: commitment ? String(commitment).trim() : "Flexible",
    mode: mode ? String(mode).trim() : "Hybrid",
    requiredSkills: skills,
    whatsappNumber: whatsappNumber ? String(whatsappNumber).trim() : "",
    creatorId: userId,
    members: [userId],
    teamSize: size,
    existingMembersCount: existing,
    isOpen: totalFilled < size,
    deadline: new Date(deadline),
  });
}

export async function listProjects(query) {
  const { q, category, role, skills, sort = "newest", page = 1, limit = 20 } =
    query;
  const filter = { isOpen: true, deadline: { $gte: new Date() } };

  if (q) {
    filter.$or = [
      { title: { $regex: String(q), $options: "i" } },
      { description: { $regex: String(q), $options: "i" } },
      { targetRole: { $regex: String(q), $options: "i" } },
    ];
  }
  if (category && category !== "All") {
    filter.category = category;
  }
  if (role && role !== "All") {
    filter.targetRole = role;
  }
  if (skills) {
    const skillList = String(skills)
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (skillList.length > 0) {
      filter.requiredSkills = { $in: skillList };
    }
  }

  let sortOptions = { createdAt: -1 };
  if (sort === "deadline") {
    sortOptions = { deadline: 1 };
  } else if (sort === "newest") {
    sortOptions = { createdAt: -1 };
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [projects, total] = await Promise.all([
    Project.find(filter)
      .populate("creatorId", "name college")
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Project.countDocuments(filter),
  ]);

  return {
    projects,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
      hasNext: pageNum * limitNum < total,
      hasPrev: pageNum > 1,
    },
  };
}

export async function getProjectById(projectId, userId) {
  const project = await Project.findById(projectId)
    .populate("creatorId", "name email college branch skills github linkedin")
    .populate("members", "name email college branch skills github linkedin")
    .lean();

  if (!project) {
    throw new AppError(404, "Project not found");
  }

  const isMember = project.members.some(
    (m) => (m._id || m).toString() === userId.toString()
  );
  if (!isMember) {
    delete project.whatsappNumber;
  }

  const existingRequest = await JoinRequest.findOne({
    projectId: project._id,
    studentId: userId,
  }).lean();

  return { project, joinRequest: existingRequest };
}

export async function updateProject(project, payload) {
  const {
    title,
    description,
    category,
    targetRole,
    stage,
    commitment,
    mode,
    requiredSkills,
    teamSize,
    existingMembersCount,
    deadline,
    whatsappNumber,
    isOpen,
  } = payload;

  if (category) project.category = category;
  if (targetRole !== undefined) project.targetRole = String(targetRole).trim();
  if (stage !== undefined) project.stage = String(stage).trim();
  if (commitment !== undefined) project.commitment = String(commitment).trim();
  if (mode !== undefined) project.mode = String(mode).trim();
  if (requiredSkills) {
    project.requiredSkills = Array.isArray(requiredSkills)
      ? requiredSkills
      : [];
  }
  if (teamSize !== undefined) project.teamSize = Number(teamSize);
  if (existingMembersCount !== undefined) {
    project.existingMembersCount = Math.max(
      0,
      parseInt(existingMembersCount, 10) || 0
    );
  }
  if (deadline !== undefined) project.deadline = new Date(deadline);
  if (whatsappNumber !== undefined) {
    project.whatsappNumber = String(whatsappNumber).trim();
  }
  if (title !== undefined) project.title = title;
  if (description !== undefined) project.description = description;
  const totalFilled =
    (project.existingMembersCount || 0) + project.members.length;
  if (totalFilled >= project.teamSize) {
    project.isOpen = false;
  } else if (isOpen !== undefined) {
    project.isOpen = Boolean(isOpen);
  } else if (teamSize !== undefined || existingMembersCount !== undefined) {
    project.isOpen = totalFilled < project.teamSize;
  }

  await project.save();

  return Project.findById(project._id)
    .populate("creatorId", "name email college branch skills github linkedin")
    .populate("members", "name email college branch skills github linkedin")
    .lean();
}

export async function leaveProject(project, dbUserId) {
  const userId = dbUserId.toString();

  if (project.creatorId.toString() === userId) {
    throw new AppError(
      400,
      "Project owner cannot leave. Delete the project instead."
    );
  }

  if (!project.members.map(String).includes(userId)) {
    throw new AppError(400, "You are not a member of this project");
  }

  project.members = project.members.filter((m) => m.toString() !== userId);

  const totalRemaining =
    (project.existingMembersCount || 0) + project.members.length;
  if (!project.isOpen && totalRemaining < project.teamSize) {
    project.isOpen = true;
  }

  await project.save();

  await JoinRequest.updateOne(
    { projectId: project._id, studentId: dbUserId },
    { status: "rejected" }
  );
}

export async function deleteProjectCascade(project) {
  await JoinRequest.deleteMany({ projectId: project._id });
  await project.deleteOne();
}
