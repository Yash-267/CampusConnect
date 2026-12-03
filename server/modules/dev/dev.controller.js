import { seedDemoProjects } from "./dev.service.js";

export async function seedProjects(_req, res) {
  try {
    const { created, creatorsCount } = await seedDemoProjects();
    res.status(200).json({
      ok: true,
      message: `Successfully seeded ${created.length} campus projects!`,
      creatorsCount,
      projects: created,
    });
  } catch (err) {
    console.error("Seed API error:", err);
    res.status(500).json({ ok: false, error: err.message });
  }
}
