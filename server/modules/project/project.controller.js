import * as projectService from "./project.service.js";
import * as joinRequestService from "../joinRequest/joinRequest.service.js";

export async function create(req, res) {
  try {
    const project = await projectService.createProject(req.dbUser._id, req.body);
    res.status(201).json({ project });
  } catch (error) {
    console.error("create project:", error);
    res.status(error.status || 500).json({ message: error.message || "Failed to create project" });
  }
}

export async function list(req, res) {
  try {
    const data = await projectService.listProjects(req.query);
    res.status(200).json(data);
  } catch (error) {
    console.error("list projects:", error);
    res.status(error.status || 500).json({ message: error.message || "Failed to load projects" });
  }
}

export async function getOne(req, res) {
  try {
    const data = await projectService.getProjectById(req.params.id, req.dbUser._id);
    res.status(200).json(data);
  } catch (error) {
    console.error("get project:", error);
    res.status(error.status || 500).json({ message: error.message || "Failed to load project" });
  }
}

export async function update(req, res) {
  try {
    const populated = await projectService.updateProject(req.project, req.body);
    res.status(200).json({ project: populated });
  } catch (error) {
    console.error("edit project:", error);
    res.status(error.status || 500).json({ message: error.message || "Failed to update project" });
  }
}

export async function join(req, res) {
  try {
    const { message, appliedRole } = req.body || {};
    const joinRequest = await joinRequestService.applyToProject(
      req.project,
      req.dbUser._id,
      { message, appliedRole }
    );
    res.status(201).json({ joinRequest });
  } catch (error) {
    console.error("join project:", error);
    res.status(error.status || 500).json({ message: error.message || "Failed to send join request" });
  }
}

export async function leave(req, res) {
  try {
    await projectService.leaveProject(req.project, req.dbUser._id);
    res.status(200).json({ message: "You have left the project" });
  } catch (error) {
    console.error("leave project:", error);
    res.status(error.status || 500).json({ message: error.message || "Failed to leave project" });
  }
}

export async function listRequests(req, res) {
  try {
    const requests = await joinRequestService.getRequestsForProject(req.project._id);
    res.status(200).json({ project: req.project, requests });
  } catch (error) {
    console.error("get requests:", error);
    res.status(error.status || 500).json({ message: error.message || "Failed to load join requests" });
  }
}

export async function remove(req, res) {
  try {
    await projectService.deleteProjectCascade(req.project);
    res.status(200).json({ message: "Project deleted successfully" });
  } catch (error) {
    console.error("delete project:", error);
    res.status(error.status || 500).json({ message: error.message || "Failed to delete project" });
  }
}
