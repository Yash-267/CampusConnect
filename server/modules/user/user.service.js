import User from "./user.model.js";
import Project from "../project/project.model.js";
import JoinRequest from "../joinRequest/joinRequest.model.js";

export async function getMeWithMetrics(dbUser) {
  const [createdCount, teamsJoinedCount] = await Promise.all([
    Project.countDocuments({ creatorId: dbUser._id }),
    Project.countDocuments({
      members: dbUser._id,
      creatorId: { $ne: dbUser._id },
    }),
  ]);

  return {
    user: dbUser,
    metrics: {
      projectsCreated: createdCount,
      teamsJoined: teamsJoinedCount,
      activeMemberships: teamsJoinedCount,
    },
  };
}

export async function getUserNotifications(userId) {
  const ownedProjects = await Project.find({ creatorId: userId })
    .select("_id title")
    .lean();
  const projectIds = ownedProjects.map((p) => p._id);

  if (projectIds.length === 0) {
    return { notifications: [], count: 0 };
  }

  const pendingRequests = await JoinRequest.find({
    projectId: { $in: projectIds },
    status: "pending",
  })
    .populate("studentId", "name email college branch year skills")
    .sort({ createdAt: -1 })
    .lean();

  const projectMap = {};
  ownedProjects.forEach((p) => {
    projectMap[p._id.toString()] = p.title;
  });

  const notifications = pendingRequests.map((req) => ({
    ...req,
    projectTitle: projectMap[req.projectId.toString()] || "Unknown project",
  }));

  return { notifications, count: notifications.length };
}

export async function getUserDashboard(dbUser) {
  const userId = dbUser._id;
  const userSkills = new Set(dbUser.skills || []);

  const [createdProjects, applications, createdCount, teamsJoinedCount] =
    await Promise.all([
      Project.find({ creatorId: userId }).sort({ createdAt: -1 }).lean(),
      JoinRequest.find({ studentId: userId })
        .populate("projectId", "title isOpen category deadline targetRole stage")
        .sort({ updatedAt: -1 })
        .lean(),
      Project.countDocuments({ creatorId: userId }),
      Project.countDocuments({ members: userId, creatorId: { $ne: userId } }),
    ]);

  const projectIds = (createdProjects || []).map((p) => p._id);
  const pendingCounts = projectIds.length
    ? await JoinRequest.aggregate([
        { $match: { projectId: { $in: projectIds }, status: "pending" } },
        { $group: { _id: "$projectId", count: { $sum: 1 } } },
      ])
    : [];

  const pendingCountMap = {};
  pendingCounts.forEach(({ _id, count }) => {
    pendingCountMap[_id.toString()] = count;
  });

  const openCandidates = await Project.find({
    creatorId: { $ne: userId },
    members: { $ne: userId },
    isOpen: true,
    deadline: { $gte: new Date() },
  })
    .populate("creatorId", "name college")
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  const recommendedProjects = openCandidates
    .map((proj) => {
      const required = proj.requiredSkills || [];
      const matched = required.filter((s) => userSkills.has(s));
      const missing = required.filter((s) => !userSkills.has(s));
      const percent = required.length
        ? Math.round((matched.length / required.length) * 100)
        : 100;
      return {
        ...proj,
        match: { percent, matched, missing },
      };
    })
    .sort(
      (a, b) =>
        b.match.percent - a.match.percent ||
        new Date(b.createdAt) - new Date(a.createdAt)
    )
    .slice(0, 3);

  const incomingPending = projectIds.length
    ? await JoinRequest.find({ projectId: { $in: projectIds } })
        .populate("studentId", "name college branch")
        .populate("projectId", "title")
        .sort({ updatedAt: -1 })
        .limit(5)
        .lean()
    : [];

  const validApplications = (applications || []).filter((app) => app.projectId);

  const activity = [
    ...incomingPending.map((req) => ({
      id: req._id,
      type: `request_${req.status}`,
      title:
        req.status === "pending"
          ? `${req.studentId?.name || "A student"} requested to join ${req.projectId?.title || "your project"}`
          : `${req.studentId?.name || "Applicant"} was ${req.status} for ${req.projectId?.title || "your project"}`,
      subtitle: req.appliedRole
        ? `Role: ${req.appliedRole}`
        : req.studentId?.college || "",
      date: req.updatedAt || req.createdAt,
      link: req.projectId?._id ? `/projects/${req.projectId._id}/requests` : null,
    })),
    ...validApplications.slice(0, 5).map((app) => ({
      id: app._id,
      type: `application_${app.status}`,
      title:
        app.status === "accepted"
          ? `Your request to join ${app.projectId?.title || "a project"} was accepted! 🎉`
          : app.status === "rejected"
          ? `Your application for ${app.projectId?.title || "a project"} was not selected.`
          : `Application sent for ${app.projectId?.title || "a project"} (pending review)`,
      subtitle: app.status === "accepted" ? "You are now a team member" : "",
      date: app.updatedAt || app.createdAt,
      link: app.projectId?._id ? `/projects/${app.projectId._id}` : null,
    })),
  ]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  const in7Days = new Date();
  in7Days.setDate(in7Days.getDate() + 7);
  const expiringSoon = createdProjects.filter(
    (p) =>
      p.isOpen &&
      new Date(p.deadline) > new Date() &&
      new Date(p.deadline) <= in7Days
  );

  return {
    user: dbUser,
    metrics: {
      projectsCreated: createdCount,
      teamsJoined: teamsJoinedCount,
      activeMemberships: teamsJoinedCount,
    },
    createdProjects: (createdProjects || []).map((p) => ({
      ...p,
      pendingRequestsCount: pendingCountMap[p._id.toString()] || 0,
    })),
    applications: validApplications.map((app) => ({
      _id: app._id,
      status: app.status,
      createdAt: app.createdAt,
      updatedAt: app.updatedAt,
      message: app.message,
      appliedRole: app.appliedRole,
      projectTitle: app.projectId?.title || "Deleted project",
      projectId: app.projectId?._id,
      projectIsOpen: app.projectId?.isOpen,
    })),
    recommendedProjects,
    recentActivity: activity,
    expiringSoonProjects: expiringSoon.map((p) => ({
      _id: p._id,
      title: p.title,
      deadline: p.deadline,
    })),
  };
}

export async function updateUserProfile(dbUser, payload) {
  const {
    name,
    college,
    branch,
    year,
    bio,
    headline,
    preferredRoles,
    isOpenToCollaborate,
    commitment,
    skills,
    interests,
    github,
    linkedin,
  } = payload;

  return User.findByIdAndUpdate(
    dbUser._id,
    {
      name: name ?? dbUser.name,
      college: college ?? dbUser.college,
      branch: branch ?? dbUser.branch,
      year: year ?? dbUser.year,
      bio: bio ?? dbUser.bio,
      headline: headline ?? dbUser.headline,
      preferredRoles: Array.isArray(preferredRoles)
        ? preferredRoles
        : dbUser.preferredRoles,
      isOpenToCollaborate:
        isOpenToCollaborate !== undefined
          ? Boolean(isOpenToCollaborate)
          : dbUser.isOpenToCollaborate,
      commitment: commitment ?? dbUser.commitment,
      skills: skills ?? dbUser.skills,
      interests: Array.isArray(interests)
        ? interests
        : typeof interests === "string"
        ? interests
            .split(",")
            .map((i) => i.trim())
            .filter(Boolean)
        : dbUser.interests,
      github: github ?? dbUser.github,
      linkedin: linkedin ?? dbUser.linkedin,
    },
    { new: true }
  );
}
