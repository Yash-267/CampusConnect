import { decideJoinRequest } from "./joinRequest.service.js";

async function handleDecision(req, res, nextStatus) {
  try {
    const result = await decideJoinRequest(
      req.joinRequest,
      req.project,
      nextStatus
    );
    res.status(200).json(result);
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message || "Server error" });
  }
}

export const acceptRequest = (req, res) => handleDecision(req, res, "accepted");
export const rejectRequest = (req, res) => handleDecision(req, res, "rejected");
