import {
  getMeWithMetrics,
  getUserDashboard,
  getUserNotifications,
  updateUserProfile,
} from "./user.service.js";

export async function getMe(req, res) {
  try {
    const data = await getMeWithMetrics(req.dbUser);
    res.status(200).json(data);
  } catch (err) {
    console.error("GET /api/users/me error:", err);
    res.status(500).json({ message: "Failed to load user info" });
  }
}

export async function getNotifications(req, res) {
  try {
    const data = await getUserNotifications(req.dbUser._id);
    res.status(200).json(data);
  } catch (err) {
    console.error("GET /api/users/me/notifications error:", err);
    res.status(500).json({ message: "Failed to load notifications" });
  }
}

export async function getDashboard(req, res) {
  try {
    const data = await getUserDashboard(req.dbUser);
    res.status(200).json(data);
  } catch (err) {
    console.error("GET /api/users/me/dashboard error:", err);
    res.status(500).json({ message: "Failed to load dashboard data" });
  }
}

export async function updateProfile(req, res) {
  try {
    const updated = await updateUserProfile(req.dbUser, req.body);
    res.status(200).json({ user: updated });
  } catch (err) {
    console.error("PUT /api/users/profile error:", err);
    res.status(500).json({ message: "Failed to update profile" });
  }
}
