import mongoose from "mongoose";
import Project from "./project.model.js";
import { PREDEFINED_SKILLS, PROJECT_CATEGORIES } from "../../constants/skills.js";

export function validateProjectId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid project ID" });
  }
  next();
}

export async function loadProject(req, res, next) {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }
    req.project = project;
    next();
  } catch (err) {
    next(err);
  }
}

export function requireProjectOwner(
  message = "Only the owner can perform this action"
) {
  return (req, res, next) => {
    if (req.project.creatorId.toString() !== req.dbUser._id.toString()) {
      return res.status(403).json({ message });
    }
    next();
  };
}

export function validateCreateProject(req, res, next) {
  const {
    title,
    description,
    category,
    requiredSkills,
    teamSize,
    existingMembersCount,
    deadline,
    whatsappNumber,
  } = req.body;

  if (!title || !description || !category || !teamSize || !deadline) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  if (!PROJECT_CATEGORIES.includes(category)) {
    return res.status(400).json({ message: "Invalid category" });
  }

  const skills = Array.isArray(requiredSkills) ? requiredSkills : [];
  if (skills.some((s) => !PREDEFINED_SKILLS.includes(s))) {
    return res.status(400).json({ message: "Invalid required skills" });
  }

  const size = Number(teamSize);
  if (!Number.isInteger(size) || size < 2) {
    return res
      .status(400)
      .json({ message: "Team size must be an integer of at least 2" });
  }

  const existing = Math.max(0, parseInt(existingMembersCount, 10) || 0);
  if (existing >= size) {
    return res
      .status(400)
      .json({ message: "Existing member count must be less than team size" });
  }

  const deadlineDate = new Date(deadline);
  if (isNaN(deadlineDate.getTime()) || deadlineDate <= new Date()) {
    return res
      .status(400)
      .json({ message: "Deadline must be a valid future date" });
  }

  if (
    whatsappNumber &&
    !/^[+\d\s\-().]{7,20}$/.test(String(whatsappNumber).trim())
  ) {
    return res.status(400).json({ message: "Invalid WhatsApp number format" });
  }

  next();
}

export function validateUpdateProject(req, res, next) {
  const project = req.project;
  const {
    category,
    requiredSkills,
    teamSize,
    existingMembersCount,
    deadline,
    whatsappNumber,
    isOpen,
  } = req.body;

  if (category && !PROJECT_CATEGORIES.includes(category)) {
    return res.status(400).json({ message: "Invalid category" });
  }

  if (requiredSkills) {
    const skills = Array.isArray(requiredSkills) ? requiredSkills : [];
    if (skills.some((s) => !PREDEFINED_SKILLS.includes(s))) {
      return res.status(400).json({ message: "Invalid required skills" });
    }
  }

  let effectiveTeamSize = project.teamSize;
  if (teamSize !== undefined) {
    const size = Number(teamSize);
    if (!Number.isInteger(size) || size < 2) {
      return res
        .status(400)
        .json({ message: "Team size must be an integer of at least 2" });
    }
    if (size < project.members.length) {
      return res.status(400).json({
        message: `Team size cannot be less than current member count (${project.members.length})`,
      });
    }
    effectiveTeamSize = size;
  }

  let effectiveExisting = project.existingMembersCount || 0;
  if (existingMembersCount !== undefined) {
    const existing = Math.max(0, parseInt(existingMembersCount, 10) || 0);
    const totalFilled = existing + project.members.length;
    if (totalFilled > effectiveTeamSize) {
      return res.status(400).json({
        message: `Existing members + platform members (${totalFilled}) would exceed team size (${effectiveTeamSize}). Increase team size first.`,
      });
    }
    effectiveExisting = existing;
  } else if (effectiveExisting + project.members.length > effectiveTeamSize) {
    return res.status(400).json({
      message: `Team size (${effectiveTeamSize}) cannot be less than total filled members (${effectiveExisting + project.members.length}).`,
    });
  }

  if (deadline !== undefined) {
    const deadlineDate = new Date(deadline);
    if (isNaN(deadlineDate.getTime())) {
      return res.status(400).json({ message: "Invalid deadline date" });
    }
  }

  if (whatsappNumber !== undefined) {
    const num = String(whatsappNumber).trim();
    if (num && !/^[+\d\s\-().]{7,20}$/.test(num)) {
      return res.status(400).json({ message: "Invalid WhatsApp number format" });
    }
  }

  if (isOpen !== undefined) {
    const totalFilled = effectiveExisting + project.members.length;
    if (isOpen && totalFilled >= effectiveTeamSize) {
      return res.status(400).json({
        message: "Cannot reopen a full team. Increase team size first.",
      });
    }
  }

  next();
}
