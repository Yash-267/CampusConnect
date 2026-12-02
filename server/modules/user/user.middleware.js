import { PREDEFINED_SKILLS } from "../../constants/skills.js";

export function validateProfileUpdate(req, res, next) {
  const { skills } = req.body;

  if (skills && !Array.isArray(skills)) {
    return res.status(400).json({ message: "Skills must be an array" });
  }

  if (skills) {
    const invalid = skills.filter((s) => !PREDEFINED_SKILLS.includes(s));
    if (invalid.length) {
      return res.status(400).json({ message: "Invalid skills selected" });
    }
  }

  next();
}
