import User from "../user/user.model.js";
import Project from "../project/project.model.js";
import JoinRequest from "../joinRequest/joinRequest.model.js";
import { futureDate, SEED_PROJECTS_DEF, SEED_USERS } from "./dev.data.js";

export async function seedDemoProjects({ log } = {}) {
  const userMap = {};
  for (const userData of SEED_USERS) {
    const user = await User.findOneAndUpdate(
      { clerkId: userData.clerkId },
      { $set: userData },
      { upsert: true, new: true }
    );
    const key = userData.clerkId.split("_")[2];
    userMap[key] = user;
    if (log) log(`  ✓ ${user.name} (${user.college})`);
  }

  const seedUserIds = Object.values(userMap).map((u) => u._id);
  const oldSeedProjects = await Project.find({
    creatorId: { $in: seedUserIds },
  })
    .select("_id")
    .lean();
  const oldSeedProjectIds = oldSeedProjects.map((p) => p._id);

  if (oldSeedProjectIds.length > 0) {
    await JoinRequest.deleteMany({ projectId: { $in: oldSeedProjectIds } });
  }

  const deleteResult = await Project.deleteMany({
    creatorId: { $in: seedUserIds },
  });

  // Clean up any orphaned join requests whose parent project no longer exists
  const activeProjectIds = await Project.distinct("_id");
  const orphanResult = await JoinRequest.deleteMany({
    projectId: { $nin: activeProjectIds },
  });

  if (log) {
    log(
      `\nRemoved ${deleteResult.deletedCount} old seeded demo projects and ${orphanResult.deletedCount} orphaned join requests (your personal projects remain intact).`
    );
    log("\nSeeding 15 realistic campus projects...");
  }

  const created = [];
  for (const p of SEED_PROJECTS_DEF) {
    const creator = userMap[p.creatorKey] || Object.values(userMap)[0];
    const deadline = futureDate(p.daysUntilDeadline);

    const doc = await Project.create({
      title: p.title,
      description: p.description,
      category: p.category,
      targetRole: p.targetRole,
      stage: p.stage,
      commitment: p.commitment,
      mode: p.mode,
      requiredSkills: p.requiredSkills,
      teamSize: p.teamSize,
      existingMembersCount: p.existingMembersCount,
      whatsappNumber: p.whatsappNumber,
      creatorId: creator._id,
      members: [creator._id],
      isOpen: true,
      deadline,
    });
    created.push(doc.title);
    if (log) {
      log(
        `  ${created.length}. [${p.category}] ${p.title} (Role: ${p.targetRole}) — Led by ${creator.name}`
      );
    }
  }

  return {
    created,
    creatorsCount: Object.keys(userMap).length,
  };
}
